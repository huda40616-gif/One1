# Audit Repository One1 (Nyantri) untuk Google AI Studio

Tanggal audit: 15 Desember 2026
Repository: https://github.com/huda40616-gif/One1
Branch: `main`
Commit HEAD saat audit: `491f9697e3bc706eab03ccb7a5621830d36bd353` (14 Desember 2026, "fix(ci): use preinstalled Android SDK on runner")
Sifat audit: **read-only**. Tidak ada file repo yang diubah, tidak ada commit/push, tidak ada yang dihapus.
Build lokal **tidak dijalankan** (clone hasil unduhan tidak lolos pemeriksaan risiko eksekusi sistem, jadi hanya dibaca sebagai teks; selain itu `node_modules` memang tidak ada di repo). Kesimpulan build APK mengacu pada riwayat kemarin: build GitHub Actions berhasil dan APK terbit di Releases.

---

## 1. Ringkasan satu halaman

**Kabar baiknya: proyek ini memang lahir dari Google AI Studio, jadi fondasinya sudah cocok.** Buktinya ada di repo sendiri:

- `metadata.json` di root dengan format AI Studio (`name`, `description`, `requestFramePermissions`, `majorCapabilities: ["MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"]`).
- `index.html` di root memuat `/src/main.tsx` (pola Vite standar AI Studio).
- `vite.config.ts` berisi komentar khas AI Studio soal `DISABLE_HMR` ("HMR is disabled in AI Studio via DISABLE_HMR env var. Do not modify").
- `.env.example` menyebut AI Studio menyuntikkan `GEMINI_API_KEY` dan `APP_URL` secara otomatis.
- Backend `server.ts` memakai `@google/genai` di sisi server dengan `process.env.GEMINI_API_KEY` dan header `User-Agent: aistudio-build`.
- Ada folder `public/assets/aistudio/` berisi gambar hasil generate AI Studio.

Jadi secara struktur, **frontend + backend web Nyantri siap diimpor/diedit lagi di AI Studio Build mode** (menu **+ → Import from GitHub**, atau tautkan repo yang sudah ada lewat Settings → GitHub untuk sinkronisasi dua arah).

**Yang tidak ikut jalan di AI Studio** (dan memang tidak perlu): folder `android/` (Capacitor/Gradle), `capacitor.config.json`, dan `.github/workflows/main.yml`. Itu bagian APK; AI Studio hanya mengurus web. Bahayanya bukan saat impor, tapi saat **ekspor/push balik dari AI Studio ke GitHub**: AI Studio bisa menormalisasi struktur proyek ke runtime-nya dan berpotensi menimpa/menghapus file yang tidak dikenalnya (`android/`, workflow). Karena itu langkah aman di bagian 6 wajib diikuti: impor ke repo salinan/branch dulu, jangan langsung sinkron dua arah ke `main` One1.

