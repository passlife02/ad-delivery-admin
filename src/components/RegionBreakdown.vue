<template>
  <div class="regions">
    <div v-for="(row, index) in rows" :key="row.key" class="region-row">
      <div class="rr-info">
        <div class="rr-title">
          <span class="rr-rank num">{{ String(index + 1).padStart(2, '0') }}</span>
          <i class="rr-dot" :style="{ background: row.color }"></i>
          <strong>{{ row.label }}</strong>
          <span class="rr-flags">{{ row.markets.join(' ') }}</span>
        </div>
        <div class="rr-bar bar"><i :style="{ width: (row.spend > 0 ? Math.max(4, row.share / maxShare * 100) : 0) + '%', background: row.color }"></i></div>
      </div>
      <div class="rr-value">
        <b class="num">{{ formatMoney(row.spend, 0) }}</b>
        <span class="num">{{ (row.share * 100).toFixed(1) }}%</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { RegionRow } from '@/utils/analytics'
import { formatMoney } from '@/utils/format'

const props = defineProps<{ rows: RegionRow[] }>()
const maxShare = computed(() => Math.max(0.001, ...props.rows.map(r => r.share)))
</script>

<style scoped lang="scss">
.regions { display: flex; flex-direction: column; gap: 17px; }
.region-row { display: flex; align-items: center; gap: 14px; }
.rr-info { flex: 1; min-width: 0; }
.rr-title { display: flex; align-items: center; gap: 7px; font-size: 13px; margin-bottom: 7px; flex-wrap: wrap; }
.rr-rank { font-size: 11px; font-weight: 700; color: var(--text-3); margin-right: 2px; }
.rr-dot { width: 7px; height: 7px; border-radius: 50%; flex: none; }
.rr-title strong { font-weight: 650; color: var(--text); }
.rr-flags { font-size: 13px; letter-spacing: 2px; margin-left: 2px; opacity: .9; }
.rr-bar { height: 6px; }
.rr-value { flex: none; width: 72px; text-align: right; display: flex; flex-direction: column; line-height: 1.35; }
.rr-value b { font-size: 13px; color: var(--text); font-weight: 700; }
.rr-value span { font-size: 11px; color: var(--text-3); }
</style>
