"""
CLI utility to create or update a Super Admin user from the server terminal.
Usage:
  python -m app.create_admin admin@belajarjepang.id PasswordKuat123! "Nama Admin"
"""

import asyncio
import sys
from datetime import date

from sqlalchemy import select

from app.database import AsyncSessionLocal, Base, engine
from app.models import User
from app.services.auth_service import hash_password


async def upsert_admin(email: str, password: str, name: str) -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        clean_email = email.strip().lower()
        res = await db.execute(select(User).where(User.email == clean_email))
        user = res.scalar_one_or_none()
        if user:
            user.role = "admin"
            user.name = name.strip()
            user.hashed_password = hash_password(password)
            print(f"Updated existing user '{clean_email}' to Super Admin.")
        else:
            db.add(
                User(
                    email=clean_email,
                    name=name.strip(),
                    hashed_password=hash_password(password),
                    role="admin",
                    target_level="N1",
                    streak_days=1,
                    xp=0,
                    last_active_date=date.today().isoformat(),
                )
            )
            print(f"Created new Super Admin '{clean_email}'.")
        await db.commit()


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print('Usage: python -m app.create_admin <email> <password> [name]')
        sys.exit(1)
    arg_email = sys.argv[1]
    arg_pass = sys.argv[2]
    arg_name = sys.argv[3] if len(sys.argv) > 3 else "Super Admin"
    if len(arg_pass) < 8:
        print("Error: Password admin minimal 8 karakter.")
        sys.exit(1)
    asyncio.run(upsert_admin(arg_email, arg_pass, arg_name))
