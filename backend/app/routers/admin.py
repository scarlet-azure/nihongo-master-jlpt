import re
from datetime import date
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Grammar, Kanji, Question, TryoutAttempt, User, Vocabulary
from app.schemas import GrammarOut, KanjiOut, QuestionOut, VocabOut
from app.services.auth_service import hash_password, require_super_admin

router = APIRouter(
    prefix="/admin",
    tags=["Super Admin Console"],
    dependencies=[Depends(require_super_admin)],
)


def _slugify(text: str, suffix: str = "") -> str:
    base = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-") or "item"
    return f"{base}-{suffix.lower()}" if suffix else base


# ==================== SCHEMAS ====================
class AdminUserCreate(BaseModel):
    email: EmailStr
    name: str = Field(min_length=2, max_length=120)
    password: str = Field(min_length=6, max_length=128)
    role: str = Field(default="free", pattern="^(free|pro|lpk_student|lpk_admin|admin)$")
    target_level: str = Field(default="N5", pattern="^N[1-5]$")


class AdminUserUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    role: str | None = Field(default=None, pattern="^(free|pro|lpk_student|lpk_admin|admin)$")
    target_level: str | None = Field(default=None, pattern="^N[1-5]$")
    xp: int | None = Field(default=None, ge=0)
    streak_days: int | None = Field(default=None, ge=0)
    new_password: str | None = Field(default=None, min_length=6, max_length=128)


class AdminVocabPayload(BaseModel):
    slug: str | None = None
    jlpt_level: str = Field(pattern="^N[1-5]$")
    word: str = Field(min_length=1, max_length=120)
    reading: str = Field(min_length=1, max_length=160)
    romaji: str = Field(min_length=1, max_length=160)
    meaning_id: str = Field(min_length=1, max_length=255)
    part_of_speech: str = Field(default="Kata Benda", max_length=64)
    example_sentence_jp: str = Field(default="", max_length=1000)
    example_sentence_reading: str = Field(default="", max_length=1000)
    example_sentence_id: str = Field(default="", max_length=1000)
    nuance_note: str | None = None


class AdminKanjiPayload(BaseModel):
    character: str = Field(min_length=1, max_length=8)
    jlpt_level: str = Field(pattern="^N[1-5]$")
    onyomi_json: list[str] = []
    kunyomi_json: list[str] = []
    meaning_id: str = Field(min_length=1, max_length=255)
    stroke_count: int = Field(ge=1, le=64)
    radical: str | None = None
    mnemonic_id: str | None = None
    compounds_json: list[dict[str, str]] = []


class AdminGrammarPayload(BaseModel):
    slug: str | None = None
    jlpt_level: str = Field(pattern="^N[1-5]$")
    pattern: str = Field(min_length=1, max_length=160)
    formula: str = Field(min_length=1, max_length=255)
    meaning_id: str = Field(min_length=1, max_length=255)
    explanation_id: str = Field(min_length=1)
    examples_json: list[dict[str, str]] = []


class AdminQuestionPayload(BaseModel):
    jlpt_level: str = Field(pattern="^N[1-5]$")
    category: str = Field(pattern="^(goi|bunpou|dokkai|choukai|susun_kalimat)$")
    prompt_text: str = Field(min_length=3)
    dialogue_json: list[dict[str, Any]] | None = None
    options_json: list[str] = Field(min_length=4, max_length=4)
    correct_index: int = Field(ge=0, le=3)
    explanation_id: str = Field(min_length=1)


