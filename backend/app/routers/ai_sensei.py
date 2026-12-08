import json
import re
import urllib.error
import urllib.request

from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.config import settings

router = APIRouter(prefix="/ai-sensei", tags=["AI Sensei"])


class CorrectionRequest(BaseModel):
    sentence: str = Field(min_length=1, max_length=600)
    intended_meaning: str = Field(default="", max_length=300)
    jlpt_level: str = Field(default="N4", pattern="^N[1-5]$")
    politeness: str = Field(default="teineigo", pattern="^(casual|teineigo|keigo)$")


class KaiwaMessage(BaseModel):
    role: str = Field(pattern="^(user|assistant)$")
    text: str


class KaiwaRequest(BaseModel):
    scenario: str = Field(default="tokutei_interview")
    message: str = Field(min_length=1, max_length=500)
    history: list[KaiwaMessage] = []


def _call_gemini_json(prompt: str) -> dict | None:
    if not settings.GEMINI_API_KEY:
        return None
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
    )
    body = json.dumps(
        {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseMimeType": "application/json", "temperature": 0.4},
        }
    ).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            text = data["candidates"][0]["content"]["parts"][0]["text"]
            return json.loads(text)
    except (urllib.error.URLError, KeyError, json.JSONDecodeError, TimeoutError):
        return None


def _rule_based_correction(req: CorrectionRequest) -> dict:
    s = req.sentence.strip()
    issues: list[dict[str, str]] = []
    corrected = s

    # 1. Detect Romaji / Latin text
    if re.search(r"[a-zA-Z]{3,}", s):
        issues.append(
            {
                "type": "Penulisan",
                "detail": "Terdapat huruf Latin/Romaji. Sebaiknya tulis menggunakan Hiragana, Katakana, atau Kanji agar terbiasa dengan format JLPT.",
            }
        )

    # 2. Common Indonesian learner mistake: 好き with を instead of が (allows adverb like とても/少し in between)
    if re.search(r"を([^。！？、]{0,6})(好き|すき)", corrected):
        corrected = re.sub(r"を([^。！？、]{0,6})(好き|すき)", r"が\1\2", corrected)
        issues.append(
            {
                "type": "Partikel (が vs を)",
                "detail": "Kata sifat 好き (suka) menggunakan partikel が, bukan を. Contoh: 日本語が好きです。",
            }
        )

    # 3. 行く / 来る / 帰る with を instead of に/へ
    if re.search(r"を(行き|いき|来|き|帰り|かえり)", corrected):
        corrected = re.sub(r"を(行き|いき|来|き|帰り|かえり)", r"へ\1", corrected)
        issues.append(
            {
                "type": "Partikel Arah (へ/に)",
                "detail": "Untuk kata kerja perpindahan tempat (行く, 来る, 帰る), gunakan partikel へ atau に untuk tujuan, bukan を.",
            }
        )

    # 4. わかる / できる with を instead of が (allows adverb like 少し/よく in between)
    if re.search(r"を([^。！？、]{0,6})(分かり|わかり|でき|出来)", corrected):
        corrected = re.sub(r"を([^。！？、]{0,6})(分かり|わかり|でき|出来)", r"が\1\2", corrected)
        issues.append(
            {
                "type": "Partikel Kemampuan (が)",
                "detail": "Kata kerja potensi/kemampuan seperti 分かる (mengerti) dan できる (bisa) berpasangan dengan partikel が.",
            }
        )

    # 5. Politeness check
    if req.politeness == "teineigo" and not re.search(r"(です|ます|ません|でした|ください|ましょう)[。！？?]*$", corrected):
        if corrected.endswith("。"):
            corrected = corrected[:-1] + "です。"
        else:
            corrected = corrected + "です。"
        issues.append(
            {
                "type": "Tingkat Kesopanan (Teineigo)",
                "detail": "Mode sopan (です・ます) dipilih. Pastikan akhir kalimat menggunakan bentuk です atau ます.",
            }
        )
    elif req.politeness == "keigo" and "食べます" in corrected:
        corrected = corrected.replace("食べます", "いただきます")
        issues.append(
            {
                "type": "Keigo (Kenjougo)",
                "detail": "Dalam bahasa bisnis/sangat sopan, 食べます untuk diri sendiri diubah menjadi いただきます.",
            }
        )

    # 6. Punctuation check
    if not re.search(r"[。！？?]$", corrected):
        corrected += "。"
        issues.append(
            {
                "type": "Tanda Baca",
                "detail": "Tambahkan tanda titik Jepang (。) di akhir kalimat pernyataan.",
            }
        )

    score = max(55, 100 - len(issues) * 12)
    if not issues:
        issues.append(
            {
                "type": "Sudah Bagus!",
                "detail": "Struktur partikel dan kesopanan kalimatmu sudah terlihat alami untuk tingkat "
                + req.jlpt_level
                + ".",
            }
        )

    return {
        "engine": "builtin_analyzer",
        "original": s,
        "corrected": corrected,
        "natural_alternative": corrected,
        "score": score,
        "politeness": req.politeness,
        "issues": issues,
        "tip_id": "Tip AI Sensei: Aktifkan GEMINI_API_KEY di file .env backend untuk analisis nuansa native & penjelasan mendalam bertenaga Gemini!",
    }


