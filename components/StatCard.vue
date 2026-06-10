<script setup lang="ts">
defineProps<{
  label: string
  value: number | null | undefined
  icon: string
  accent: 'blue' | 'green' | 'amber' | 'rose'
}>()
</script>

<template>
  <div class="stat-card">
    <div class="stat-card__top">
      <span class="stat-card__icon">{{ icon }}</span>
      <span class="stat-card__accent" :class="`stat-card__accent--${accent}`" />
    </div>
    <div class="stat-card__value">{{ value ?? '—' }}</div>
    <div class="stat-card__label">{{ label }}</div>
  </div>
</template>
