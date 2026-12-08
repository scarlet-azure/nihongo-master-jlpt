# NihongoMaster JLPT (N5 – N1)

Aplikasi web interaktif untuk belajar Bahasa Jepang tingkat **JLPT N5 hingga N1** khusus untuk pelajar Indonesia (persiapan ujian JLPT, *Tokutei Ginou*/LPK, dan beasiswa Jepang).

## Arsitektur Monorepo

```text
nihongo-master/
├── frontend/          # Next.js (App Router) + TypeScript + Tailwind CSS + TanStack Query
├── backend/           # FastAPI + SQLAlchemy 2.0 (Async) + Alembic + FSRS
├── nginx/             # Konfigurasi reverse proxy produksi
├── docker-compose.yml # PostgreSQL, Redis, FastAPI, Next.js
└── README.md
```

## Fitur Utama & Peningkatan

1. **5 Mode Belajar Lengkap (N5 – N1)**
   - **Kosakata (Goi / 語彙):** Daftar + Flashcard 3D interaktif, filter kategori, audio `ja-JP`, contoh kalimat & catatan nuansa.
   - **Kanji (漢字):** Onyomi, Kunyomi, jumlah goresan, radikal/mnemonik, jukugo, dan **Kanvas Latihan Menulis Kanji** (dengan panduan *ghost tracing*, grid, dan undo).
   - **Tata Bahasa (Bunpou / 文法):** Pola kalimat, rumus pembentukan, penjelasan bahasa Indonesia, dan contoh kalimat beraudio.
   - **Choukai (聴解):** Dialog multi-pembicara (pembedaan pitch/suara), pengatur kecepatan (`0.75x`, `1.0x`, `1.25x`), transkrip & terjemahan tersembunyi, serta soal pemahaman.
   - **Kuis JLPT Dinamis:** Generator soal otomatis (Kanji ↔ Kana, Arti, Bunpou, Susun Kalimat `★`) dengan *smart distractor* & pembahasan.
2. **FSRS Spaced Repetition (SRS):** Jadwal pengulangan berkala cerdas (*Again / Hard / Good / Easy*) berbasis stabilitas & kesulitan kartu.
3. **Simulasi Tryout JLPT:** Timer asli, pembagian sesi (Goi/Bunpou/Dokkai/Choukai), dan estimasi skor skala resmi **0–180** beserta status kelulusan.
4. **Tes Level JLPT Gratis (5 Menit):** Tes penempatan (*placement test*) tanpa login untuk mengetahui estimasi level JLPT pengguna saat ini.
5. **Programmatic SEO Pages:** Halaman statis/SSR untuk `/kosakata/[slug]`, `/kanji/[char]`, dan `/bunpou/[level]/[slug]`.
6. **Kontrol Global & UX Modern:** Toggle Furigana, toggle Romaji, Dark Mode, pencarian cepat (`Ctrl+K`), target harian, streak, dan *offline-resilient* (tetap berjalan mulus bahkan tanpa backend aktif).

---

## Cara Menjalankan Secara Lokal (Tanpa Docker)

### 1. Backend (FastAPI + SQLite lokal)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m app.seed
uvicorn app.main:app --reload --port 8000
```

API Docs tersedia di: `http://localhost:8000/docs`

### 2. Frontend (Next.js)

```powershell
cd frontend
npm install
npm run dev
```

Aplikasi tersedia di: `http://localhost:3000`

> **Catatan:** Secara default, backend menggunakan SQLite (`nihongomaster.db`) agar langsung jalan di lokal. Untuk produksi dengan PostgreSQL & Redis, cukup atur `.env` atau jalankan `docker compose up -d --build`.

---

## Deployment Produksi (Docker Compose)

```bash
cp .env.example .env
docker compose up -d --build
```
