<template>
  <div class="channels">
    <button v-for="row in rows" :key="row.key" type="button" class="channel-row" :title="'查看' + row.label + '的广告计划'" @click="$emit('select', row.key)">
      <div class="cr-top">
        <ChannelIcon :channel="row.key" :size="32" />
        <div class="cr-name">
          <strong>{{ row.label }}</strong>
          <span>{{ row.activeCount }} 个计划在投 · ROAS <b class="num">{{ row.roas > 0 ? formatRatio(row.roas) : '—' }}</b></span>
        </div>
        <div class="cr-figures">
          <b class="num">{{ formatMoney(row.spend, 0) }}</b>
          <span class="num">{{ (row.share * 100).toFixed(1) }}%</span>
        </div>
      </div>
      <div class="bar cr-bar"><i :style="{ width: Math.max(row.spend > 0 ? 4 : 0, row.share / maxShare * 100) + '%', background: row.color }"></i></div>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ChannelKey } from '@/types'
import type { ChannelRow } from '@/utils/analytics'
import { formatMoney, formatRatio } from '@/utils/format'
import ChannelIcon from './ChannelIcon.vue'

const props = defineProps<{ rows: ChannelRow[] }>()
defineEmits<{ (e: 'select', key: ChannelKey): void }>()
const maxShare = computed(() => Math.max(0.001, ...props.rows.map(r => r.share)))
</script>

<style scoped lang="scss">
.channels { display: flex; flex-direction: column; gap: 3px; }
.channel-row { display: block; width: 100%; text-align: left; padding: 11px 10px; margin: 0 -10px; border: 0; background: transparent; border-radius: 12px; cursor: pointer; transition: background .16s ease; }
.channel-row:hover { background: #f6f9fe; }
.cr-top { display: flex; align-items: center; gap: 10px; }
.cr-name { min-width: 0; flex: 1; display: flex; flex-direction: column; line-height: 1.35; }
.cr-name strong { font-size: 13px; font-weight: 650; color: var(--text); }
.cr-name span { font-size: 11.5px; color: var(--text-3); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cr-name b { color: var(--text-2); font-weight: 700; }
.cr-figures { text-align: right; display: flex; flex-direction: column; line-height: 1.3; flex: none; }
.cr-figures b { font-size: 13.5px; color: var(--text); font-weight: 700; }
.cr-figures span { font-size: 11px; color: var(--text-3); margin-top: 1px; }
.cr-bar { margin-top: 9px; height: 5px; }
.cr-bar i { background: var(--brand); }
</style>
