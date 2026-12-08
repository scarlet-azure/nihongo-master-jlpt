import csv
import io
from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import TryoutAttempt, User, UserProgressSnapshot
from app.services.auth_service import hash_password

router = APIRouter(prefix="/lpk", tags=["Dashboard Sensei (B2B LPK)"])


class CreateLpkStudentRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    target_level: str = Field(default="N4", pattern="^N[1-5]$")


async def _collect_students_report(db: AsyncSession) -> list[dict]:
    res = await db.execute(
        select(User).where(User.role.in_(["lpk_student", "free", "pro"])).order_by(User.xp.desc())
    )
    users = list(res.scalars().all())
    rows = []

    for u in users:
        snap_res = await db.execute(
            select(UserProgressSnapshot).where(UserProgressSnapshot.user_id == u.id)
        )
        snap = snap_res.scalar_one_or_none()
        tryout_res = await db.execute(
            select(TryoutAttempt)
            .where(TryoutAttempt.user_id == u.id)
            .order_by(TryoutAttempt.created_at.desc())
            .limit(1)
        )
        last_tryout = tryout_res.scalar_one_or_none()

        mastered_count = len(snap.mastered_ids_json) if snap and snap.mastered_ids_json else 0
        mastery_pct = min(100, round((mastered_count / 30) * 100))
        last_score = last_tryout.total_scaled_score if last_tryout else 0
        passed = last_tryout.passed if last_tryout else False

        if last_score >= 95 and u.streak_days >= 5:
            status_label = "Siap Ujian"
        elif u.streak_days <= 2 or (last_tryout and not passed):
            status_label = "Perlu Pendampingan"
        else:
            status_label = "Aktif Belajar"

        rows.append(
            {
                "id": u.id,
                "name": u.name,
                "email": u.email,
                "target_level": u.target_level,
                "streak_days": u.streak_days,
                "xp": u.xp,
                "mastered_count": mastered_count,
                "mastery_pct": mastery_pct,
                "last_tryout_score": last_score,
                "last_tryout_passed": passed,
                "status": status_label,
                "last_active_date": u.last_active_date or "-",
            }
        )
    return rows


@router.get("/overview")
async def get_lpk_overview(db: AsyncSession = Depends(get_db)):
    students = await _collect_students_report(db)
    total = len(students)
    ready = sum(1 for s in students if s["status"] == "Siap Ujian")
    need_help = sum(1 for s in students if s["status"] == "Perlu Pendampingan")
    scores = [s["last_tryout_score"] for s in students if s["last_tryout_score"] > 0]
    avg_tryout = round(sum(scores) / len(scores)) if scores else 0
    avg_streak = round(sum(s["streak_days"] for s in students) / total, 1) if total else 0

    return {
        "summary": {
            "total_students": total,
            "ready_for_exam": ready,
            "need_attention": need_help,
            "avg_tryout_score": avg_tryout,
            "avg_streak_days": avg_streak,
        },
        "students": students,
    }


@router.post("/students")
async def add_lpk_student(payload: CreateLpkStudentRequest, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(User).where(User.email == payload.email.lower()))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email siswa sudah terdaftar.")

    student = User(
        email=payload.email.lower(),
        name=payload.name.strip(),
        hashed_password=hash_password("siswa123"),
        role="lpk_student",
        target_level=payload.target_level,
        streak_days=1,
        xp=0,
        last_active_date=date.today().isoformat(),
    )
    db.add(student)
    await db.commit()
    await db.refresh(student)
    return {
        "id": student.id,
        "name": student.name,
        "email": student.email,
        "target_level": student.target_level,
        "default_password": "siswa123",
    }


@router.get("/export-csv")
async def export_lpk_csv(db: AsyncSession = Depends(get_db)):
    students = await _collect_students_report(db)
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(
        [
            "ID",
            "Nama Siswa",
            "Email",
            "Target JLPT",
            "Streak (Hari)",
            "XP",
            "Materi Dikuasai",
            "Skor Tryout Terakhir (/180)",
            "Status",
            "Aktif Terakhir",
        ]
    )
    for s in students:
        writer.writerow(
            [
                s["id"],
                s["name"],
                s["email"],
                s["target_level"],
                s["streak_days"],
                s["xp"],
                s["mastered_count"],
                s["last_tryout_score"],
                s["status"],
                s["last_active_date"],
            ]
        )

    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=laporan_siswa_lpk_nihongomaster.csv"},
    )
