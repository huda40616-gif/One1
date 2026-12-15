# Nyantri — Platform Digital Pesantren & Komunitas Islam

Aplikasi web dan Android (Capacitor) untuk ekosistem pesantren & komunitas Islam, dimulai dari Kabupaten Jember dan Indonesia: jaringan pondok pesantren, **Nyantri AI**, Al-Qur'an, Kitab Kuning, Kalender Hijriah, serta modul ibadah offline.

## Arsitektur Proyek

- **Frontend Web:** React 19 + TypeScript + Vite 8 + Tailwind CSS 4 (`src/`, `public/`, `index.html`).
- **Backend Server:** Express 4 (`server.ts`) dengan endpoint `POST /api/ai/stream` berbasis `@google/genai` (server-side `GEMINI_API_KEY`).
- **Android APK Wrapper:** Capacitor 7 (`android/`, `capacitor.config.json`, App ID `id.nyantri.app`).
- **CI/CD APK Release:** `.github/workflows/main.yml` (mem-build web bundle, sinkronisasi ke Capacitor, kompilasi `./gradlew assembleDebug`, dan rilis ke GitHub Releases).

## Menjalankan Secara Lokal (Web)

```bash
npm install
npm run dev
```

Pemeriksaan tipe & build produksi:

```bash
npm run lint
npm run build
```

## Variabel Lingkungan (`.env.example`)

- `GEMINI_API_KEY` — Kunci API Gemini utama untuk backend `server.ts` (di Google AI Studio diisi melalui panel **Settings > Secrets**, jangan pernah disimpan ke kode frontend atau `.env.example`). Untuk cadangan otomatis saat kuota habis, Anda juga dapat mengisi `GEMINI_API_KEYS` (dipisahkan koma) atau `GEMINI_API_KEY_1` s.d. `GEMINI_API_KEY_10` di **Settings > Secrets**.
- `APP_URL` — URL aplikasi yang di-host (diisi otomatis oleh runtime AI Studio / Cloud Run).
- `VITE_API_BASE_URL` — Opsional. Kosongkan untuk web (satu origin). Untuk build APK yang ingin mengakses Nyantri AI, isi melalui GitHub Repository Variable menuju URL backend yang telah di-host.

## Sinkronisasi & Build Android APK

Untuk menyinkronkan build web ke folder `android/`:

```bash
npm run android:sync
```

Workflow GitHub Actions (`.github/workflows/main.yml`) berjalan otomatis saat push ke branch `main`/`master`, tag `v*`, atau secara manual lewat `workflow_dispatch`.

## Catatan Penting Saat Mengedit di Google AI Studio

- **Jangan menghapus atau mengubah** folder `android/`, `capacitor.config.json`, dan `.github/workflows/main.yml`.
- **Jangan mengubah** blok `server.hmr`/`watch` atau plugin `copy-unbundled-src-assets` pada `vite.config.ts`.
- **Jangan menghapus** `metadata.json` atau data terverifikasi pada `public/assets/nu/`.
- Simpan seluruh kredensial API hanya di sisi server (`process.env`).
