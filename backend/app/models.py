from datetime import datetime, timezone
from typing import Any

from sqlalchemy import (
    JSON,
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(32), default="free", nullable=False)
    streak_days: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    xp: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    target_level: Mapped[str] = mapped_column(String(4), default="N5", nullable=False)
    last_active_date: Mapped[str | None] = mapped_column(String(16), nullable=True)
    preferences_json: Mapped[dict[str, Any]] = mapped_column(
        JSON,
        default=lambda: {"show_romaji": True, "show_furigana": True, "daily_goal": 20},
        nullable=False,
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    subscriptions: Mapped[list["Subscription"]] = relationship(back_populates="user")
    srs_cards: Mapped[list["UserSrsCard"]] = relationship(back_populates="user")
    tryout_attempts: Mapped[list["TryoutAttempt"]] = relationship(back_populates="user")


class Subscription(Base):
    __tablename__ = "subscriptions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    plan: Mapped[str] = mapped_column(String(32), default="pro_monthly", nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="active", nullable=False)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    payment_ref: Mapped[str | None] = mapped_column(String(128), nullable=True)

    user: Mapped["User"] = relationship(back_populates="subscriptions")


class Vocabulary(Base):
    __tablename__ = "vocabularies"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(160), unique=True, index=True, nullable=False)
    jlpt_level: Mapped[str] = mapped_column(String(4), index=True, nullable=False)
    word: Mapped[str] = mapped_column(String(120), index=True, nullable=False)
    reading: Mapped[str] = mapped_column(String(160), nullable=False)
    romaji: Mapped[str] = mapped_column(String(160), nullable=False)
    meaning_id: Mapped[str] = mapped_column(String(255), nullable=False)
    part_of_speech: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    audio_url: Mapped[str | None] = mapped_column(String(255), nullable=True)
    example_sentence_jp: Mapped[str] = mapped_column(Text, nullable=False)
    example_sentence_reading: Mapped[str] = mapped_column(Text, nullable=False)
    example_sentence_id: Mapped[str] = mapped_column(Text, nullable=False)
    nuance_note: Mapped[str | None] = mapped_column(Text, nullable=True)


class Kanji(Base):
    __tablename__ = "kanjis"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    character: Mapped[str] = mapped_column(String(8), unique=True, index=True, nullable=False)
    jlpt_level: Mapped[str] = mapped_column(String(4), index=True, nullable=False)
    onyomi_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    kunyomi_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    meaning_id: Mapped[str] = mapped_column(String(255), nullable=False)
    stroke_count: Mapped[int] = mapped_column(Integer, nullable=False)
    radical: Mapped[str | None] = mapped_column(String(64), nullable=True)
    mnemonic_id: Mapped[str | None] = mapped_column(Text, nullable=True)
    compounds_json: Mapped[list[dict[str, str]]] = mapped_column(JSON, default=list, nullable=False)
    svg_url: Mapped[str | None] = mapped_column(String(255), nullable=True)


class Grammar(Base):
    __tablename__ = "grammars"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(160), unique=True, index=True, nullable=False)
    jlpt_level: Mapped[str] = mapped_column(String(4), index=True, nullable=False)
    pattern: Mapped[str] = mapped_column(String(160), nullable=False)
    formula: Mapped[str] = mapped_column(String(255), nullable=False)
    meaning_id: Mapped[str] = mapped_column(String(255), nullable=False)
    explanation_id: Mapped[str] = mapped_column(Text, nullable=False)
    examples_json: Mapped[list[dict[str, str]]] = mapped_column(JSON, default=list, nullable=False)


class Question(Base):
    __tablename__ = "questions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    jlpt_level: Mapped[str] = mapped_column(String(4), index=True, nullable=False)
    category: Mapped[str] = mapped_column(String(32), index=True, nullable=False)
    prompt_text: Mapped[str] = mapped_column(Text, nullable=False)
    dialogue_json: Mapped[list[dict[str, Any]] | None] = mapped_column(JSON, nullable=True)
    audio_url: Mapped[str | None] = mapped_column(String(255), nullable=True)
    options_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    correct_index: Mapped[int] = mapped_column(Integer, nullable=False)
    explanation_id: Mapped[str] = mapped_column(Text, nullable=False)


class UserSrsCard(Base):
    __tablename__ = "user_srs_cards"
    __table_args__ = (UniqueConstraint("user_id", "item_type", "item_id", name="uq_user_srs_item"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    item_type: Mapped[str] = mapped_column(String(16), nullable=False)  # vocab | kanji | grammar
    item_id: Mapped[int] = mapped_column(Integer, nullable=False)
    stability: Mapped[float] = mapped_column(Float, default=0.4, nullable=False)
    difficulty: Mapped[float] = mapped_column(Float, default=5.0, nullable=False)
    reps: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    lapses: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    state: Mapped[str] = mapped_column(String(16), default="new", nullable=False)  # new|learning|review|relearning
    last_review_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    next_review_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)

    user: Mapped["User"] = relationship(back_populates="srs_cards")


class TryoutAttempt(Base):
    __tablename__ = "tryout_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    jlpt_level: Mapped[str] = mapped_column(String(4), index=True, nullable=False)
    score_goi: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    score_bunpou: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    score_dokkai: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    score_choukai: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    total_scaled_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    passed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    duration_seconds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    user: Mapped["User | None"] = relationship(back_populates="tryout_attempts")


class UserProgressSnapshot(Base):
    __tablename__ = "user_progress_snapshots"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True)
    mastered_ids_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    quiz_scores_json: Mapped[list[int]] = mapped_column(JSON, default=list, nullable=False)
    choukai_scores_json: Mapped[list[int]] = mapped_column(JSON, default=list, nullable=False)
    daily_reviewed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    daily_goal: Mapped[int] = mapped_column(Integer, default=20, nullable=False)
    srs_cards_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    tryout_history_json: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
