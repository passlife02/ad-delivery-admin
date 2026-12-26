<template>
  <div class="metric card" :class="'metric-' + tone">
    <div class="metric-head">
      <div class="metric-label">{{ label }}</div>
      <span class="metric-icon"><component :is="ICONS[icon]" /></span>
    </div>
    <div class="metric-value num">{{ value }}</div>
    <div class="metric-foot">
      <template v-if="delta !== null && delta !== undefined">
        <span class="metric-delta" :class="delta >= 0 ? 'up' : 'down'">
          <component :is="delta >= 0 ? CaretTop : CaretBottom" />
          {{ Math.abs(delta * 100).toFixed(1) }}%
        </span>
        <span class="metric-period">{{ periodLabel }}</span>
      </template>
      <span v-else class="metric-period">{{ periodLabel }}</span>
      <svg v-if="spark && spark.length > 1" class="metric-spark" viewBox="0 0 108 32" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient :id="gradId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="currentColor" stop-opacity=".22" />
            <stop offset="1" stop-color="currentColor" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path :d="areaPath" :fill="'url(#' + gradId + ')'" />
        <path :d="linePath" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { CaretTop, CaretBottom } from '@element-plus/icons-vue'
import { ICONS } from '@/utils/icons'

const props = withDefaults(defineProps<{
  label: string
  value: string
  icon: string
  tone?: 'blue' | 'violet' | 'teal' | 'amber' | 'rose'
  delta?: number | null
  periodLabel?: string
  spark?: number[]
}>(), { tone: 'blue', delta: null, periodLabel: '较上一周期', spark: () => [] })

const gradId = 'spark-' + Math.random().toString(36).slice(2, 9)

const points = computed(() => {
  const list = props.spark || []
  if (list.length < 2) return []
  const w = 108, h = 32, pad = 3
  const min = Math.min(...list), max = Math.max(...list)
  const span = max - min || 1
  return list.map((v, i) => [pad + (i / (list.length - 1)) * (w - pad * 2), h - pad - ((v - min) / span) * (h - pad * 2)])
})
const linePath = computed(() => points.value.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '))
const areaPath = computed(() => {
  if (!points.value.length) return ''
  return `${linePath.value} L${points.value[points.value.length - 1][0].toFixed(1)},32 L${points.value[0][0].toFixed(1)},32 Z`
})
</script>

<style scoped lang="scss">
.metric {
  padding: 20px 20px 16px;
  min-width: 0;
  position: relative;
  overflow: hidden;
  transition: transform .22s ease, box-shadow .22s ease;
  color: var(--brand);
}
.metric:hover { transform: translateY(-2px); box-shadow: var(--shadow); }
.metric-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 13px; }
.metric-label { font-size: 12.5px; font-weight: 650; color: var(--text-2); }
.metric-icon { width: 34px; height: 34px; border-radius: 11px; display: inline-flex; align-items: center; justify-content: center; background: currentColor; }
.metric-icon :deep(svg) { width: 17px; height: 17px; color: #fff; }
.metric-value { font-size: 29px; line-height: 1.15; font-weight: 700; color: var(--text); letter-spacing: -0.01em; white-space: nowrap; }
.metric-foot { display: flex; align-items: center; gap: 7px; margin-top: 12px; min-height: 32px; position: relative; }
.metric-delta { display: inline-flex; align-items: center; gap: 1px; font-size: 12px; font-weight: 700; padding: 2px 7px 2px 3px; border-radius: 7px; font-family: var(--font-num); }
.metric-delta svg { width: 12px; height: 12px; }
.metric-delta.up { color: var(--positive); background: var(--positive-soft); }
.metric-delta.down { color: var(--negative); background: var(--negative-soft); }
.metric-period { font-size: 11.5px; color: var(--text-3); white-space: nowrap; }
.metric-spark { width: 108px; height: 32px; margin-left: auto; overflow: visible; opacity: .9; flex: none; }
.metric-blue { color: #2563eb; }
.metric-blue .metric-icon { background: linear-gradient(135deg, #4d8bff, #2563eb); box-shadow: 0 6px 12px rgba(37, 99, 235, .22); }
.metric-violet { color: #7c5cff; }
.metric-violet .metric-icon { background: linear-gradient(135deg, #9a82ff, #6d4df2); box-shadow: 0 6px 12px rgba(124, 92, 255, .22); }
.metric-teal { color: #0ea5a3; }
.metric-teal .metric-icon { background: linear-gradient(135deg, #34c6c2, #0b9895); box-shadow: 0 6px 12px rgba(14, 165, 163, .22); }
.metric-amber { color: #f59e0b; }
.metric-amber .metric-icon { background: linear-gradient(135deg, #ffbf4b, #ec8a04); box-shadow: 0 6px 12px rgba(245, 158, 11, .22); }
.metric-rose { color: #ec4899; }
.metric-rose .metric-icon { background: linear-gradient(135deg, #f773b8, #dd3889); box-shadow: 0 6px 12px rgba(236, 72, 153, .22); }
@media (max-width: 480px) {
  .metric { padding: 16px 15px 13px; }
  .metric-value { font-size: 24px; }
  .metric-spark { width: 72px; }
  .metric-period { font-size: 11px; }
}
</style>
