# RuangRasa · Lead Dashboard (Nuxt 3)

Dashboard untuk menampilkan data leads dari Google Spreadsheet secara real-time.
Dibangun dengan **Nuxt 3**. Secret Apps Script disimpan di server (Nitro) dan
**tidak pernah** dikirim ke browser — fetch dilakukan server-to-server, jadi
aman dari kebocoran secret sekaligus bebas masalah CORS.

```
Google Spreadsheet
   │ (Sheet1 / siap-nikah / teman)
   ▼
Google Apps Script  ── doGet (baca, butuh secret) ──┐
                    └─ doPost (tulis, dari web chat) │
                                                     ▼
                       Nuxt server  /api/leads  (pegang secret)
                                                     │
                                                     ▼
                       Halaman dashboard (KPI · chart · tabel · detail chat)
```

---

## ⚠️ WAJIB DULU — deploy ulang Apps Script

Deployment Apps Script kamu saat ini **hanya punya `doPost`** (untuk menulis dari
website chat). Dashboard butuh `doGet` untuk **membaca**. File `Code.gs` di repo
ini sudah berisi **keduanya** (doGet + doPost) plus dukungan multi-sheet.

Selama langkah ini belum dilakukan, dashboard akan menampilkan banner:
> *"Apps Script belum punya doGet di versi yang ter-deploy…"*

### Langkah deploy (URL tidak berubah → website chat tetap jalan)

1. Buka Spreadsheet → **Extensions → Apps Script**.
2. Hapus semua kode lama, **paste isi `Code.gs`** dari repo ini, lalu **Save**.
3. Klik **Deploy → Manage deployments**.
4. Pada deployment yang sudah ada, klik **ikon pensil (Edit)**.
5. **Version** → pilih **New version**, lalu **Deploy**.
   - Pastikan **Who has access = Anyone**.
   - ⚠️ Jangan bikin *New deployment* — itu akan mengubah URL `/exec` dan
     mematikan integrasi website chat. Cukup **New version** dari deployment lama.
6. Refresh dashboard — data akan langsung muncul.

> Tes cepat (ganti `URL` dengan punyamu):
> `https://script.google.com/macros/s/XXXX/exec?secret=SECRET&action=getLeads&sheet=Sheet1`
> harus membalas JSON `{"ok":true,...}`.

---

## Menjalankan dashboard

```bash
npm install        # sudah dilakukan
npm run dev        # http://localhost:3000
```

### Environment (`.env`)

```env
NUXT_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/.../exec
NUXT_SHEETS_WEBHOOK_SECRET=rr-pasangan-2026-K8mPq3xZvW9nRtY
NUXT_PUBLIC_REFRESH_INTERVAL=60000   # auto-refresh (ms), 0 = mati
```

Nilai `.env` sudah diisi sesuai data yang kamu berikan. File `.env` di-ignore git.

---

## Fitur

- **Tab sheet**: Semua · Pasangan (`Sheet1`) · Siap Nikah (`siap-nikah`) · Teman (`teman`).
- **KPI**: Total, Hari Ini, 7 Hari, 30 Hari.
- **Bar chart** submissions 30 hari terakhir.
- **Top Sources** (mis. `pasangan.ruangrasa`, dll).
- **Tabel leads**: cari (nama / WA / isi chat), filter source, pagination 20/hal.
  - Nomor WA jadi link `wa.me`.
- **Detail modal**: klik baris → ringkasan chat dirender sebagai bubble
  percakapan `[USER]` / `[AI]`.
- **Auto-refresh** + tombol Refresh manual.

---

## Struktur

| Path | Fungsi |
|------|--------|
| `Code.gs` | Apps Script — `doGet` (baca, multi-sheet) + `doPost` (tulis) |
| `server/api/leads.get.ts` | Proxy server: pegang secret, panggil Apps Script |
| `composables/useLeads.ts` | Fetch leads + daftar tab sheet (`SHEET_TABS`) |
| `utils/leads.ts` | Hitung KPI/chart/top-source, parse chat, format WA & waktu |
| `types/lead.ts` | Tipe data |
| `pages/index.vue` | Halaman dashboard |
| `components/*.vue` | StatCard · BarChart · SourceList · SheetTabs · LeadsTable · LeadDetailModal |
| `assets/css/main.css` | Tema gelap |

### Tambah / ganti sheet

Samakan di **dua** tempat:
1. `Code.gs` → `const ALLOWED_SHEETS = [...]`
2. `composables/useLeads.ts` → `SHEET_TABS` (atur juga label tampilannya)

---

## Catatan

- Data leads bersifat **sensitif** (nama, WA, isi curhat). Dashboard ini untuk
  pemakaian lokal/privat — jangan deploy publik tanpa autentikasi.
- Kolom spreadsheet yang dibaca: A Timestamp · B Nama · C WhatsApp · D Summary ·
  E Source · F User Agent.
- Scaffold Next.js lama dipindah ke `.backup-nextjs/` (bisa dihapus jika tak perlu).
