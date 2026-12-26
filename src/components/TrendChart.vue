<template>
  <div class="trend">
    <div class="trend-head">
      <div class="trend-legend">
        <span><i class="swatch spend"></i>广告消耗 <b class="num">{{ formatMoney(totalSpend, 0) }}</b></span>
        <span><i class="swatch revenue"></i>归因收入 <b class="num">{{ formatMoney(totalRevenue, 0) }}</b></span>
      </div>
      <div class="trend-roas">ROAS <b class="num">{{ totalSpend > 0 ? (totalRevenue / totalSpend).toFixed(2) + 'x' : '—' }}</b></div>
    </div>
    <div class="trend-canvas" @mouseleave="hoverIndex = null">
      <svg ref="svgEl" :viewBox="`0 0 ${W} ${H}`" class="trend-svg" role="img" aria-label="每日消耗与收入趋势折线图" @mousemove="onMove" @touchstart.passive="onTouch" @touchmove.passive="onTouch">
        <defs>
          <linearGradient id="areaSpend" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#2563eb" stop-opacity=".22" />
            <stop offset="1" stop-color="#2563eb" stop-opacity="0" />
          </linearGradient>
          <linearGradient id="areaRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#0ea5a3" stop-opacity=".16" />
            <stop offset="1" stop-color="#0ea5a3" stop-opacity="0" />
          </linearGradient>
        </defs>
        <g v-for="t in yTicks" :key="t.label">
          <line :x1="m.l" :x2="W - m.r" :y1="t.y" :y2="t.y" stroke="#e9eef6" stroke-dasharray="3 5" />
          <text :x="m.l - 10" :y="t.y + 4" text-anchor="end" class="axis-label">{{ t.label }}</text>
        </g>
        <path :d="spendArea" fill="url(#areaSpend)" />
        <path :d="revenueArea" fill="url(#areaRevenue)" />
        <path :d="spendLine" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
        <path :d="revenueLine" fill="none" stroke="#0ea5a3" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
        <g v-for="x in xTicks" :key="x.label">
          <text :x="x.x" :y="H - 9" text-anchor="middle" class="axis-label">{{ x.label }}</text>
        </g>
        <template v-if="hoverIndex !== null">
          <line :x1="hoverPoint.x" :x2="hoverPoint.x" :y1="m.t" :y2="H - m.b" stroke="#9fb2ca" stroke-dasharray="3 4" />
          <circle :cx="hoverPoint.x" :cy="hoverPoint.spendY" r="5" fill="#fff" stroke="#2563eb" stroke-width="2.5" />
          <circle :cx="hoverPoint.x" :cy="hoverPoint.revenueY" r="5" fill="#fff" stroke="#0ea5a3" stroke-width="2.5" />
        </template>
      </svg>
      <div v-if="hoverIndex !== null && hoverRow" class="trend-tip" :style="tipStyle">
        <div class="tip-date">{{ hoverRow.date }}</div>
        <div class="tip-row"><i class="swatch spend"></i>消耗 <b class="num">{{ formatMoney(hoverRow.spend, 2) }}</b></div>
        <div class="tip-row"><i class="swatch revenue"></i>收入 <b class="num">{{ formatMoney(hoverRow.revenue, 2) }}</b></div>
        <div class="tip-row muted"><span>ROAS / 转化</span><b class="num">{{ hoverRow.spend > 0 ? (hoverRow.revenue / hoverRow.spend).toFixed(2) + 'x' : '—' }} · {{ hoverRow.conversions }}</b></div>
      </div>
      <div v-if="!series.length" class="trend-empty">所选周期暂无数据</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { DailyStat } from '@/types'
import { formatMoney, formatMoneyCompact, clamp } from '@/utils/format'

const props = defineProps<{ series: DailyStat[] }>()
const W = 780
const H = 304
const m = { l: 56, r: 18, t: 18, b: 34 }
const svgEl = ref<SVGSVGElement | null>(null)
const hoverIndex = ref<number | null>(null)

const totalSpend = computed(() => props.series.reduce((a, d) => a + d.spend, 0))
const totalRevenue = computed(() => props.series.reduce((a, d) => a + d.revenue, 0))

function niceMax(value: number): number {
  if (value <= 0) return 100
  const exp = Math.pow(10, Math.floor(Math.log10(value)))
  const f = value / exp
  const nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10
  return nf * exp
}

const maxValue = computed(() => {
  let max = 0
  for (const d of props.series) max = Math.max(max, d.spend, d.revenue)
  return niceMax(max * 1.06)
})

const geom = computed(() => {
  const n = props.series.length
  const innerW = W - m.l - m.r
  const innerH = H - m.t - m.b
  const x = (i: number) => m.l + (n <= 1 ? innerW / 2 : (i / (n - 1)) * innerW)
  const y = (v: number) => m.t + innerH - (v / maxValue.value) * innerH
  const spendPts = props.series.map((d, i) => [x(i), y(d.spend)])
  const revPts = props.series.map((d, i) => [x(i), y(d.revenue)])
  return { n, innerW, innerH, x, y, spendPts, revPts }
})

