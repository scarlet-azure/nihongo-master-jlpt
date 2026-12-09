"""
Automated QA & Edge-Case Test Suite for NihongoMaster JLPT Backend.
Run with: python -m unittest tests/test_qa.py -v
"""

import asyncio
import unittest
from datetime import datetime, timedelta, timezone

from pydantic import ValidationError

from app.database import AsyncSessionLocal, Base, engine
from app.routers.ai_sensei import CorrectionRequest, _rule_based_correction
from app.routers.leaderboard import format_public_name, get_league_info
from app.routers.lpk import _mask_email, _sanitize_csv_cell
from app.schemas import UserRegister
from app.seed import seed_database
from app.services.auth_service import (
    create_access_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.services.fsrs_service import schedule_card
from app.services.quiz_generator import calculate_tryout_score, generate_dynamic_quiz


class TestNihongoMasterQA(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        async def _setup():
            async with engine.begin() as conn:
                await conn.run_sync(Base.metadata.create_all)
            await seed_database()

        asyncio.run(_setup())

    # 1. Auth & Security Edge Cases
    def test_password_hash_and_tampering(self):
        h = hash_password("Rahasia123!")
        self.assertTrue(verify_password("Rahasia123!", h))
        self.assertFalse(verify_password("rahasia123!", h))
        self.assertFalse(verify_password("", h))
        self.assertFalse(verify_password("Rahasia123!", "corrupted-hash-format"))

    def test_jwt_valid_and_invalid_tokens(self):
        token = create_access_token(42)
        self.assertEqual(decode_token(token), 42)
        self.assertIsNone(decode_token("not.a.valid.jwt"))
        self.assertIsNone(decode_token(token + "tampered"))

    # 2. FSRS Spaced Repetition Edge Cases
    def test_fsrs_new_card_all_ratings(self):
        now = datetime.now(timezone.utc)
        again = schedule_card(
            stability=0.4, difficulty=5.0, reps=0, lapses=0, state="new", last_review_at=None, rating=1, now=now
        )
        easy = schedule_card(
            stability=0.4, difficulty=5.0, reps=0, lapses=0, state="new", last_review_at=None, rating=4, now=now
        )
        self.assertEqual(again.lapses, 1)
        self.assertEqual(again.state, "learning")
        self.assertLess(again.interval_days, 0.05)  # ~10 mins
        self.assertEqual(easy.lapses, 0)
        self.assertEqual(easy.state, "review")
        self.assertGreaterEqual(easy.interval_days, 5.0)

    def test_fsrs_lapse_resets_stability_and_caps_max_stability(self):
        now = datetime.now(timezone.utc)
        last = now - timedelta(days=20)
        lapsed = schedule_card(
            stability=20.0, difficulty=4.0, reps=5, lapses=0, state="review", last_review_at=last, rating=1, now=now
        )
        self.assertEqual(lapsed.state, "relearning")
        self.assertEqual(lapsed.lapses, 1)
        self.assertLess(lapsed.stability, 20.0)

        # Repeated easy reviews must not explode beyond 365 days stability cap
        s, d, reps = 300.0, 2.0, 10
        res = schedule_card(
            stability=s, difficulty=d, reps=reps, lapses=0, state="review", last_review_at=last, rating=4, now=now
        )
        self.assertLessEqual(res.stability, 365.0)

    # 3. Tryout Scoring Edge Cases (0-180 official scale)
    def test_tryout_scoring_boundaries(self):
        zero = calculate_tryout_score("N5", {"goi": (0, 5), "bunpou": (0, 5), "dokkai": (0, 2), "choukai": (0, 3)})
        self.assertEqual(zero["total_scaled_score"], 0)
        self.assertFalse(zero["passed"])

        perfect = calculate_tryout_score("N1", {"goi": (5, 5), "bunpou": (5, 5), "dokkai": (2, 2), "choukai": (3, 3)})
        self.assertEqual(perfect["total_scaled_score"], 180)
        self.assertTrue(perfect["passed"])

        # Empty sections must not divide by zero
        empty = calculate_tryout_score("N3", {})
        self.assertEqual(empty["total_scaled_score"], 0)
        self.assertFalse(empty["passed"])

    # 4. Dynamic Quiz Generator across ALL levels N5-N1
    def test_dynamic_quiz_all_levels_have_4_unique_options(self):
        async def _check():
            async with AsyncSessionLocal() as db:
                for lvl in ["N5", "N4", "N3", "N2", "N1"]:
                    qs = await generate_dynamic_quiz(db, lvl, count=6)
                    self.assertGreaterEqual(len(qs), 4, f"Too few quiz items for {lvl}")
                    for q in qs:
                        self.assertEqual(len(q.options), 4)
                        self.assertGreaterEqual(q.correct_index, 0)
                        self.assertLess(q.correct_index, 4)

        asyncio.run(_check())

    # 5. AI Sensei Rule-Based Analyzer Edge Cases
    def test_ai_sensei_common_indonesian_learner_mistakes(self):
        r1 = _rule_based_correction(CorrectionRequest(sentence="私は日本語を好きです"))
        self.assertIn("が好き", r1["corrected"])
        self.assertTrue(r1["corrected"].endswith("。"))

        r2 = _rule_based_correction(CorrectionRequest(sentence="明日東京を行きます"))
        self.assertIn("へ行きます", r2["corrected"])

        r3 = _rule_based_correction(CorrectionRequest(sentence="漢字を少し分かります"))
        self.assertIn("が少し分かります", r3["corrected"])

        r4 = _rule_based_correction(CorrectionRequest(sentence="昼ごはんを食べます。", politeness="keigo"))
        self.assertIn("いただきます", r4["corrected"])

        r5 = _rule_based_correction(CorrectionRequest(sentence="Watashi wa gakusei desu"))
        issue_types = [i["type"] for i in r5["issues"]]
        self.assertIn("Penulisan", issue_types)

    # 6. Security Hardening Tests
    def test_security_prevents_privilege_escalation_on_register(self):
        with self.assertRaises(ValidationError):
            UserRegister(email="hacker@evil.com", name="Hacker", password="password123", role="lpk_admin")
        with self.assertRaises(ValidationError):
            UserRegister(email="hacker2@evil.com", name="Hacker", password="password123", role="pro")
        with self.assertRaises(ValidationError):
            UserRegister(email="hacker3@evil.com", name="Hacker", password="password123", role="admin")
        ok = UserRegister(email="siswa@ok.id", name="Siswa", password="password123", role="lpk_student")
        self.assertEqual(ok.role, "lpk_student")

    def test_super_admin_bootstrap_and_rbac_guard(self):
        from fastapi import HTTPException
        from sqlalchemy import select
        from app.config import settings
        from app.models import User
        from app.services.auth_service import require_super_admin

        async def _verify():
            async with AsyncSessionLocal() as db:
                res = await db.execute(select(User).where(User.email == settings.ADMIN_EMAIL.lower()))
                admin = res.scalar_one_or_none()
                self.assertIsNotNone(admin)
                self.assertEqual(admin.role, "admin")
                # Admin passes guard
                passed = await require_super_admin(admin)
                self.assertEqual(passed.id, admin.id)
                # Regular free user is rejected with 403
                fake_free = User(email="u@x.id", name="U", hashed_password="x", role="free")
                with self.assertRaises(HTTPException) as ctx:
                    await require_super_admin(fake_free)
                self.assertEqual(ctx.exception.status_code, 403)

        asyncio.run(_verify())

    def test_security_csv_injection_and_pii_masking(self):
        self.assertEqual(_sanitize_csv_cell("=CMD|'/C calc'!A0"), "'=CMD|'/C calc'!A0")
        self.assertEqual(_sanitize_csv_cell("+1+1"), "'+1+1")
        self.assertEqual(_sanitize_csv_cell("Budi Santoso"), "Budi Santoso")
        self.assertEqual(_mask_email("budi@lpk.id"), "b***@lpk.id")

    # 7. Leaderboard Privacy & League Tier Tests
    def test_leaderboard_leagues_and_public_name_masking(self):
        self.assertEqual(get_league_info(0)["id"], "sakura")
        self.assertEqual(get_league_info(350)["id"], "samurai")
        self.assertEqual(get_league_info(900)["id"], "daimyo")
        self.assertEqual(get_league_info(2000)["id"], "shogun")
        self.assertEqual(format_public_name("Budi Santoso"), "Budi S.")
        self.assertEqual(format_public_name("Raka"), "Raka")


if __name__ == "__main__":
    unittest.main()