# ==================== OVERVIEW ====================
@router.get("/overview")
async def admin_overview(db: AsyncSession = Depends(get_db)):
    total_users = await db.scalar(select(func.count(User.id))) or 0
    role_rows = (
        await db.execute(select(User.role, func.count(User.id)).group_by(User.role))
    ).all()
    users_by_role = {r: c for r, c in role_rows}

    total_vocab = await db.scalar(select(func.count(Vocabulary.id))) or 0
    total_kanji = await db.scalar(select(func.count(Kanji.id))) or 0
    total_grammar = await db.scalar(select(func.count(Grammar.id))) or 0
    total_questions = await db.scalar(select(func.count(Question.id))) or 0

    total_tryouts = await db.scalar(select(func.count(TryoutAttempt.id))) or 0
    passed_tryouts = (
        await db.scalar(select(func.count(TryoutAttempt.id)).where(TryoutAttempt.passed.is_(True)))
        or 0
    )
    pass_rate = round((passed_tryouts / total_tryouts) * 100) if total_tryouts else 0

    levels = ["N5", "N4", "N3", "N2", "N1"]
    content_by_level = {}
    for lvl in levels:
        content_by_level[lvl] = {
            "vocab": await db.scalar(select(func.count(Vocabulary.id)).where(Vocabulary.jlpt_level == lvl)) or 0,
            "kanji": await db.scalar(select(func.count(Kanji.id)).where(Kanji.jlpt_level == lvl)) or 0,
            "grammar": await db.scalar(select(func.count(Grammar.id)).where(Grammar.jlpt_level == lvl)) or 0,
            "questions": await db.scalar(select(func.count(Question.id)).where(Question.jlpt_level == lvl)) or 0,
        }

    recent_users = list(
        (await db.execute(select(User).order_by(User.created_at.desc()).limit(6))).scalars().all()
    )
    recent_tryouts = list(
        (await db.execute(select(TryoutAttempt).order_by(TryoutAttempt.created_at.desc()).limit(6)))
        .scalars()
        .all()
    )

    return {
        "counts": {
            "users": total_users,
            "vocab": total_vocab,
            "kanji": total_kanji,
            "grammar": total_grammar,
            "questions": total_questions,
            "tryouts": total_tryouts,
            "tryout_pass_rate": pass_rate,
        },
        "users_by_role": users_by_role,
        "content_by_level": content_by_level,
        "recent_users": [
            {
                "id": u.id,
                "name": u.name,
                "email": u.email,
                "role": u.role,
                "target_level": u.target_level,
                "xp": u.xp,
                "streak_days": u.streak_days,
                "created_at": u.created_at.isoformat() if u.created_at else None,
            }
            for u in recent_users
        ],
        "recent_tryouts": [
            {
                "id": t.id,
                "user_id": t.user_id,
                "jlpt_level": t.jlpt_level,
                "total_scaled_score": t.total_scaled_score,
                "passed": t.passed,
                "created_at": t.created_at.isoformat() if t.created_at else None,
            }
            for t in recent_tryouts
        ],
    }


# ==================== USERS MANAGEMENT ====================
@router.get("/users")
async def list_users(
    q: str | None = None,
    role: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    stmt = select(User)
    if role and role != "ALL":
        stmt = stmt.where(User.role == role)
    if q and q.strip():
        like = f"%{q.strip()}%"
        stmt = stmt.where(or_(User.name.ilike(like), User.email.ilike(like)))
    stmt = stmt.order_by(User.id.desc())
    users = list((await db.execute(stmt)).scalars().all())
    return [
        {
            "id": u.id,
            "email": u.email,
            "name": u.name,
            "role": u.role,
            "target_level": u.target_level,
            "streak_days": u.streak_days,
            "xp": u.xp,
            "last_active_date": u.last_active_date,
            "created_at": u.created_at.isoformat() if u.created_at else None,
        }
        for u in users
    ]


@router.post("/users", status_code=status.HTTP_201_CREATED)
async def create_user(payload: AdminUserCreate, db: AsyncSession = Depends(get_db)):
    exists = await db.execute(select(User).where(User.email == payload.email.lower()))
    if exists.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email sudah terdaftar.")

    u = User(
        email=payload.email.lower(),
        name=payload.name.strip(),
        hashed_password=hash_password(payload.password),
        role=payload.role,
        target_level=payload.target_level,
        streak_days=1,
        xp=0,
        last_active_date=date.today().isoformat(),
    )
    db.add(u)
    await db.commit()
    await db.refresh(u)
    return {
        "id": u.id,
        "email": u.email,
        "name": u.name,
        "role": u.role,
        "target_level": u.target_level,
        "streak_days": u.streak_days,
        "xp": u.xp,
    }


@router.patch("/users/{user_id}")
async def update_user(
    user_id: int,
    payload: AdminUserUpdate,
    admin: User = Depends(require_super_admin),
    db: AsyncSession = Depends(get_db),
):
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User tidak ditemukan.")
    if user.id == admin.id and payload.role is not None and payload.role != "admin":
        raise HTTPException(status_code=400, detail="Tidak dapat menurunkan role akun admin sendiri.")

    if payload.name is not None:
        user.name = payload.name.strip()
    if payload.role is not None:
        user.role = payload.role
    if payload.target_level is not None:
        user.target_level = payload.target_level
    if payload.xp is not None:
        user.xp = payload.xp
    if payload.streak_days is not None:
        user.streak_days = payload.streak_days
    if payload.new_password:
        user.hashed_password = hash_password(payload.new_password)

    await db.commit()
    await db.refresh(user)
    return {
        "id": user.id,
        "email": user.email,
        "name": user.name,
        "role": user.role,
        "target_level": user.target_level,
        "streak_days": user.streak_days,
        "xp": user.xp,
    }


@router.delete("/users/{user_id}")
async def delete_user(
    user_id: int,
    admin: User = Depends(require_super_admin),
    db: AsyncSession = Depends(get_db),
):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="Tidak dapat menghapus akun admin yang sedang login.")
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User tidak ditemukan.")
    await db.delete(user)
    await db.commit()
    return {"deleted": True, "id": user_id}