**Beban terbesar repo adalah aset, bukan kode.** Total 455 file, ±106 MB di luar `.git`. Kode `src/` hanya 30 file / 664 KB. Sisanya: `public/` 174 file / 52 MB (data Qur'an per surah, doa, font, audio adzan) dan `android/` 240 file / 54 MB — yang sebagian besar adalah **salinan duplikat** hasil `cap sync` (`android/app/src/main/assets/public/` ±53 MB) yang sebenarnya sudah masuk `.gitignore` Android tapi tetap ter-commit. Duplikat inilah yang paling mungkin membuat impor ke AI Studio lambat/gagal dan membuat ekspor balik berbahaya.

**Status: BISA diimpor dan diedit di AI Studio untuk bagian web, dengan syarat pengaman di bagian 5–6.** Fitur AI di dalam APK tetap belum jalan karena `VITE_API_BASE_URL` masih kosong (backend belum dideploy) — itu urusan terpisah dan tidak menghalangi edit di AI Studio, karena di AI Studio backend `server.ts` jalan dengan `GEMINI_API_KEY` dari panel Secrets.

---

## 2. Inventaris lengkap

### 2.1 Struktur utama (455 file ter-track)

| Bagian | File | Ukuran | Isi |
|---|---|---|---|
| `src/` | 30 | 664 KB | Kode React/TypeScript aplikasi |
| `public/` | 174 | 52 MB | Aset statis: data NU/Qur'an/doa (JSON), font, audio adzan, gambar |
| `android/` | 240 | 54 MB | Proyek Capacitor Android + salinan aset web hasil sync |
| Root | 11 | kecil | `index.html`, `server.ts`, `package.json`, `metadata.json`, `capacitor.config.json`, `vite.config.ts`, `tsconfig.json`, `.env.example`, `.gitignore`, `bun.lock`, `.github/workflows/main.yml` |

Tidak ada `README`, tidak ada `node_modules`, tidak ada `dist` yang ter-commit (bagus). Lockfile hanya `bun.lock` (tidak ada `package-lock.json`), padahal workflow dan AI Studio memakai npm — lihat temuan P1.

Riwayat commit terakhir:
```
491f969 fix(ci): use preinstalled Android SDK on runner
f189600 fix(ci): repair release workflow expression
af1b416 fix: esbuild peer conflict blocking npm install in APK build
e58020e chore: rename UKHUWWAH branding to Nyantri
f3295f6 feat: add Capacitor support and Android APK build workflow
```

### 2.2 Frontend

- **Framework:** React 19 + TypeScript + Vite 8 + Tailwind CSS 4 (`@tailwindcss/vite`), ikon `lucide-react`, animasi `motion`, jadwal salat `adhan`.
- **Entry point:** `index.html` → `src/main.tsx` → `src/App.tsx` (306 baris).
- **Routing:** manual, tanpa react-router. State rute di context; `App.tsx` switch berdasarkan `route.name`. Tab bawah 5: Beranda, Al-Qur'an, Nyantri AI, Kitab, Ibadah. Rute lain: kalender, khazanah, network (jaringan pesantren), profil pesantren, forum tanya, notifikasi, settings, admin, dll.
- **State:** satu context besar `src/context/UkhuwwahContext.tsx` (1.240 baris) + `localStorage`. Tidak ada Redux/Zustand.
- **Layar (`src/screens/`, 10 file):** HomeScreen, QuranScreen (1.407 baris), IbadahScreen (1.975), KalenderScreen (1.518), KhazanahScreen, KitabScreen, PesantrenNetworkScreen, UkhuwwahAiScreen, SubScreens, ExtraFeatureScreens.
- **Komponen (`src/components/`, 6 file):** AnimatedPondokNetworkCanvas, KnowledgePesantrenSphere3D, IslamicPatternBackdrop, ModalsAndSheets, NyantriBrandLogo, UkhuwwahBrandLogo (alias re-export).
- **Data/domain:** `src/data/` (seed Jember, katalog kitab, loader data NU dari `public/assets/nu/...`), `src/domain/` (kalkulator waktu salat, mesin kalender, mesin sphere 3D), `src/theme/ukhuwwahTheme.ts` (4 tema), `src/types/ukhuwwah.ts`, `src/utils/safeHtml.ts`.
- **Panggilan API dari frontend:** hanya satu, di `src/context/UkhuwwahContext.tsx:601-602`: `fetch(\`${apiBase}/api/ai/stream\`)` dengan `apiBase` dari `import.meta.env.VITE_API_BASE_URL` (kosong = relatif ke origin yang sama, benar untuk web/AI Studio; untuk APK harus diisi URL backend).
- **Capacitor di kode web:** tidak ada import `@capacitor/*` di `src/` sama sekali. Aplikasi web murni; Capacitor hanya membungkus hasil build. Ini kabar baik untuk AI Studio.
- **Izin browser:** tidak ditemukan pemakaian kamera/mikrofon/geolocation di `src/`, jadi `requestFramePermissions: []` di metadata.json sudah tepat. (Notifikasi yang ada adalah notifikasi in-app, bukan Notification API.)

### 2.3 Backend (`server.ts`, 254 baris, Express 4)

- Satu endpoint: `POST /api/ai/stream` — streaming jawaban Gemini (SSE `text/event-stream`), dengan system instruction anti-karang ayat/hadis, mode referensi terverifikasi vs pengetahuan umum, riwayat 6 pasang terakhir, konteks RAG sederhana dari dokumen yang dikirim klien (maks 4 dokumen + 4 snippet), fallback model bila error sementara (429/503/504 dll).
- Model yang ditulis di kode: `gemini-4-hydrogen` (utama) dan `gemini-3.5-flash-lite` (fallback) — **perlu diverifikasi ketersediaannya** di akun/API saat ini; nama model yang tidak tersedia akan membuat fitur AI gagal walau key benar.
- `GEMINI_API_KEY` dibaca dari `process.env` di server saja (baris 47, 91). Tidak ada key di frontend. Benar dan sesuai pola AI Studio.
- CORS terbatas: hanya origin `https://localhost`, `http://localhost`, `capacitor://localhost` (untuk APK). Untuk web satu origin tidak masalah.
- Dev: Vite middleware mode; produksi: serve `dist/` + fallback SPA. Port dari `process.env.PORT` atau 3000, bind `0.0.0.0`. Cocok dengan runtime AI Studio/Cloud Run.
- **Tidak ada** autentikasi, rate limit, helmet, atau pembatasan ukuran pertanyaan/riwayat selain body JSON maks 2 MB. Siapa pun yang tahu URL backend bisa memakai kuota Gemini pemilik key. Di AI Studio ini tertutup oleh akses applet; bila nanti dideploy publik untuk APK, ini wajib diperbaiki dulu (P1).

### 2.4 Konfigurasi

- **`package.json`** — nama `nyantri`, versi `0.0.0`, `private: true`. Scripts: `dev`/`start` = `tsx server.ts`, `build` = `vite build`, `preview`, `clean`, `lint` = `tsc --noEmit`, `android:sync`. Dependencies: react 19, vite 8, @google/genai ^3.9.0, express 4.21.2, @capacitor/* 7, tailwind 4.3.3, adhan, lucide-react, motion, dotenv. Dev: typescript ^7.0.2, tsx, esbuild, @types/*.
  - Catatan: `@capacitor/cli` ditaruh di `dependencies` (bukan devDependencies) — tidak fatal, tapi membuat install di AI Studio lebih berat dari perlu.
  - Versi sangat baru (Vite 8, TypeScript 7, React 19). Di AI Studio runtime mengikuti package.json, umumnya aman; risiko utamanya kompatibilitas plugin, bukan keamanan.
- **`vite.config.ts`** — plugin React + Tailwind + plugin salin `src/assets` ke `dist/src/assets` (folder `src/assets` saat ini tidak ada, jadi plugin tidak melakukan apa-apa; jangan dihapus sembarangan karena komentarnya menyebut output generate_image). Alias `@` ke root. Blok `server.hmr`/`watch` khas AI Studio — **jangan diubah**.
- **`tsconfig.json`** — standar Vite/AI Studio, `jsx: react-jsx`, paths `@/*`, exclude `dist` saja (file `android/` dan `server.ts` ikut ter-typecheck; `npm run lint` bisa tersandung file di luar src — belum diverifikasi karena build lokal tidak dijalankan).
- **`capacitor.config.json`** — `appId: id.nyantri.app`, `appName: Nyantri`, `webDir: dist`, `androidScheme: https`. Benar; jangan diubah.
- **`android/`** — proyek Capacitor standar: `applicationId id.nyantri.app`, versionCode 1, versionName 1.0, minSdk 23, compile/target SDK 35, izin hanya INTERNET, label "Nyantri". Di dalamnya ikut ter-commit salinan `app/src/main/assets/public/` (±53 MB, termasuk bundle JS/CSS hasil build lama `index-CRnvM_KG.js`) padahal `android/.gitignore` sudah mengabaikan folder itu — artinya file-file itu ter-force-add suatu saat. Workflow menjalankan `cap sync` sebelum build, jadi salinan ini tidak dibutuhkan di repo.
- **`.github/workflows/main.yml`** — "Build & Release Android APK". Trigger: push ke **semua branch** (`"**"`), tag `v*`, dan manual. Langkah: checkout → Node 22 → Java 21 → Gradle → `npm install` → `npm run build` (env `VITE_API_BASE_URL` dari repo variable) → `npx cap sync android` → `assembleDebug` → upload artifact + publish ke GitHub Releases (`make_latest: true`). Izin `contents: write`. Konsekuensi: **setiap push dari AI Studio ke branch mana pun akan memicu build APK dan mengganti release "latest"** — penting untuk strategi sinkronisasi.
- **`.env.example`** — mendokumentasikan 3 variabel: `GEMINI_API_KEY` (diisi AI Studio lewat Secrets), `APP_URL` (diisi AI Studio), `VITE_API_BASE_URL` (kosong; untuk APK). Tidak ada nilai secret asli di file ini.
- **`.gitignore` root** — `node_modules/`, `build/`, `dist/`, `coverage/`, `.DS_Store`, `*.log`, `.env*` kecuali `.env.example`. Cukup untuk web, tapi tidak mencakup `android/app/src/main/assets/public/` di level root (yang mengabaikannya adalah `android/.gitignore`, dan itu pun kalah oleh file yang sudah ter-track).
- **README/dokumen:** tidak ada README sama sekali. Untuk AI Studio ini bukan penghalang teknis, tapi AI di sana tidak punya konteks proyek selain metadata.json dan kode — karena itu prompt siap tempel di bagian 7 penting.

### 2.5 Aset

- `public/assets/nu/` — data besar: 114 file JSON Qur'an per surah, data doa/tahlil/ensiklopedia (file terbesar `encyclopedias.json` 2,5 MB), font Arab (LPMQ, Amiri, Noto Naskh, dll), audio adzan/bedug/kentongan (terbesar 3,8 MB). Total `public/` 52 MB.
- `public/assets/images/` — logo dan hero masih bernama `ic_ukhuwwah_logo.jpg`, `img_ukhuwwah_hero.jpg`, `img_pesantren_banner.jpg`; `public/manifest.json` memakai logo itu sebagai ikon PWA.
- Seluruh aset ini **terduplikasi** di `android/app/src/main/assets/public/` hasil cap sync yang ter-commit.

### 2.6 Keamanan secret

- Pemindaian pola secret umum (kunci API Google `AIza…`, `sk-…`, token GitHub `ghp_…`, private key) di seluruh repo: **tidak ditemukan**.
- `GEMINI_API_KEY` hanya dirujuk sebagai nama variabel di `server.ts` dan `.env.example`. Aman.
- `.env` asli tidak ter-commit (dan di-ignore).

---

## 3. Tabel kompatibilitas Google AI Studio

| Aspek | Status | Bukti |
|---|---|---|
| `metadata.json` format AI Studio | **SIAP** | Ada di root: name "Nyantri", description, `requestFramePermissions: []`, `majorCapabilities: [MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API]` |
| Entry `index.html` + `src/main.tsx` | **SIAP** | `index.html` memuat `/src/main.tsx`; `main.tsx` render `<App/>` |
| Vite + React + Tailwind | **SIAP** | `vite.config.ts` pola AI Studio (termasuk blok DISABLE_HMR); package.json react 19 / vite 8 / tailwind 4 |
| Backend Express `server.ts` | **SIAP** (di AI Studio) | Pola standar applet AI Studio: dev Vite middleware, prod serve dist, port dari env |
| `@google/genai` sisi server | **SIAP** | `server.ts:5,46-53`; key dari `process.env.GEMINI_API_KEY`, tidak ada di frontend |
| `GEMINI_API_KEY` via Secrets | **SIAP** | `.env.example` mendokumentasikan; server menolak jalan AI bila key kosong/placeholder (`server.ts:91-97`) |
| Nama model Gemini di kode | **PERLU CEK** | `gemini-4-hydrogen` & `gemini-3.5-flash-lite` (`server.ts:204,207`) — verifikasi model tersedia untuk key/akun; ganti ke model yang pasti ada bila error |
| Ukuran/jumlah file untuk impor | **PERLU UBAH** | 455 file / ±106 MB; `public/` 52 MB + duplikat android 53 MB. Aset besar memperlambat impor dan preview; duplikat android sebaiknya tidak ikut |
| Folder `android/` + Capacitor | **TIDAK BISA** (di AI Studio) | AI Studio tidak membangun APK/Gradle. Folder ini hanya penumpang saat impor; berisiko hilang/tertindih saat ekspor balik |
| `.github/workflows/main.yml` | **TIDAK BISA** (di AI Studio) | Workflow hanya jalan di GitHub. Push dari AI Studio ke branch mana pun memicunya (trigger `"**"`) |
| `bun.lock` tanpa `package-lock.json` | **PERLU UBAH** | AI Studio & workflow memakai npm; tanpa lockfile npm, versi terpasang bisa bergeser antar-build |
| `VITE_API_BASE_URL` kosong | **SIAP untuk web / TIDAK untuk APK** | Kosong = frontend memanggil `/api/ai/stream` satu origin (benar di AI Studio). Di APK, origin adalah localhost perangkat, jadi AI di APK belum jalan sampai backend dideploy dan variabel ini diisi saat build |
| README/konteks proyek | **PERLU UBAH** | Tidak ada README; tambahkan agar AI Studio (dan manusia) paham batasan proyek |
| Izin frame (kamera/mikrofon/lokasi) | **SIAP** | Tidak dipakai di kode; `requestFramePermissions: []` sudah benar |

Kesimpulan tabel: **bagian web (frontend + server.ts + metadata) siap diedit di AI Studio. Bagian Android/workflow tidak bisa diedit di sana dan harus dilindungi dari ekspor balik.**

---

## 4. Temuan masalah (selain tabel di atas)

1. **Nama campur UKHUWWAH/Nyantri masih banyak di kode internal.** Tampilan pengguna sudah Nyantri (judul, tab, label Android), tapi nama file/simbol masih UKHUWWAH: `src/context/UkhuwwahContext.tsx` (34 kemunculan), `src/types/ukhuwwah.ts`, `src/theme/ukhuwwahTheme.ts`, `src/screens/UkhuwwahAiScreen.tsx`, `src/components/UkhuwwahBrandLogo.tsx`, dan `useUkhuwwah`/`askUkhuwwahAi` di hampir semua layar (contoh `src/App.tsx:16,37-38,54,82`). Juga aset `ic_ukhuwwah_logo.jpg` / `img_ukhuwwah_hero.jpg`. Ini tidak menghalangi AI Studio, tapi AI di sana bisa bingung dan ikut memakai nama lama. Rename menyeluruh berisiko menyentuh banyak file — lakukan sebagai tugas terpisah dengan pengujian, bukan sambil lalu.
2. **Duplikat aset 53 MB di `android/app/src/main/assets/public/`** ter-commit padahal di-ignore dan selalu dibuat ulang oleh `cap sync` di workflow. Membuat repo 2× lebih berat, impor AI Studio berat, dan bundle lama di dalamnya bisa menyesatkan (isinya build lama, bukan kode sekarang).
3. **Workflow jalan di semua branch dan selalu mengganti release latest.** Push eksperimen dari AI Studio ke branch apa pun akan membangun APK dan menimpa `nyantri-debug.apk` di release terbaru. Untuk kerja aman, batasi trigger ke `main` + manual (perubahan ini butuh persetujuan ulil; audit ini tidak mengubah apa pun).
4. **Backend tanpa auth/rate-limit.** Endpoint AI publik = kuota Gemini pemilik key bisa dipakai siapa saja yang tahu URL. Aman selama hanya di dalam AI Studio; wajib diperbaiki sebelum backend dideploy untuk APK.
5. **Tidak ada lockfile npm.** `npm install` di workflow/AI Studio menyelesaikan versi dari rentang `^` setiap kali; build bisa berubah tanpa perubahan kode. (Kemarin sudah ada insiden konflik peer esbuild yang diperbaiki manual.)
6. **`@capacitor/cli` di dependencies** dan paket Capacitor ikut ter-install di lingkungan web AI Studio — boros waktu/kuota, tidak dipakai di sana.
7. **Versi package.json `0.0.0`** dan versionName Android `1.0` statis — tidak ada penanda versi rilis yang naik.
8. **`allowBackup="true"`** di AndroidManifest — data aplikasi ikut backup; untuk data lokal biasa tidak kritis, tapi layak ditinjau.
9. **Tidak ada tes otomatis** (tidak ada folder test untuk web; hanya test contoh bawaan Capacitor di androidTest). Setiap edit di AI Studio harus diverifikasi manual di preview + build APK.
10. **File sampah lain:** relatif bersih. `public/assets/aistudio/*.jpg` (148 KB) mungkin sisa generate; bundle lama di android assets (poin 2) adalah sampah terbesar.

---

## 5. Daftar perbaikan berurutan (agar bisa diedit di AI Studio tanpa merusak APK)

Semua ini **usulan** — audit tidak menjalankan satu pun. Urutan dari yang paling melindungi:

**P0 — sebelum/saat mulai edit di AI Studio**
1. Buat branch pengaman di GitHub, misalnya `sebelum-aistudio-2026-12-15`, dari `main` sekarang (`491f969`). Ini jaring pengaman bila ekspor AI Studio menimpa sesuatu.
2. Impor ke AI Studio dari repo/branch itu, atau tautkan repo tetapi **jangan aktifkan push otomatis ke `main`**; arahkan hasil edit AI Studio ke branch terpisah (mis. `aistudio-edit`) lalu merge manual setelah diperiksa.
3. Di AI Studio, tempel prompt konteks di bagian 7 sebagai pesan pertama sebelum minta perubahan apa pun.

**P1 — rapikan repo (sekali kerja, manfaat besar)**
4. Keluarkan `android/app/src/main/assets/public/` dari git (file tetap ada lokal, hanya berhenti di-track; workflow membuatnya lagi via `cap sync`). Ini memangkas ±53 MB dan 190+ file dari repo. *(Penghapusan dari tracking — perlu persetujuan eksplisit ulil.)*
5. Tambahkan `package-lock.json` (hasil `npm install` sekali) agar build npm di AI Studio dan GitHub konsisten.
6. Batasi trigger workflow ke branch `main` (+ tag + manual) agar push eksperimen tidak menimpa release APK latest.
7. Tambahkan `README.md` singkat: apa itu Nyantri, cara jalan web, cara build APK, variabel env, dan peringatan jangan hapus `android/` + workflow.
8. Verifikasi nama model Gemini di `server.ts:204,207` terhadap model yang tersedia untuk key; sesuaikan bila perlu.
9. Sebelum backend dideploy publik untuk APK: tambah rate limit + pembatasan asal/kuota di `/api/ai/stream`, baru isi `VITE_API_BASE_URL`.

**P2 — kebersihan jangka panjang**
10. Rename internal UKHUWWAH → Nyantri secara bertahap per file dengan `npm run lint` + preview tiap langkah (jangan sekaligus dengan fitur baru).
11. Pindahkan `@capacitor/cli` ke devDependencies; naikkan versi package.json mengikuti rilis.
12. Tinjau `allowBackup`, kompres audio adzan terbesar bila ukuran APK jadi masalah, hapus aset aistudio yang tidak dipakai.

---

## 6. Langkah impor ke AI Studio yang aman

1. **Siapkan jaring pengaman di GitHub dulu** (P0.1): branch `sebelum-aistudio-2026-12-15`. Catat commit `491f969` sebagai titik pulih.
2. Buka Google AI Studio → **Build** → tombol **+** di kotak prompt → **Import from GitHub** → pilih `huda40616-gif/One1` (branch pengaman atau `main`). Alternatif: Settings → GitHub → tautkan repo yang sudah ada untuk sinkronisasi dua arah.
3. Setelah impor, **cek dulu sebelum minta edit**: apakah `src/`, `server.ts`, `metadata.json`, `public/` utuh; apakah preview jalan; apakah panel Secrets berisi `GEMINI_API_KEY` (AI Studio menyiapkannya otomatis untuk applet Gemini). Jangan tempel key apa pun ke chat/kode.
4. Tempel prompt konteks bagian 7 sebagai pesan pertama.
5. Minta perubahan **kecil satu per satu**, cek preview tiap langkah. Ingat aset `public/` besar (52 MB) — preview bisa lambat memuat data/audio; itu normal, bukan error kode.
6. **Saat menyimpan balik ke GitHub (push/export):**
   - Arahkan ke **branch terpisah** (`aistudio-edit`), bukan langsung `main`.
   - Periksa diff di GitHub sebelum merge: pastikan `android/`, `capacitor.config.json`, dan `.github/workflows/main.yml` **tidak terhapus/berubah** oleh normalisasi AI Studio. Bila hilang, pulihkan dari branch pengaman — jangan merge.
   - Ingat setiap push ke branch mana pun saat ini memicu build APK + mengganti release latest (sampai trigger workflow dibatasi, P1.6). Jadi push dari AI Studio = APK baru terbit; pastikan memang itu yang diinginkan.
   - Setelah merge ke `main`, tunggu workflow hijau dan unduh APK dari Releases untuk uji install di Tab A9+ sebelum menyatakan selesai.
7. Bila impor langsung terasa berat/gagal karena ukuran: lakukan P1.4 dulu (keluarkan duplikat aset android dari git), baru impor ulang. Jangan menghapus `public/` — data Qur'an/doa/audio di sana dipakai aplikasi.

Peringatan inti: **AI Studio mengedit web; GitHub Actions membangun APK. Keduanya bertemu di repo yang sama.** Yang menjaga APK tetap bisa dibangun adalah folder `android/`, `capacitor.config.json`, dan workflow tetap utuh di `main` — perlakukan ketiganya sebagai zona jangan-sentuh saat bekerja di AI Studio.

---

## 7. Prompt siap tempel untuk Google AI Studio

Tempel sebagai pesan pertama setelah impor:

```text
Kamu mengedit proyek "Nyantri" — platform digital pesantren & komunitas Islam
(mulai Kabupaten Jember, Indonesia). Ini aplikasi web React 19 + TypeScript +
Vite + Tailwind 4 dengan backend Express di server.ts yang memanggil Gemini
lewat @google/genai. Aplikasi yang sama juga dibungkus jadi APK Android
dengan Capacitor lewat GitHub Actions, jadi ada bagian repo yang bukan
urusan web.

ATURAN WAJIB, JANGAN DILANGGAR:
1. JANGAN menghapus, memindah, atau mengubah folder android/,
   capacitor.config.json, dan .github/workflows/main.yml. Itu untuk build
   APK di GitHub. appId harus tetap id.nyantri.app dan appName tetap Nyantri.
2. GEMINI_API_KEY hanya boleh dibaca di server.ts dari
   process.env.GEMINI_API_KEY. Jangan pernah menaruh API key di kode
   frontend (src/), index.html, atau file apa pun yang terkirim ke browser.
   Jangan minta saya menempel key di chat.
3. Frontend memanggil backend lewat fetch ke `${VITE_API_BASE_URL}/api/ai/stream`.
   VITE_API_BASE_URL boleh kosong untuk web (satu origin). Jangan hardcode
   URL backend ke dalam kode.
4. Jangan ubah blok server.hmr/watch di vite.config.ts (pengaturan khusus
   AI Studio) dan jangan hapus plugin copy-unbundled-src-assets.
5. metadata.json harus tetap ada dengan name, description,
   requestFramePermissions, dan majorCapabilities server-side Gemini.
6. Semua harus gratis: jangan tambahkan layanan berbayar, jangan aktifkan
   billing, jangan tambah dependency berbayar. Utamakan yang sudah ada di
   package.json; kalau mau tambah dependency, jelaskan dulu dan tunggu
   persetujuan saya.
7. Nama tampilan ke pengguna adalah "Nyantri" / "Nyantri AI". Di kode masih
   ada nama lama UKHUWWAH (mis. UkhuwwahContext, ukhuwwahTheme) — itu warisan,
   jangan buat nama UKHUWWAH baru, tapi juga jangan rename massal tanpa saya
   minta khusus.
8. Konten agama: jangan mengarang ayat Al-Qur'an, hadis, nomor hadis, atau
   fatwa. Pertahankan aturan di SYSTEM_INSTRUCTION server.ts (mode referensi
   terverifikasi vs pengetahuan umum + bagian Referensi). Data Qur'an/doa di
   public/assets/nu/ adalah data terverifikasi — jangan diubah isinya.
9. Jangan menghapus file apa pun tanpa persetujuan saya. Perubahan kecil
   satu per satu, jelaskan file mana yang diubah dan kenapa, dalam bahasa
   Indonesia sederhana.
10. Ingat batasnya: yang kamu edit di sini adalah web. APK dibangun terpisah
    di GitHub Actions dari folder android/ + hasil build web. Fitur AI di
    APK baru jalan setelah backend dideploy dan VITE_API_BASE_URL diisi —
    jangan klaim fitur AI APK sudah jalan hanya karena preview web jalan.

Struktur penting: src/main.tsx entry, src/App.tsx routing manual per tab,
src/context/UkhuwwahContext.tsx state global, src/screens/ layar-layar,
src/data + src/domain data & logika ibadah, public/assets aset statis besar
(data Qur'an/doa/font/audio — jangan diduplikasi ke src).

Mulai dengan membaca struktur proyek dan konfirmasi kamu paham aturan di atas,
lalu tunggu instruksi saya berikutnya.
```

---

## 8. Catatan verifikasi

- Diperiksa langsung dari clone segar branch `main` @ `491f969`: struktur, seluruh file konfigurasi, `server.ts`, entry frontend, grep nama UKHUWWAH, grep pemakaian env/API, pemindaian pola secret, ukuran folder/file terbesar, manifest & gradle Android, workflow.
- **Tidak** dijalankan: `npm install`, build web lokal, `tsc`, build APK, impor sungguhan ke AI Studio. Jadi "siap diimpor" berarti struktur dan konfigurasinya memenuhi pola AI Studio berdasarkan bukti file + dokumentasi publik fitur Import from GitHub; hasil impor nyata tetap harus dicek pada langkah 6.3.
- Ketersediaan model `gemini-4-hydrogen` / `gemini-3.5-flash-lite` untuk key ulil belum terverifikasi.
- Status APK tidak berubah oleh audit ini: build terakhir kemarin berhasil, APK ada di Releases; install/terbuka di Tab A9+ dan fitur AI di APK tetap belum terverifikasi.