@router.post("/correct")
async def correct_sentence(req: CorrectionRequest):
    prompt = f"""
Kamu adalah guru bahasa Jepang native yang fasih bahasa Indonesia (AI Sensei untuk pelajar JLPT {req.jlpt_level}).
Koreksi kalimat Jepang berikut dengan target tingkat kesopanan: {req.politeness}.
Kalimat siswa: "{req.sentence}"
Maksud dalam bahasa Indonesia (jika ada): "{req.intended_meaning}"

Balas HANYA dalam JSON dengan struktur persis:
{{
  "original": "...",
  "corrected": "...",
  "natural_alternative": "...",
  "score": 0-100,
  "politeness": "{req.politeness}",
  "issues": [{{"type": "Partikel/Tata Bahasa/Kosakata", "detail": "penjelasan singkat dalam bahasa Indonesia"}}],
  "tip_id": "1 tips praktis dalam bahasa Indonesia"
}}
"""
    ai_res = _call_gemini_json(prompt)
    if ai_res and "corrected" in ai_res:
        ai_res["engine"] = f"gemini ({settings.GEMINI_MODEL})"
        return ai_res

    return _rule_based_correction(req)


SCENARIO_PROMPTS = {
    "tokutei_interview": {
        "title": "Wawancara Kerja Tokutei Ginou",
        "replies": [
            {
                "jp": "ありがとうございます。日本で働きたい理由をもう少し教えていただけますか。",
                "reading": "ありがとうございます。にほんで はたらきたい りゆうを もうすこし おしえていただけますか。",
                "id": "Terima kasih. Bisakah Anda ceritakan sedikit lebih detail alasan ingin bekerja di Jepang?",
                "hint": "日本の技術を学びたいからです。(Karena saya ingin belajar teknologi Jepang.)",
            },
            {
                "jp": "素晴らしいですね！日本語の勉強はどのくらい続けていますか。",
                "reading": "すばらしいですね！にほんごの べんきょうは どのくらい つづけていますか。",
                "id": "Luar biasa! Sudah berapa lama Anda terus belajar bahasa Jepang?",
                "hint": "一年間くらい毎日勉強しています。(Saya belajar setiap hari sekitar satu tahun.)",
            },
            {
                "jp": "よく頑張っていますね。最後に、何か質問はありますか。",
                "reading": "よく がんばっていますね。さいごに、なにか しつもんは ありますか。",
                "id": "Anda berusaha keras sekali ya. Terakhir, apakah ada pertanyaan?",
                "hint": "はい、寮について教えていただけますか。(Ya, bisakah jelaskan tentang asrama?)",
            },
        ],
    },
    "restaurant": {
        "title": "Pesan Makanan di Restoran Jepang",
        "replies": [
            {
                "jp": "かしこまりました！お飲み物はいかがなさいますか。",
                "reading": "かしこまりました！おのみものは いかがなさいますか。",
                "id": "Baik, dimengerti! Untuk minumannya mau pesan apa?",
                "hint": "冷たいお茶をお願いします。(Tolong teh dingin.)",
            },
            {
                "jp": "はい、少々お待ちくださいませ。辛いものは大丈夫ですか。",
                "reading": "はい、しょうしょう おまちくださいませ。からいものは だいじょうぶですか。",
                "id": "Baik, mohon tunggu sebentar. Apakah Anda bisa makan pedas?",
                "hint": "はい、辛いものが好きです。(Ya, saya suka makanan pedas.)",
            },
        ],
    },
    "station": {
        "title": "Bertanya Arah di Stasiun Tokyo",
        "replies": [
            {
                "jp": "新宿駅ですね。山手線の三番ホームから乗ると早いですよ。",
                "reading": "しんじゅくえきですね。やまのてせんの さんばんホームから のると はやいですよ。",
                "id": "Stasiun Shinjuku ya. Kalau naik dari peron 3 jalur Yamanote lebih cepat lho.",
                "hint": "ありがとうございます！何分くらいかかりますか。(Terima kasih! Kira-kira berapa menit?)",
            },
            {
                "jp": "だいたい十五分くらいで着きますよ。気をつけて行ってらっしゃい！",
                "reading": "だいたい じゅうごふんくらいで つきますよ。きをつけて いってらっしゃい！",
                "id": "Kira-kira 15 menit sampai kok. Hati-hati di jalan ya!",
                "hint": "助かりました、ありがとうございます！(Sangat membantu, terima kasih!)",
            },
        ],
    },
}


@router.post("/kaiwa")
async def kaiwa_chat(req: KaiwaRequest):
    scenario_info = SCENARIO_PROMPTS.get(req.scenario, SCENARIO_PROMPTS["tokutei_interview"])
    prompt = f"""
Kamu adalah partner percakapan Jepang (AI Sensei) untuk skenario: {scenario_info['title']}.
Riwayat chat: {[m.model_dump() for m in req.history[-6:]]}
Pesan user terbaru: "{req.message}"

Balas dalam bahasa Jepang yang natural (sesuai skenario), sertakan bacaan hiragana, terjemahan Indonesia, koreksi singkat jika pesan user ada kesalahan, dan 1 saran balasan berikutnya.
Balas HANYA JSON:
{{
  "reply_jp": "...",
  "reply_reading": "...",
  "reply_id": "...",
  "feedback_id": "...",
  "suggested_reply": "..."
}}
"""
    ai_res = _call_gemini_json(prompt)
    if ai_res and "reply_jp" in ai_res:
        ai_res["engine"] = f"gemini ({settings.GEMINI_MODEL})"
        return ai_res

    turn = len([m for m in req.history if m.role == "user"])
    replies = scenario_info["replies"]
    chosen = replies[turn % len(replies)]
    return {
        "engine": "builtin_roleplay",
        "reply_jp": chosen["jp"],
        "reply_reading": chosen["reading"],
        "reply_id": chosen["id"],
        "feedback_id": "Respon bagus! Terus gunakan bentuk sopan (です・ます) agar percakapan terdengar ramah dan profesional.",
        "suggested_reply": chosen["hint"],
    }
