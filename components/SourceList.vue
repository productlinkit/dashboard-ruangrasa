<script setup lang="ts">
import type { SourceCount } from '~/types/lead'

const props = defineProps<{ sources: SourceCount[]; total: number }>()

function pct(count: number): number {
  return props.total ? Math.round((count / props.total) * 100) : 0
}
</script>

<template>
  <div v-if="!sources.length" class="empty-mini">Tidak ada data</div>
  <div v-else class="source-list">
    <div v-for="s in sources" :key="s.source" class="source-item">
      <div class="source-item__meta">
        <span class="source-item__name" :title="s.source">{{ s.source || 'Direct' }}</span>
        <span class="source-item__count">{{ s.count }} ({{ pct(s.count) }}%)</span>
      </div>
      <div class="source-item__bar">
        <div class="source-item__fill" :style="{ width: `${pct(s.count)}%` }" />
      </div>
    </div>
  </div>
</template>
