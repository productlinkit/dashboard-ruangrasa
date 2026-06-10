import type { Lead } from '~/types/lead'

// Proxy server-side ke Google Apps Script.
// Secret disimpan di sini (runtimeConfig) dan TIDAK pernah sampai ke browser.
// Sekaligus menghindari masalah CORS karena fetch dilakukan server-to-server.

interface ScriptOk {
  ok: true
  sheet?: string
  leads?: Lead[]
  sheets?: string[]
  data?: Record<string, Lead[]>
}
interface ScriptErr {
  ok: false
  error: string
}
type ScriptResponse = ScriptOk | ScriptErr

// cache ringan agar tidak memukul Apps Script tiap interaksi (mis. ganti filter)
const cache = new Map<string, { at: number; leads: Lead[] }>()
const CACHE_MS = 15_000

export default defineEventHandler(async (event): Promise<{ ok: boolean; sheet: string; leads: Lead[]; error?: string }> => {
  const config = useRuntimeConfig()
  const { sheet = 'Sheet1', refresh } = getQuery(event) as { sheet?: string; refresh?: string }

  if (!config.sheetsWebhookUrl || !config.sheetsWebhookSecret) {
    throw createError({
      statusCode: 500,
      message: 'NUXT_SHEETS_WEBHOOK_URL / NUXT_SHEETS_WEBHOOK_SECRET belum diset di .env'
    })
  }

  const key = String(sheet)
  const cached = cache.get(key)
  if (cached && !refresh && Date.now() - cached.at < CACHE_MS) {
    return { ok: true, sheet: key, leads: cached.leads }
  }

  const url = new URL(config.sheetsWebhookUrl)
  url.searchParams.set('secret', config.sheetsWebhookSecret)
  url.searchParams.set('action', sheet === 'all' ? 'getAll' : 'getLeads')
  if (sheet !== 'all') url.searchParams.set('sheet', String(sheet))

  let raw: string
  try {
    // Apps Script kadang membalas dengan content-type non-JSON setelah redirect,
    // jadi ambil sebagai teks lalu parse manual.
    raw = await $fetch<string>(url.toString(), {
      method: 'GET',
      responseType: 'text',
      redirect: 'follow',
      retry: 1,
      timeout: 20_000
    })
  } catch (err: unknown) {
    throw createError({
      statusCode: 502,
      message: 'Gagal menghubungi Apps Script: ' + (err instanceof Error ? err.message : String(err))
    })
  }

  // Apps Script mengembalikan halaman HTML ("Salah") jika deployment belum
  // punya fungsi doGet, atau halaman login jika akses bukan "Anyone".
  if (raw.trimStart().startsWith('<')) {
    const needLogin = /accounts\.google\.com|sign in|masuk/i.test(raw)
    throw createError({
      statusCode: 502,
      message: needLogin
        ? 'Apps Script meminta login — set akses deployment ke "Anyone".'
        : 'Apps Script belum punya doGet di versi yang ter-deploy. Update Code.gs lalu Deploy → Manage deployments → New version.'
    })
  }

  let parsed: ScriptResponse
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw createError({ statusCode: 502, message: 'Respons Apps Script bukan JSON valid.' })
  }

  if (!parsed.ok) {
    throw createError({ statusCode: 502, message: 'Apps Script: ' + parsed.error })
  }

  // Gabungkan hasil tergantung mode
  let leads: Lead[] = []
  if (sheet === 'all' && parsed.data) {
    for (const [name, rows] of Object.entries(parsed.data)) {
      for (const r of rows) leads.push({ ...r, sheet: name })
    }
  } else {
    leads = (parsed.leads ?? []).map((r) => ({ ...r, sheet: String(sheet) }))
  }

  cache.set(key, { at: Date.now(), leads })
  return { ok: true, sheet: key, leads }
})
