# Panduan Build Aplikasi Android (Play Store) & iOS dengan Capacitor

Project **NihongoMaster JLPT (`belajarjepang.id`)** sudah siap dibungkus menjadi aplikasi native Android (`.apk` / `.aab`) dan iOS (`.ipa`) menggunakan **Ionic Capacitor**, tanpa mengubah kode web maupun server produksi!

---

## Arsitektur Mobile App

- **Frontend Mobile Bundle:** Dibangun lewat `npm run build:mobile` → menghasilkan folder statis `frontend/out/` (100% bisa berjalan *offline* di dalam HP untuk Flashcard, Kana, Katsuyou, Dokkai, & FSRS).
- **Backend Cloud API:** Terhubung langsung ke `https://belajarjepang.id/api/v1` (CORS sudah mengizinkan `capacitor://localhost` dan `https://localhost`).
- **Docker VPS Web:** `npm run build` biasa tetap membangun mode `standalone` untuk `belajarjepang.id`.

---

## 1. Install Capacitor CLI & Platform Android (Sekali Saja di Komputer Lokal)

Pastikan **Android Studio** (dengan Android SDK) dan **Node.js 20+** sudah terpasang.

```powershell
cd frontend
npm install @capacitor/core @capacitor/cli @capacitor/android
# Opsional untuk iOS (khusus macOS + Xcode):
# npm install @capacitor/ios
```

Tambahkan platform Android:
```powershell
npm run build:mobile
npx cap add android
```

---

## 2. Tambahkan Izin Mikrofon & Internet di Android (Untuk Shadowing Coach)

Buka `frontend/android/app/src/main/AndroidManifest.xml` dan pastikan 2 permission berikut ada di dalam `<manifest>`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
```

---

## 3. Update & Buka di Android Studio (Setiap Ada Perubahan Fitur)

```powershell
cd frontend
npm run build:mobile
npx cap sync android
npx cap open android
```

Di **Android Studio**:
- Klik **Run (▶)** untuk uji coba langsung di Emulator / HP Android via USB.
- Untuk rilis ke **Google Play Store**: menu **Build → Generate Signed App Bundle / APK → Android App Bundle (`.aab`)**.

---

## 4. (Opsional) Build untuk iOS App Store (macOS + Xcode)

```bash
cd frontend
npm install @capacitor/ios
npm run build:mobile
npx cap add ios
npx cap sync ios
npx cap open ios
```
Tambahkan `NSMicrophoneUsageDescription` dan `NSSpeechRecognitionUsageDescription` di `Info.plist` agar fitur Shadowing Coach berjalan mulus di iPhone/iPad.

---

## 5. Pastikan CORS di `.env` VPS Mendukung Aplikasi Mobile

Di `.env` VPS `belajarjepang.id`, pastikan `CORS_ORIGINS` mencakup origin Capacitor:
```env
CORS_ORIGINS=https://belajarjepang.id,https://www.belajarjepang.id,capacitor://localhost,https://localhost,http://localhost
```
Lalu jalankan `bash deploy.sh` di VPS.
