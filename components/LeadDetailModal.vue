<script setup lang="ts">
import type { Lead } from '~/types/lead'
import { formatTimestamp, waLink, parseConversation } from '~/utils/leads'

const props = defineProps<{ lead: Lead | null }>()
const emit = defineEmits<{ close: [] }>()

const turns = computed(() => (props.lead ? parseConversation(props.lead.summary) : []))

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <div v-if="lead" class="modal-overlay" @click.self="emit('close')">
      <div class="modal" role="dialog" aria-modal="true">
        <header class="modal__head">
          <div>
            <h3 class="modal__name">{{ lead.nama || 'Tanpa nama' }}</h3>
            <p class="modal__sub">{{ formatTimestamp(lead.timestamp) }}</p>
          </div>
          <button class="modal__close" type="button" aria-label="Tutup" @click="emit('close')">✕</button>
        </header>

        <div class="modal__meta">
          <a v-if="lead.whatsapp" :href="waLink(lead.whatsapp)" target="_blank" rel="noreferrer" class="meta-pill meta-pill--wa">
            WA · {{ lead.whatsapp }}
          </a>
          <span v-if="lead.source" class="meta-pill">{{ lead.source }}</span>
          <span v-if="lead.sheet" class="meta-pill">{{ lead.sheet }}</span>
        </div>

        <div class="modal__body">
          <p class="modal__section-title">Percakapan</p>
          <div v-if="turns.length" class="chat">
            <div
              v-for="(t, i) in turns"
              :key="i"
              class="chat__row"
              :class="t.role === 'user' ? 'chat__row--user' : 'chat__row--ai'"
            >
              <div class="chat__bubble">
                <span class="chat__role">{{ t.role === 'user' ? 'User' : 'AI' }}</span>
                <p class="chat__text">{{ t.text }}</p>
              </div>
            </div>
          </div>
          <p v-else class="empty-mini">Tidak ada ringkasan percakapan.</p>

          <details v-if="lead.userAgent" class="ua">
            <summary>User Agent</summary>
            <code>{{ lead.userAgent }}</code>
          </details>
        </div>
      </div>
    </div>
  </Teleport>
</template>
