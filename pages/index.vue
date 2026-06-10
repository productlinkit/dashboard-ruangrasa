<script setup lang="ts">
import type { Lead } from '~/types/lead'
import { SHEET_TABS, useLeads } from '~/composables/useLeads'
import { computeStats, filterLeads, sortNewest } from '~/utils/leads'

const config = useRuntimeConfig()
const PER_PAGE = 20

const sheet = ref('all')
const { leads, pending, error, refresh } = useLeads(sheet)

// ── filter & search ────────────────────────────────
const searchInput = ref('')
const search = ref('')
const source = ref('')
const page = ref(1)
let debounce: ReturnType<typeof setTimeout> | undefined

watch(searchInput, (v) => {
  clearTimeout(debounce)
  debounce = setTimeout(() => {
    search.value = v
    page.value = 1
  }, 350)
})
watch([source, sheet], () => (page.value = 1))

// ── derived data ───────────────────────────────────
const stats = computed(() => computeStats(leads.value))

const sources = computed(() => {
  const set = new Set<string>()
  for (const l of leads.value) if (l.source) set.add(l.source)
  return [...set].sort()
})

const filtered = computed(() => sortNewest(filterLeads(leads.value, search.value, source.value)))
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)))
const paginated = computed(() =>
  filtered.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE)
)

watch(totalPages, (tp) => {
  if (page.value > tp) page.value = tp
})

// ── detail modal ───────────────────────────────────
const selected = ref<Lead | null>(null)

// ── auto refresh ───────────────────────────────────
const lastUpdated = ref<string>('')
function stamp() {
  lastUpdated.value = new Date().toLocaleTimeString('id-ID')
}
async function reload() {
  await refresh()
  stamp()
}
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  stamp()
  const ms = Number(config.public.refreshInterval) || 0
  if (ms > 0) timer = setInterval(reload, ms)
})
onBeforeUnmount(() => clearInterval(timer))
watch(leads, stamp)
</script>

<template>
  <main class="dashboard">
    <!-- Header -->
    <header class="dashboard__header">
      <div class="header__left">
        <div class="header__brand">
          <span class="header__dot" :class="{ 'header__dot--loading': pending }" />
          <h1>RuangRasa · Leads</h1>
        </div>
        <p class="header__sub">Data real-time dari Google Spreadsheet</p>
      </div>
      <div class="header__right">
        <span v-if="lastUpdated" class="header__updated">diperbarui {{ lastUpdated }}</span>
        <button class="btn-refresh" type="button" :disabled="pending" @click="reload">
          {{ pending ? 'Memuat…' : '↻ Refresh' }}
        </button>
      </div>
    </header>

    <!-- Sheet tabs -->
    <SheetTabs v-model="sheet" :tabs="SHEET_TABS" />

    <!-- Error -->
    <div v-if="error" class="banner banner--error">
      Gagal memuat data — <code>{{ error.data?.message || error.message || error.statusMessage }}</code>
      <button class="btn-refresh" type="button" @click="reload">Coba lagi</button>
    </div>

    <!-- KPI -->
    <section class="stats-grid">
      <StatCard label="Total Leads" :value="stats.total" icon="👥" accent="blue" />
      <StatCard label="Hari Ini" :value="stats.today" icon="📅" accent="green" />
      <StatCard label="7 Hari" :value="stats.thisWeek" icon="📈" accent="amber" />
      <StatCard label="30 Hari" :value="stats.thisMonth" icon="🗓️" accent="rose" />
    </section>

    <!-- Charts -->
    <section class="charts-row">
      <div class="chart-card">
        <h2 class="card__title">Submissions — 30 Hari Terakhir</h2>
        <BarChart :data="stats.chart" />
      </div>
      <div class="chart-card">
        <h2 class="card__title">Top Sources</h2>
        <SourceList :sources="stats.topSources" :total="stats.total || 1" />
      </div>
    </section>

    <!-- Table -->
    <section class="table-section">
      <div class="table-section__header">
        <h2 class="card__title">Semua Leads</h2>
        <div class="table-section__filters">
          <input
            v-model="searchInput"
            class="filter-input"
            type="text"
            placeholder="Cari nama / WA / isi chat…"
          />
          <select v-model="source" class="filter-input filter-input--select">
            <option value="">Semua source</option>
            <option v-for="s in sources" :key="s" :value="s">{{ s }}</option>
          </select>
        </div>
      </div>

      <div v-if="pending && !leads.length" class="empty-table">
        <span class="spinner" /> Mengambil data dari Spreadsheet…
      </div>
      <LeadsTable v-else :leads="paginated" :show-sheet="sheet === 'all'" @open="selected = $event" />

      <div class="pagination">
        <button type="button" :disabled="page <= 1" @click="page--">← Prev</button>
        <span>
          Halaman {{ page }} / {{ totalPages }}
          <span class="muted">({{ filtered.length }} hasil)</span>
        </span>
        <button type="button" :disabled="page >= totalPages" @click="page++">Next →</button>
      </div>
    </section>

    <LeadDetailModal :lead="selected" @close="selected = null" />
  </main>
</template>
