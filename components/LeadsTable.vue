<script setup lang="ts">
import type { Lead } from '~/types/lead'
import { formatTimestamp, waLink, summarySnippet } from '~/utils/leads'

defineProps<{ leads: Lead[]; showSheet?: boolean }>()
const emit = defineEmits<{ open: [lead: Lead] }>()
</script>

<template>
  <div v-if="!leads.length" class="empty-table">Tidak ada data</div>
  <div v-else class="table-wrap">
    <table class="leads-table">
      <thead>
        <tr>
          <th>Waktu</th>
          <th>Nama</th>
          <th>WhatsApp</th>
          <th>Ringkasan</th>
          <th v-if="showSheet">Sheet</th>
          <th>Source</th>
          <th class="th-action" />
        </tr>
      </thead>
      <tbody>
        <tr v-for="(lead, i) in leads" :key="i" @click="emit('open', lead)">
          <td class="td-ts">{{ formatTimestamp(lead.timestamp) }}</td>
          <td class="td-name">{{ lead.nama || '—' }}</td>
          <td>
            <a
              v-if="lead.whatsapp"
              :href="waLink(lead.whatsapp)"
              target="_blank"
              rel="noreferrer"
              class="wa-link"
              @click.stop
            >
              {{ lead.whatsapp }}
            </a>
            <span v-else class="muted">—</span>
          </td>
          <td class="td-summary" :title="lead.summary">{{ summarySnippet(lead.summary) }}</td>
          <td v-if="showSheet"><span class="chip">{{ lead.sheet }}</span></td>
          <td class="td-source" :title="lead.source">{{ lead.source || '—' }}</td>
          <td class="td-action">
            <button class="btn-detail" type="button" @click.stop="emit('open', lead)">Lihat</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