# ==================== VOCABULARIES CMS ====================
@router.get("/vocabularies", response_model=list[VocabOut])
async def admin_list_vocab(
    level: str | None = None,
    q: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Vocabulary)
    if level and level != "ALL":
        stmt = stmt.where(Vocabulary.jlpt_level == level)
    if q and q.strip():
        like = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                Vocabulary.word.ilike(like),
                Vocabulary.reading.ilike(like),
                Vocabulary.romaji.ilike(like),
                Vocabulary.meaning_id.ilike(like),
            )
        )
    stmt = stmt.order_by(Vocabulary.id.desc())
    return list((await db.execute(stmt)).scalars().all())


@router.post("/vocabularies", response_model=VocabOut, status_code=status.HTTP_201_CREATED)
async def admin_create_vocab(payload: AdminVocabPayload, db: AsyncSession = Depends(get_db)):
    slug = (payload.slug or "").strip() or _slugify(payload.romaji, payload.jlpt_level)
    exists = await db.execute(select(Vocabulary).where(Vocabulary.slug == slug))
    if exists.scalar_one_or_none():
        slug = f"{slug}-{int(date.today().strftime('%d%m'))}"

    item = Vocabulary(
        slug=slug,
        jlpt_level=payload.jlpt_level,
        word=payload.word.strip(),
        reading=payload.reading.strip(),
        romaji=payload.romaji.strip(),
        meaning_id=payload.meaning_id.strip(),
        part_of_speech=payload.part_of_speech.strip(),
        example_sentence_jp=payload.example_sentence_jp.strip(),
        example_sentence_reading=payload.example_sentence_reading.strip(),
        example_sentence_id=payload.example_sentence_id.strip(),
        nuance_note=payload.nuance_note,
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item


@router.put("/vocabularies/{item_id}", response_model=VocabOut)
async def admin_update_vocab(
    item_id: int, payload: AdminVocabPayload, db: AsyncSession = Depends(get_db)
):
    item = await db.get(Vocabulary, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Kosakata tidak ditemukan.")
    item.jlpt_level = payload.jlpt_level
    item.word = payload.word.strip()
    item.reading = payload.reading.strip()
    item.romaji = payload.romaji.strip()
    item.meaning_id = payload.meaning_id.strip()
    item.part_of_speech = payload.part_of_speech.strip()
    item.example_sentence_jp = payload.example_sentence_jp.strip()
    item.example_sentence_reading = payload.example_sentence_reading.strip()
    item.example_sentence_id = payload.example_sentence_id.strip()
    item.nuance_note = payload.nuance_note
    await db.commit()
    await db.refresh(item)
    return item


@router.delete("/vocabularies/{item_id}")
async def admin_delete_vocab(item_id: int, db: AsyncSession = Depends(get_db)):
    item = await db.get(Vocabulary, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Kosakata tidak ditemukan.")
    await db.delete(item)
    await db.commit()
    return {"deleted": True, "id": item_id}


# ==================== KANJI CMS ====================
@router.get("/kanjis", response_model=list[KanjiOut])
async def admin_list_kanjis(level: str | None = None, db: AsyncSession = Depends(get_db)):
    stmt = select(Kanji)
    if level and level != "ALL":
        stmt = stmt.where(Kanji.jlpt_level == level)
    stmt = stmt.order_by(Kanji.id.desc())
    return list((await db.execute(stmt)).scalars().all())


@router.post("/kanjis", response_model=KanjiOut, status_code=status.HTTP_201_CREATED)
async def admin_create_kanji(payload: AdminKanjiPayload, db: AsyncSession = Depends(get_db)):
    exists = await db.execute(select(Kanji).where(Kanji.character == payload.character.strip()))
    if exists.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Kanji tersebut sudah ada di database.")
    item = Kanji(
        character=payload.character.strip(),
        jlpt_level=payload.jlpt_level,
        onyomi_json=payload.onyomi_json,
        kunyomi_json=payload.kunyomi_json,
        meaning_id=payload.meaning_id.strip(),
        stroke_count=payload.stroke_count,
        radical=payload.radical,
        mnemonic_id=payload.mnemonic_id,
        compounds_json=payload.compounds_json,
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item


@router.put("/kanjis/{item_id}", response_model=KanjiOut)
async def admin_update_kanji(
    item_id: int, payload: AdminKanjiPayload, db: AsyncSession = Depends(get_db)
):
    item = await db.get(Kanji, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Kanji tidak ditemukan.")
    item.character = payload.character.strip()
    item.jlpt_level = payload.jlpt_level
    item.onyomi_json = payload.onyomi_json
    item.kunyomi_json = payload.kunyomi_json
    item.meaning_id = payload.meaning_id.strip()
    item.stroke_count = payload.stroke_count
    item.radical = payload.radical
    item.mnemonic_id = payload.mnemonic_id
    item.compounds_json = payload.compounds_json
    await db.commit()
    await db.refresh(item)
    return item


@router.delete("/kanjis/{item_id}")
async def admin_delete_kanji(item_id: int, db: AsyncSession = Depends(get_db)):
    item = await db.get(Kanji, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Kanji tidak ditemukan.")
    await db.delete(item)
    await db.commit()
    return {"deleted": True, "id": item_id}


# ==================== GRAMMAR (BUNPOU) CMS ====================
@router.get("/grammars", response_model=list[GrammarOut])
async def admin_list_grammars(level: str | None = None, db: AsyncSession = Depends(get_db)):
    stmt = select(Grammar)
    if level and level != "ALL":
        stmt = stmt.where(Grammar.jlpt_level == level)
    stmt = stmt.order_by(Grammar.id.desc())
    return list((await db.execute(stmt)).scalars().all())


@router.post("/grammars", response_model=GrammarOut, status_code=status.HTTP_201_CREATED)
async def admin_create_grammar(payload: AdminGrammarPayload, db: AsyncSession = Depends(get_db)):
    slug = (payload.slug or "").strip() or _slugify(payload.meaning_id[:36], payload.jlpt_level)
    exists = await db.execute(select(Grammar).where(Grammar.slug == slug))
    if exists.scalar_one_or_none():
        slug = f"{slug}-{int(date.today().strftime('%d%m'))}"

    item = Grammar(
        slug=slug,
        jlpt_level=payload.jlpt_level,
        pattern=payload.pattern.strip(),
        formula=payload.formula.strip(),
        meaning_id=payload.meaning_id.strip(),
        explanation_id=payload.explanation_id.strip(),
        examples_json=payload.examples_json,
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item


@router.put("/grammars/{item_id}", response_model=GrammarOut)
async def admin_update_grammar(
    item_id: int, payload: AdminGrammarPayload, db: AsyncSession = Depends(get_db)
):
    item = await db.get(Grammar, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Tata bahasa tidak ditemukan.")
    item.jlpt_level = payload.jlpt_level
    item.pattern = payload.pattern.strip()
    item.formula = payload.formula.strip()
    item.meaning_id = payload.meaning_id.strip()
    item.explanation_id = payload.explanation_id.strip()
    item.examples_json = payload.examples_json
    await db.commit()
    await db.refresh(item)
    return item


@router.delete("/grammars/{item_id}")
async def admin_delete_grammar(item_id: int, db: AsyncSession = Depends(get_db)):
    item = await db.get(Grammar, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Tata bahasa tidak ditemukan.")
    await db.delete(item)
    await db.commit()
    return {"deleted": True, "id": item_id}


# ==================== QUESTIONS (BANK SOAL) CMS ====================
@router.get("/questions", response_model=list[QuestionOut])
async def admin_list_questions(
    level: str | None = None,
    category: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Question)
    if level and level != "ALL":
        stmt = stmt.where(Question.jlpt_level == level)
    if category and category != "ALL":
        stmt = stmt.where(Question.category == category)
    stmt = stmt.order_by(Question.id.desc())
    return list((await db.execute(stmt)).scalars().all())


@router.post("/questions", response_model=QuestionOut, status_code=status.HTTP_201_CREATED)
async def admin_create_question(payload: AdminQuestionPayload, db: AsyncSession = Depends(get_db)):
    item = Question(
        jlpt_level=payload.jlpt_level,
        category=payload.category,
        prompt_text=payload.prompt_text.strip(),
        dialogue_json=payload.dialogue_json,
        options_json=[o.strip() for o in payload.options_json],
        correct_index=payload.correct_index,
        explanation_id=payload.explanation_id.strip(),
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item


@router.put("/questions/{item_id}", response_model=QuestionOut)
async def admin_update_question(
    item_id: int, payload: AdminQuestionPayload, db: AsyncSession = Depends(get_db)
):
    item = await db.get(Question, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Soal tidak ditemukan.")
    item.jlpt_level = payload.jlpt_level
    item.category = payload.category
    item.prompt_text = payload.prompt_text.strip()
    item.dialogue_json = payload.dialogue_json
    item.options_json = [o.strip() for o in payload.options_json]
    item.correct_index = payload.correct_index
    item.explanation_id = payload.explanation_id.strip()
    await db.commit()
    await db.refresh(item)
    return item


@router.delete("/questions/{item_id}")
async def admin_delete_question(item_id: int, db: AsyncSession = Depends(get_db)):
    item = await db.get(Question, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Soal tidak ditemukan.")
    await db.delete(item)
    await db.commit()
    return {"deleted": True, "id": item_id}
