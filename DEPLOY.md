# Panduan Upload ke GitHub & Deploy ke Domain / VPS

## 1. Upload Project ke GitHub (dari Komputer Lokal)

1. Buat repository baru di GitHub (misal: `nihongo-master-jlpt`), **jangan** centang *Add README* atau *.gitignore* (sudah ada di project ini).
2. Jalankan perintah berikut di folder project:

```powershell
git remote add origin https://github.com/USERNAME_KAMU/nihongo-master-jlpt.git
git branch -M main
git push -u origin main
```

---

## 2. Pull & Jalankan di VPS / Server (Ubuntu / Debian)

### A. Install Docker & Git (jika belum ada)
```bash
sudo apt update && sudo apt install -y git docker.io docker-compose-plugin
sudo usermod -aG docker $USER
```

### B. Clone Repository dari GitHub
```bash
git clone https://github.com/USERNAME_KAMU/nihongo-master-jlpt.git
cd nihongo-master-jlpt
```

### C. Konfigurasi `.env` Produksi
```bash
cp .env.example .env
nano .env
```
Pastikan mengubah minimal 3 variabel berikut:
- `SECRET_KEY`: isi string acak panjang (misal hasil `openssl rand -hex 32`).
- `CORS_ORIGINS`: isi domain kamu, contoh `https://nihongomaster.id,https://www.nihongomaster.id`.
- `NEXT_PUBLIC_API_URL`: isi `https://nihongomaster.id/api/v1`.
- *(Opsional)* `GEMINI_API_KEY`: isi API key Gemini agar fitur **AI Sensei** menggunakan LLM Gemini penuh.

### D. Jalankan Stack Produksi
```bash
docker compose up -d --build
```

Aplikasi kini aktif di port `80` (Nginx otomatis meneruskan `/api/*` ke FastAPI dan `/` ke Next.js).

---

## 3. Menghubungkan Domain & HTTPS (SSL Gratis)

### Opsi A (Paling Mudah): Cloudflare DNS + Proxy (Orange Cloud)
1. Arahkan A Record domain (`@` dan `www`) ke IP VPS kamu di Cloudflare dengan mode **Proxied (awan oranye)**.
2. Di Cloudflare → **SSL/TLS**, pilih mode **Flexible** (atau **Full** jika memasang Origin Certificate di Nginx).

### Opsi B: Certbot Let's Encrypt di Host VPS
Pasang Nginx + Certbot di host VPS dan arahkan `proxy_pass` ke container atau pasang sertifikat di `nginx/nginx.conf`.

---

## 4. Update Cepat di Masa Depan
Setiap kali ada perubahan baru yang di-push ke GitHub, cukup jalankan di VPS:
```bash
chmod +x deploy.sh
./deploy.sh
```
