export interface Lead {
  /** ISO-ish "yyyy-MM-ddTHH:mm:ss" (Asia/Jakarta) untuk ditampilkan */
  timestamp: string
  /** "yyyy-MM-dd" (Asia/Jakarta) untuk bucketing chart & KPI */
  dateKey: string
  nama: string
  whatsapp: string
  summary: string
  source: string
  userAgent: string
  /** nama sheet asal (diisi server) */
  sheet?: string
}

export interface ChartPoint {
  date: string // yyyy-MM-dd
  count: number
}

export interface SourceCount {
  source: string
  count: number
}

export interface Stats {
  total: number
  today: number
  thisWeek: number
  thisMonth: number
  topSources: SourceCount[]
  chart: ChartPoint[]
}

export interface ConversationTurn {
  role: 'user' | 'ai'
  text: string
}
