from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import User
from app.schemas import AuthResponse, PreferencesUpdate, UserLogin, UserOut, UserRegister
from app.services.auth_service import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)

router = APIRouter(prefix="/auth", tags=["Auth"])


def _set_auth_cookie(request: Request, response: Response, token: str) -> None:
    is_https = (
        request.headers.get("x-forwarded-proto", "").lower() == "https"
        or request.url.scheme == "https"
    )
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=is_https,
        samesite="lax",
        max_age=60 * 60 * 24 * 7,
    )


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(
    payload: UserRegister,
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    existing = await db.execute(select(User).where(User.email == payload.email.lower()))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email sudah terdaftar. Silakan masuk.")

    user = User(
        email=payload.email.lower(),
        name=payload.name.strip(),
        hashed_password=hash_password(payload.password),
        role=payload.role,
        target_level=payload.target_level,
        last_active_date=date.today().isoformat(),
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    token = create_access_token(user.id)
    _set_auth_cookie(request, response, token)
    return AuthResponse(access_token=token, user=UserOut.model_validate(user))


@router.post("/login", response_model=AuthResponse)
async def login(
    payload: UserLogin,
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.email == payload.email.lower()))
    user = result.scalar_one_or_none()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Email atau kata sandi salah.")

    today = date.today().isoformat()
    if user.last_active_date != today:
        user.streak_days += 1
        user.last_active_date = today
        await db.commit()
        await db.refresh(user)

    token = create_access_token(user.id)
    _set_auth_cookie(request, response, token)
    return AuthResponse(access_token=token, user=UserOut.model_validate(user))


@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie("access_token")
    return {"message": "Berhasil keluar."}


@router.get("/me", response_model=UserOut)
async def get_me(user: User = Depends(get_current_user)):
    return UserOut.model_validate(user)


@router.patch("/preferences", response_model=UserOut)
async def update_preferences(
    payload: PreferencesUpdate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    prefs = dict(user.preferences_json or {})
    if payload.show_romaji is not None:
        prefs["show_romaji"] = payload.show_romaji
    if payload.show_furigana is not None:
        prefs["show_furigana"] = payload.show_furigana
    if payload.daily_goal is not None:
        prefs["daily_goal"] = payload.daily_goal
    user.preferences_json = prefs
    if payload.target_level is not None:
        user.target_level = payload.target_level
    await db.commit()
    await db.refresh(user)
    return UserOut.model_validate(user)
