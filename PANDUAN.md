# 📊 Panduan: Google Spreadsheet → Dashboard Next.js

> Data leads real-time dari Google Spreadsheet ditampilkan sebagai dashboard website yang berjalan di local.

---

## Gambaran Arsitektur

```
Google Spreadsheet
       │
       ▼
Google Apps Script  ──►  JSON API (URL publik)
                                │
                                ▼
                     Next.js (localhost:3000)
                     ├── KPI Cards
                     ├── Bar Chart (30 hari)
                     ├── Top Sources
                     └── Leads Table + Search/Filter
```

---

## BAGIAN 1 — Google Apps Script

### Step 1 · Buka Spreadsheet kamu

1. Buka Google Spreadsheet yang berisi data leads
2. Pastikan nama sheet sesuai (default biasanya **"Form Responses 1"**)
3. Klik menu **Extensions → Apps Script**

### Step 2 · Paste kode Apps Script

1. Di Apps Script editor, hapus semua kode yang ada
2. Paste isi file `Code.gs` yang sudah disertakan
3. Di baris paling atas, sesuaikan nama sheet:

```javascript
const SHEET_NAME = "Form Responses 1"; // ganti sesuai nama sheet kamu
```

4. Klik **Save** (ikon disket atau Ctrl+S)

### Step 3 · Deploy sebagai Web App

1. Klik tombol **Deploy → New deployment**
2. Klik ikon ⚙️ (gear) di sebelah "Select type" → pilih **Web app**
3. Isi konfigurasi:
   - **Description**: `Lead Dashboard API`
   - **Execute as**: `Me (your@email.com)`
   - **Who has access**: `Anyone` ← **penting!** agar Next.js bisa akses
4. Klik **Deploy**
5. Klik **Authorize access** → ikuti langkah izin Google
6. Copy **Web app URL** — bentuknya seperti:
   ```
   https://script.google.com/macros/s/AKfycbXXXXXXXXXX/exec
   ```
   **Simpan URL ini, akan dipakai di Next.js.**

### Step 4 · Test API

Buka browser, akses URL ini (ganti dengan URL milikmu):

```
https://script.google.com/macros/s/XXXXXX/exec?action=getStats
```

Kalau berhasil, akan muncul JSON seperti:

```json
{
  "success": true,
  "totalLeads": 42,
  "today": 3,
  "thisWeek": 15,
  "thisMonth": 38,
  "topSources": [...]
}
```

> ⚠️ **Jika kamu update kode Apps Script**, kamu harus **deploy ulang** (New deployment) — bukan re-deploy yang lama.

---

## BAGIAN 2 — Project Next.js

### Step 5 · Buat project Next.js baru

Buka terminal, jalankan:

```bash
npx create-next-app@latest lead-dashboard
```

Jawab pertanyaan setup seperti ini:
```
✔ Would you like to use TypeScript?  → No
✔ Would you like to use ESLint?      → Yes
✔ Would you like to use Tailwind CSS? → No
✔ Would you like to use `src/` directory? → No
✔ Would you like to use App Router?  → Yes
✔ Would you like to customize the default import alias? → No
```

Masuk ke folder project:

```bash
cd lead-dashboard
```

### Step 6 · Copy file-file yang sudah disiapkan

Struktur folder project kamu:

```
lead-dashboard/
├── app/
│   ├── layout.js          ← copy dari panduan ini
│   ├── page.js            ← copy dari panduan ini
│   └── globals.css        ← copy dari panduan ini
├── components/
│   ├── StatsCard.js       ← copy dari panduan ini
│   ├── BarChart.js        ← copy dari panduan ini
│   ├── SourceList.js      ← copy dari panduan ini
│   └── LeadsTable.js      ← copy dari panduan ini
├── lib/
│   └── api.js             ← copy dari panduan ini
├── .env.local             ← buat manual (lihat step 7)
└── next.config.js
```

**Cara copy:** Ganti isi file default dengan file yang sudah disertakan dalam package ini.

### Step 7 · Set environment variable

Buat file `.env.local` di root project (sejajar dengan `package.json`):

```env
NEXT_PUBLIC_APPS_SCRIPT_URL=https://script.google.com/macros/s/XXXX_URL_KAMU_XXXX/exec
```

Ganti `XXXX_URL_KAMU_XXXX` dengan URL dari Step 3.

> ⚠️ File `.env.local` **jangan di-commit ke Git** — tambahkan ke `.gitignore`

### Step 8 · Jalankan

```bash
npm run dev
```

Buka browser: **http://localhost:3000**

Dashboard akan tampil dengan data real-time dari spreadsheetmu! 🎉

---

## BAGIAN 3 — Kustomisasi

### Ganti nama kolom spreadsheet

Di `Code.gs`, mapping kolom ada di fungsi `getLeads`:

```javascript
// Sesuaikan index (0=A, 1=B, 2=C, dst.)
timestamp : row[0],  // kolom A
nama      : row[1],  // kolom B
whatsapp  : row[2],  // kolom C
summary   : row[3],  // kolom D
source    : row[4],  // kolom E
userAgent : row[5],  // kolom F
```

### Tambah kolom baru

1. Tambah field di `getLeads()` di Apps Script
2. Tambah kolom di `LeadsTable.js` di Next.js

### Ubah jumlah baris per halaman

Di `app/page.js`, ubah nilai `limit`:

```javascript
const r = await getLeads({ page, search, source, limit: 50 }); // default 20
```

### Auto-refresh data

Tambahkan interval di `app/page.js`:

```javascript
useEffect(() => {
  const interval = setInterval(() => {
    fetchLeads();
  }, 30000); // refresh setiap 30 detik
  return () => clearInterval(interval);
}, [fetchLeads]);
```

---

## BAGIAN 4 — Troubleshooting

| Masalah | Solusi |
|---------|--------|
| `Failed to fetch` | Cek URL di `.env.local` sudah benar |
| `CORS error` | Pastikan Apps Script di-deploy dengan akses "Anyone" |
| Data tidak update | Kalau edit Apps Script, deploy ulang sebagai deployment baru |
| `Unknown action` | Pastikan parameter `action` dikirim dengan benar |
| Semua value `undefined` | Cek nama sheet di `SHEET_NAME` sudah sesuai |
| Angka WA tidak muncul | Pastikan kolom WA di spreadsheet format **Text**, bukan Number |

---

## Struktur File Summary

| File | Fungsi |
|------|--------|
| `Code.gs` | Apps Script — API endpoint spreadsheet |
| `lib/api.js` | Next.js — helper fetch ke Apps Script |
| `app/page.js` | Halaman utama dashboard |
| `app/globals.css` | Styling seluruh dashboard |
| `components/StatsCard.js` | Kartu KPI (total, hari ini, dll) |
| `components/BarChart.js` | Bar chart submissions 30 hari |
| `components/SourceList.js` | Daftar top traffic sources |
| `components/LeadsTable.js` | Tabel leads + link WA |
| `.env.local` | URL Apps Script (private, jangan di-share) |
