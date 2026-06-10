<script setup lang="ts">
import type { SheetTab } from '~/composables/useLeads'

defineProps<{ tabs: SheetTab[] }>()
const model = defineModel<string>({ required: true })
</script>

<template>
  <div class="sheet-tabs">
    <button
      v-for="t in tabs"
      :key="t.key"
      class="sheet-tab"
      :class="{ 'sheet-tab--active': model === t.key }"
      type="button"
      @click="model = t.key"
    >
      {{ t.label }}
    </button>
  </div>
</template>
