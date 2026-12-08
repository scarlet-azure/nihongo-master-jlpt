from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserRegister(BaseModel):
    email: EmailStr
    name: str = Field(min_length=2, max_length=120)
    password: str = Field(min_length=6, max_length=128)
    target_level: str = Field(default="N5", pattern="^N[1-5]$")
    # Security: prevent privilege escalation — only allow free or lpk_student via public registration
    role: str = Field(default="free", pattern="^(free|lpk_student)$")


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    name: str
    role: str
    streak_days: int
    xp: int
    target_level: str
    preferences_json: dict[str, Any]


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class PreferencesUpdate(BaseModel):
    show_romaji: bool | None = None
    show_furigana: bool | None = None
    daily_goal: int | None = Field(default=None, ge=5, le=200)
    target_level: str | None = Field(default=None, pattern="^N[1-5]$")


class VocabOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    jlpt_level: str
    word: str
    reading: str
    romaji: str
    meaning_id: str
    part_of_speech: str
    audio_url: str | None = None
    example_sentence_jp: str
    example_sentence_reading: str
    example_sentence_id: str
    nuance_note: str | None = None


class KanjiOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    character: str
    jlpt_level: str
    onyomi_json: list[str]
    kunyomi_json: list[str]
    meaning_id: str
    stroke_count: int
    radical: str | None = None
    mnemonic_id: str | None = None
    compounds_json: list[dict[str, str]]
    svg_url: str | None = None


class GrammarOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    jlpt_level: str
    pattern: str
    formula: str
    meaning_id: str
    explanation_id: str
    examples_json: list[dict[str, str]]


class QuestionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    jlpt_level: str
    category: str
    prompt_text: str
    dialogue_json: list[dict[str, Any]] | None = None
    audio_url: str | None = None
    options_json: list[str]
    correct_index: int
    explanation_id: str


class DynamicQuizItem(BaseModel):
    id: str
    jlpt_level: str
    category: str
    prompt_text: str
    sub_text: str | None = None
    options: list[str]
    correct_index: int
    explanation_id: str


class SrsReviewRequest(BaseModel):
    item_type: str = Field(pattern="^(vocab|kanji|grammar)$")
    item_id: int
    rating: int = Field(ge=1, le=4)  # 1=Again, 2=Hard, 3=Good, 4=Easy


class SrsCardOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    item_type: str
    item_id: int
    stability: float
    difficulty: float
    reps: int
    lapses: int
    state: str
    last_review_at: datetime | None
    next_review_at: datetime


class TryoutSubmitRequest(BaseModel):
    jlpt_level: str = Field(pattern="^N[1-5]$")
    answers: list[dict[str, Any]]
    duration_seconds: int = Field(ge=1, default=60)


class TryoutAttemptOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    jlpt_level: str
    score_goi: int
    score_bunpou: int
    score_dokkai: int
    score_choukai: int
    total_scaled_score: int
    passed: bool
    duration_seconds: int
    created_at: datetime
