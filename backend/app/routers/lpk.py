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
from app.services.auth_service import get_optional_user, hash_password, require_lpk_admin

router = APIRouter(prefix="/lpk", tags=["Dashboard Sensei (B2B LPK)"])


class CreateLpkStudentRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    target_level: str = Field(default="N4", pattern="^N[1-5]$")


def _mask_email(email: str) -> str:
    parts = email.split("@", 1)
    if len(parts) != 2:
        return "***"
    local = parts[0]
    masked_local = local[0] + "***" if len(local) > 1 else "***"
    return f"{masked_local}@{parts[1]}"


def _sanitize_csv_cell(value: object) -> str:
    """Prevent CSV Formula Injection (Excel/Sheets) on leading =, +, -, @."""
    s = str(value)
    if s and s[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + s
    return s


async def _collect_students_report(db: AsyncSession, mask_pii: bool = False) -> list[dict]:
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
                "email": _mask_email(u.email) if mask_pii else u.email,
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
async def get_lpk_overview(
    user: User | None = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db),
):
    is_admin = bool(user and user.role == "lpk_admin")
    students = await _collect_students_report(db, mask_pii=not is_admin)
    total = len(students)
    ready = sum(1 for s in students if s["status"] == "Siap Ujian")
    need_help = sum(1 for s in students if s["status"] == "Perlu Pendampingan")
    scores = [s["last_tryout_score"] for s in students if s["last_tryout_score"] > 0]
    avg_tryout = round(sum(scores) / len(scores)) if scores else 0
    avg_streak = round(sum(s["streak_days"] for s in students) / total, 1) if total else 0

    return {
        "is_admin": is_admin,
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
async def add_lpk_student(
    payload: CreateLpkStudentRequest,
    _admin: User = Depends(require_lpk_admin),
    db: AsyncSession = Depends(get_db),
):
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
async def export_lpk_csv(
    _admin: User = Depends(require_lpk_admin),
    db: AsyncSession = Depends(get_db),
):
    students = await _collect_students_report(db, mask_pii=False)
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
                _sanitize_csv_cell(s["id"]),
                _sanitize_csv_cell(s["name"]),
                _sanitize_csv_cell(s["email"]),
                _sanitize_csv_cell(s["target_level"]),
                _sanitize_csv_cell(s["streak_days"]),
                _sanitize_csv_cell(s["xp"]),
                _sanitize_csv_cell(s["mastered_count"]),
                _sanitize_csv_cell(s["last_tryout_score"]),
                _sanitize_csv_cell(s["status"]),
                _sanitize_csv_cell(s["last_active_date"]),
            ]
        )

    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=laporan_siswa_lpk_nihongomaster.csv"},
    )
