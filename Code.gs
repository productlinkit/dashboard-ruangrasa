// ============================================================
// GOOGLE APPS SCRIPT — Code.gs  (READ + WRITE, multi-sheet)
//
//  doGet  → dipakai DASHBOARD Nuxt untuk membaca data  (butuh ?secret=)
//  doPost → dipakai WEBSITE CHAT untuk menulis lead     (butuh body.secret)
//
//  Satu deployment melayani keduanya. Kalau kamu update kode ini,
//  buka  Deploy → Manage deployments → (pencil) → New version
//  supaya URL /exec TIDAK berubah (website chat tetap jalan).
// ============================================================

const SECRET = 'rr-pasangan-2026-K8mPq3xZvW9nRtY';
const ALLOWED_SHEETS = ['Sheet1', 'siap-nikah', 'teman'];
const TZ = 'Asia/Jakarta';

// ── READ: dipanggil oleh dashboard ─────────────────────────
function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    if (p.secret !== SECRET) return jsonResponse({ ok: false, error: 'unauthorized' });

    const action = p.action || 'getLeads';

    if (action === 'getSheets') {
      return jsonResponse({ ok: true, sheets: ALLOWED_SHEETS });
    }

    if (action === 'getAll') {
      const data = {};
      ALLOWED_SHEETS.forEach(function (name) { data[name] = readSheet(name); });
      return jsonResponse({ ok: true, sheets: ALLOWED_SHEETS, data: data });
    }

    if (action === 'getLeads') {
      const sheetName = p.sheet || ALLOWED_SHEETS[0];
      if (ALLOWED_SHEETS.indexOf(sheetName) === -1) {
        return jsonResponse({ ok: false, error: 'invalid sheet' });
      }
      return jsonResponse({ ok: true, sheet: sheetName, leads: readSheet(sheetName) });
    }

    return jsonResponse({ ok: false, error: 'unknown action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

// Baca satu sheet → array of lead objects (terbaru tidak diurutkan di sini,
// biar dashboard yang atur). Kolom: A timestamp, B nama, C wa, D summary,
// E source, F userAgent.
function readSheet(sheetName) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet) return [];

  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];

  return values
    .slice(1) // buang header
    .map(function (row) {
      const ts = row[0] ? new Date(row[0]) : null;
      return {
        timestamp: ts ? Utilities.formatDate(ts, TZ, "yyyy-MM-dd'T'HH:mm:ss") : '',
        dateKey: ts ? Utilities.formatDate(ts, TZ, 'yyyy-MM-dd') : '',
        nama: row[1] || '',
        whatsapp: String(row[2] || ''),
        summary: row[3] || '',
        source: row[4] || '',
        userAgent: row[5] || ''
      };
    })
    .filter(function (l) {
      // buang baris kosong
      return l.nama !== '' || l.whatsapp !== '' || l.summary !== '';
    });
}

// ── WRITE: dipanggil oleh website chat (tetap seperti semula) ──
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);

    if (body.secret !== SECRET) {
      return jsonResponse({ ok: false, error: 'unauthorized' });
    }

    const sheetName = body.sheetName || 'Sheet1';
    if (ALLOWED_SHEETS.indexOf(sheetName) === -1) {
      return jsonResponse({ ok: false, error: 'invalid sheet' });
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
    if (!sheet) {
      return jsonResponse({ ok: false, error: 'sheet not found' });
    }

    sheet.appendRow([
      new Date(),
      body.fullName || '',
      body.whatsapp || '',
      body.summary || '',
      body.source || 'pasangan.ruangrasa',
      body.userAgent || ''
    ]);

    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
