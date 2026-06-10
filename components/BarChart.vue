<script setup lang="ts">
import type { ChartPoint } from '~/types/lead'

const props = defineProps<{ data: ChartPoint[] }>()

const max = computed(() => Math.max(1, ...props.data.map((d) => d.count)))

function fmt(date: string): string {
  const d = new Date(date + 'T00:00:00')
  const bln = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  return `${d.getDate()} ${bln[d.getMonth()]}`
}
</script>

<template>
  <div v-if="!data.length" class="empty-mini">Tidak ada data</div>
  <div v-else class="bar-chart">
    <div
      v-for="d in data"
      :key="d.date"
      class="bar-chart__bar"
      :class="{ 'bar-chart__bar--zero': d.count === 0 }"
      :style="{ height: `${(d.count / max) * 100}%` }"
      :title="`${fmt(d.date)} — ${d.count} lead`"
    />
  </div>
</template>