function smoothPath(pts: number[][]): string {
  if (!pts.length) return ''
  if (pts.length === 1) return `M${pts[0][0]},${pts[0][1]}`
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]
    const t = 0.18
    const c1x = p1[0] + (p2[0] - p0[0]) * t
    const c1y = p1[1] + (p2[1] - p0[1]) * t
    const c2x = p2[0] - (p3[0] - p1[0]) * t
    const c2y = p2[1] - (p3[1] - p1[1]) * t
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }
  return d
}

const spendLine = computed(() => smoothPath(geom.value.spendPts))
const revenueLine = computed(() => smoothPath(geom.value.revPts))
const baseY = computed(() => H - m.b)
const spendArea = computed(() => {
  if (!geom.value.spendPts.length) return ''
  return `${spendLine.value} L${geom.value.spendPts[geom.value.spendPts.length - 1][0]},${baseY.value} L${geom.value.spendPts[0][0]},${baseY.value} Z`
})
const revenueArea = computed(() => {
  if (!geom.value.revPts.length) return ''
  return `${revenueLine.value} L${geom.value.revPts[geom.value.revPts.length - 1][0]},${baseY.value} L${geom.value.revPts[0][0]},${baseY.value} Z`
})

const yTicks = computed(() => {
  const arr: Array<{ label: string; y: number }> = []
  for (let i = 0; i <= 4; i++) {
    const value = maxValue.value * (i / 4)
    arr.push({ label: formatMoneyCompact(value), y: geom.value.y(value) })
  }
  return arr
})

const xTicks = computed(() => {
  const n = geom.value.n
  if (n === 0) return []
  const count = Math.min(n, 6)
  const idxs = new Set<number>()
  for (let i = 0; i < count; i++) idxs.add(Math.round((i / (count - 1)) * (n - 1)))
  return Array.from(idxs).sort((a, b) => a - b).map(i => ({ x: geom.value.x(i), label: props.series[i].date.slice(5) }))
})

const hoverPoint = computed(() => {
  const i = hoverIndex.value ?? 0
  const g = geom.value
  return {
    x: g.x(i),
    spendY: g.spendPts[i] ? g.spendPts[i][1] : 0,
    revenueY: g.revPts[i] ? g.revPts[i][1] : 0
  }
})

const hoverRow = computed(() => hoverIndex.value === null ? null : props.series[hoverIndex.value] || null)
const tipStyle = computed(() => {
  const pct = clamp((hoverPoint.value.x / W) * 100, 12, 88)
  return { left: pct + '%' }
})

function setHoverFromClientX(clientX: number): void {
  const el = svgEl.value
  if (!el || props.series.length === 0) return
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0) return
  const localX = ((clientX - rect.left) / rect.width) * W
  const ratio = (localX - m.l) / (W - m.l - m.r)
  hoverIndex.value = clamp(Math.round(ratio * (props.series.length - 1)), 0, props.series.length - 1)
}
function onMove(e: MouseEvent): void { setHoverFromClientX(e.clientX) }
function onTouch(e: TouchEvent): void { if (e.touches[0]) setHoverFromClientX(e.touches[0].clientX) }
</script>

<style scoped lang="scss">
.trend { display: flex; flex-direction: column; height: 100%; }
.trend-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 8px; flex-wrap: wrap; }
.trend-legend { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; font-size: 12px; color: var(--text-2); }
.trend-legend span { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
.trend-legend b { color: var(--text); font-weight: 700; margin-left: 2px; }
.swatch { display: inline-block; width: 8px; height: 8px; border-radius: 50%; flex: none; }
.swatch.spend { background: #2563eb; }
.swatch.revenue { background: #0ea5a3; }
.trend-roas { font-size: 12px; color: var(--text-3); white-space: nowrap; }
.trend-roas b { color: var(--brand-dark); font-size: 14px; margin-left: 4px; }
.trend-canvas { position: relative; width: 100%; min-height: 200px; }
.trend-svg { display: block; width: 100%; height: auto; overflow: visible; touch-action: pan-y; }
.axis-label { font-size: 11px; fill: #8a96a8; font-family: var(--font-num); font-variant-numeric: tabular-nums; }
.trend-tip { position: absolute; top: 4px; transform: translateX(-50%); background: #0f1e35; color: #fff; border-radius: 11px; padding: 10px 12px; min-width: 168px; pointer-events: none; box-shadow: 0 12px 26px rgba(15, 30, 53, .25); z-index: 2; font-size: 12px; }
.trend-tip::after { content: ''; position: absolute; left: 50%; bottom: -5px; width: 10px; height: 10px; background: #0f1e35; transform: translateX(-50%) rotate(45deg); border-radius: 2px; }
.tip-date { font-weight: 700; font-size: 12px; margin-bottom: 5px; color: #dbe7ff; }
.tip-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 3px; white-space: nowrap; }
.tip-row b { font-weight: 700; }
.tip-row.muted { color: #9fb3cf; font-size: 11px; }
.trend-empty { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: var(--text-3); font-size: 13px; background: rgba(255,255,255,.7); border-radius: 12px; }
@media (max-width: 640px) {
  .trend-canvas { overflow-x: auto; }
  .trend-svg { min-width: 560px; }
}
</style>
