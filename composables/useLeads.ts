import type { Ref } from 'vue'
import type { Lead } from '~/types/lead'

export interface SheetTab {
  key: string
  label: string
}

// Daftar sheet (samakan dengan ALLOWED_SHEETS di Code.gs)
export const SHEET_TABS: SheetTab[] = [
  { key: 'all', label: 'Semua' },
  { key: 'Sheet1', label: 'Pasangan' },
  { key: 'siap-nikah', label: 'Siap Nikah' },
  { key: 'teman', label: 'Teman' }
]

interface LeadsResponse {
  ok: boolean
  sheet: string
  leads: Lead[]
  error?: string
}

/** Fetch leads untuk sheet aktif; otomatis re-fetch saat `sheet` berubah. */
export function useLeads(sheet: Ref<string>) {
  const { data, pending, error, refresh } = useFetch<LeadsResponse>('/api/leads', {
    query: { sheet },
    default: () => ({ ok: true, sheet: sheet.value, leads: [] }),
    // hindari hydration mismatch karena data berubah-ubah
    server: false,
    lazy: true
  })

  const leads = computed<Lead[]>(() => data.value?.leads ?? [])
  return { leads, pending, error, refresh }
}
