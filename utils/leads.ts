import type { Lead, Stats, ChartPoint, SourceCount, ConversationTurn } from '~/types/lead'

/** yyyy-MM-dd untuk tanggal lokal (browser user ~ Asia/Jakarta) */
export function localDateKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Format timestamp "yyyy-MM-ddTHH:mm:ss" → "03 Jun 2026, 11:22" */
export function formatTimestamp(ts: string): string {
  if (!ts) return '—'
  const d = new Date(ts)
  if (isNaN(d.getTime())) return ts
  const bln = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${String(d.getDate()).padStart(2, '0')} ${bln[d.getMonth()]} ${d.getFullYear()}, ${hh}:${mm}`
}

/** Normalisasi nomor WA → format wa.me (62...) */
export function waLink(raw: string): string {
  let n = (raw || '').replace(/\D/g, '')
  if (!n) return ''
  if (n.startsWith('0')) n = '62' + n.slice(1)
  else if (n.startsWith('8')) n = '62' + n
  return `https://wa.me/${n}`
}

/** Pecah Summary jadi turn [USER]/[AI] untuk ditampilkan sebagai chat */
export function parseConversation(summary: string): ConversationTurn[] {
  if (!summary) return []
  const parts = summary.split(/(\[USER\]|\[AI\])/g)
  const turns: ConversationTurn[] = []
  let role: 'user' | 'ai' | null = null
  for (const part of parts) {
    if (part === '[USER]') role = 'user'
    else if (part === '[AI]') role = 'ai'
    else {
      const text = part.trim()
      if (text && role) turns.push({ role, text })
    }
  }
  // fallback: kalau tak ada marker sama sekali, tampilkan apa adanya
  if (!turns.length && summary.trim()) turns.push({ role: 'ai', text: summary.trim() })
  return turns
}

/** Cuplikan singkat untuk kolom tabel (pakai pesan user pertama bila ada) */
export function summarySnippet(summary: string, max = 90): string {
  const turns = parseConversation(summary)
  const firstUser = turns.find((t) => t.role === 'user')
  const base = (firstUser?.text || turns[0]?.text || summary || '').replace(/\s+/g, ' ').trim()
  return base.length > max ? base.slice(0, max).trimEnd() + '…' : base
}

/** Filter berdasarkan teks pencarian (nama/wa/summary) + source */
export function filterLeads(leads: Lead[], search: string, source: string): Lead[] {
  const q = search.trim().toLowerCase()
  const src = source.trim().toLowerCase()
  return leads.filter((l) => {
    if (src && !(l.source || '').toLowerCase().includes(src)) return false
    if (!q) return true
    return (
      l.nama.toLowerCase().includes(q) ||
      l.whatsapp.toLowerCase().includes(q) ||
      l.summary.toLowerCase().includes(q)
    )
  })
}

/** Hitung KPI + chart 30 hari + top sources dari daftar lead penuh */
export function computeStats(leads: Lead[]): Stats {
  const today = new Date()
  const todayKey = localDateKey(today)
  const weekAgo = new Date(today.getTime() - 6 * 86400000) // 7 hari termasuk hari ini
  const monthAgo = new Date(today.getTime() - 29 * 86400000)
  const weekKey = localDateKey(weekAgo)
  const monthKey = localDateKey(monthAgo)

  let todayCount = 0
  let weekCount = 0
  let monthCount = 0
  const sourceMap = new Map<string, number>()

  for (const l of leads) {
    const k = l.dateKey
    if (k === todayKey) todayCount++
    if (k && k >= weekKey) weekCount++
    if (k && k >= monthKey) monthCount++
    const s = l.source || 'Direct'
    sourceMap.set(s, (sourceMap.get(s) || 0) + 1)
  }

  const topSources: SourceCount[] = [...sourceMap.entries()]
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)

  // chart 30 hari (termasuk hari ini)
  const buckets = new Map<string, number>()
  for (let i = 29; i >= 0; i--) {
    buckets.set(localDateKey(new Date(today.getTime() - i * 86400000)), 0)
  }
  for (const l of leads) {
    if (buckets.has(l.dateKey)) buckets.set(l.dateKey, (buckets.get(l.dateKey) || 0) + 1)
  }
  const chart: ChartPoint[] = [...buckets.entries()].map(([date, count]) => ({ date, count }))

  return {
    total: leads.length,
    today: todayCount,
    thisWeek: weekCount,
    thisMonth: monthCount,
    topSources,
    chart
  }
}

/** Urutkan terbaru dulu (berdasarkan timestamp) */
export function sortNewest(leads: Lead[]): Lead[] {
  return [...leads].sort((a, b) => (a.timestamp < b.timestamp ? 1 : a.timestamp > b.timestamp ? -1 : 0))
}
