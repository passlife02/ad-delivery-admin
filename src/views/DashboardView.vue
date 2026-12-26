<template>
  <div class="page dashboard">
    <div class="page-head">
      <div>
        <div class="page-eyebrow">OVERVIEW · 投放总览</div>
        <h1 class="page-title">投放总览</h1>
        <p class="page-sub">欢迎回来，这里是 Globex Commerce 全球投放的实时经营快照。<span class="mono-note">{{ period.start }} 至 {{ period.end }} · 最后更新 {{ formatDateTime(store.dataUpdatedAt) }}</span></p>
      </div>
      <div class="page-actions">
        <router-link to="/insights" class="btn btn-ghost"><component :is="ICONS.DataAnalysis" /> 数据洞察</router-link>
        <router-link to="/campaigns/new" class="btn btn-primary"><component :is="ICONS.Plus" /> 新建广告计划</router-link>
      </div>
    </div>

    <div v-if="!store.campaigns.length" class="card empty-box dash-empty">
      <div class="em-icon"><component :is="ICONS.Files" /></div>
      <h4>暂无广告计划</h4>
      <p>恢复演示数据，或创建你的第一个广告计划开始投放。</p>
      <div class="em-actions"><button class="btn btn-ghost" type="button" @click="reset"><component :is="ICONS.Refresh" /> 恢复演示数据</button><router-link to="/campaigns/new" class="btn btn-primary"><component :is="ICONS.Plus" /> 新建计划</router-link></div>
    </div>

    <template v-else>
      <div class="dash-toolbar">
        <span class="dash-toolbar-label"><component :is="ICONS.Calendar" /> 统计周期</span>
        <div class="seg" role="tablist" aria-label="统计周期">
          <button v-for="opt in PERIODS" :key="opt.days" type="button" :class="{ active: days === opt.days }" :aria-pressed="days === opt.days" @click="days = opt.days">{{ opt.label }}</button>
        </div>
        <span class="dash-toolbar-note">{{ period.prevStart }} ~ {{ period.prevEnd }} 为对比周期</span>
      </div>

      <div class="metric-grid">
        <MetricCard label="总消耗" :value="formatMoney(cur.spend, 0)" icon="Money" tone="blue" :delta="delta('spend')" :period-label="prevLabel" :spark="spark.spend" />
        <MetricCard label="归因收入" :value="formatMoney(cur.revenue, 0)" icon="Coin" tone="violet" :delta="delta('revenue')" :period-label="prevLabel" :spark="spark.revenue" />
        <MetricCard label="平均 ROAS" :value="cur.spend > 0 ? formatRatio(cur.roas) : '—'" icon="TrendCharts" tone="teal" :delta="delta('roas')" :period-label="prevLabel" :spark="spark.roas" />
        <MetricCard label="转化次数" :value="formatNumber(cur.conversions)" icon="CircleCheckFilled" tone="amber" :delta="delta('conversions')" :period-label="prevLabel" :spark="spark.conversions" />
      </div>

      <div class="dash-main">
        <section class="card chart-card">
          <div class="card-head">
            <div><h3 class="card-title">消耗与收入趋势</h3><p class="card-desc">每日广告消耗与归因收入，按自然日汇总</p></div>
            <span class="soft-pill"><component :is="ICONS.DataLine" /> {{ series.length }} 天</span>
          </div>
          <div class="card-body chart-body">
            <TrendChart v-if="series.length" :series="series" />
            <div v-else class="empty-box"><p>该周期暂无每日消耗数据</p></div>
          </div>
        </section>

        <div class="dash-side">
          <section class="card side-card">
            <div class="card-head"><div><h3 class="card-title">渠道表现</h3><p class="card-desc">按消耗占比 · 点击查看对应计划</p></div></div>
            <div class="card-body"><ChannelBreakdown :rows="channels" @select="goChannel" /></div>
          </section>
          <section class="card side-card">
            <div class="card-head"><div><h3 class="card-title">区域分布</h3><p class="card-desc">按市场归属汇总消耗</p></div></div>
            <div class="card-body"><RegionBreakdown :rows="regions" /></div>
          </section>
        </div>
      </div>

      <div class="dash-bottom">
        <section class="card tips-card">
          <div class="card-head">
            <div><h3 class="card-title">今日投放建议</h3><p class="card-desc">基于近 7 天投放表现的规则化提示</p></div>
            <span class="tip-ai"><component :is="ICONS.Lightning" /> 智能提醒</span>
          </div>
          <div class="tips-list">
            <button v-for="tip in tips" :key="tip.id" type="button" class="tip-row" @click="router.push(tip.to as any)">
              <span class="tip-ic" :class="tip.tone"><component :is="tipIcon(tip.tone)" /></span>
              <span class="tip-main"><b>{{ tip.title }}</b><em>{{ tip.body }}</em></span>
              <span class="tip-go">{{ tip.action }} <component :is="ICONS.ArrowRight" /></span>
            </button>
            <div v-if="!tips.length" class="empty-box"><p>暂无投放建议</p></div>
          </div>
        </section>

        <section class="card top-card">
          <div class="card-head">
            <div><h3 class="card-title">活跃计划 Top 5</h3><p class="card-desc">按本周期消耗排序</p></div>
            <router-link to="/campaigns" class="link-more">全部计划 <component :is="ICONS.ArrowRight" /></router-link>
          </div>
          <div v-if="top.length" class="top-list">
            <button v-for="(row, i) in top" :key="row.campaign.id" type="button" class="top-row" @click="openDrawer(row.campaign.id)">
              <span class="top-rank" :class="{ first: i === 0 }">{{ i + 1 }}</span>
              <ChannelIcon :channel="row.campaign.channel" :size="30" />
              <span class="top-name"><b>{{ row.campaign.name }}</b><em>{{ CHANNELS[row.campaign.channel].label }} · {{ row.campaign.markets.slice(0, 3).map(m => MARKET_MAP[m]?.flag).join(' ') }}</em></span>
              <span class="top-figs"><b class="num">{{ formatMoney(row.spend, 0) }}</b><em>ROAS <i :class="row.roas >= 1.2 ? 'good' : 'warn'">{{ formatRatio(row.roas) }}</i></em></span>
              <StatusPill :status="row.campaign.status" />
            </button>
          </div>
          <div v-else class="empty-box"><p>当前周期暂无活跃计划数据</p></div>
        </section>
      </div>
    </template>

    <CampaignDrawer v-model="drawerOpen" :campaign-id="drawerId" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useCampaignStore } from '@/store/campaign'
import { buildPeriod, buildTips, channelRows, peakCampaigns, regionRows, type Tip } from '@/utils/analytics'
import { aggregateMetrics, dailySeries, pctChange, formatDateTime, formatMoney, formatNumber, formatRatio } from '@/utils/format'
import { CHANNELS, MARKET_MAP, type ChannelKey } from '@/data/catalog'
import { ICONS } from '@/utils/icons'
import MetricCard from '@/components/MetricCard.vue'
import TrendChart from '@/components/TrendChart.vue'
import ChannelBreakdown from '@/components/ChannelBreakdown.vue'
import RegionBreakdown from '@/components/RegionBreakdown.vue'
import ChannelIcon from '@/components/ChannelIcon.vue'
import StatusPill from '@/components/StatusPill.vue'
import CampaignDrawer from '@/components/CampaignDrawer.vue'

const PERIODS = [{ days: 7, label: '近 7 天' }, { days: 14, label: '近 14 天' }, { days: 28, label: '近 28 天' }, { days: 60, label: '近 60 天' }]
const router = useRouter()
const store = useCampaignStore()
const days = ref(7)
const drawerOpen = ref(false)
const drawerId = ref<string | null>(null)

const period = computed(() => buildPeriod(days.value))
const cur = computed(() => aggregateMetrics(store.campaigns, period.value.start, period.value.end))
const prev = computed(() => aggregateMetrics(store.campaigns, period.value.prevStart, period.value.prevEnd))
const prevLabel = computed(() => `较前 ${days.value} 天`)
const series = computed(() => dailySeries(store.campaigns, period.value.start, period.value.end))
const channels = computed(() => channelRows(store.campaigns, period.value.start, period.value.end))
const regions = computed(() => regionRows(store.campaigns, period.value.start, period.value.end))
const tips = computed<Tip[]>(() => buildTips(store.campaigns))
const top = computed(() => peakCampaigns(store.campaigns, period.value.start, period.value.end).slice(0, 5))

const spark = computed(() => {
  const rows = series.value
  return {
    spend: rows.map(d => d.spend),
    revenue: rows.map(d => d.revenue),
    conversions: rows.map(d => d.conversions),
    roas: rows.map(d => d.spend > 0 ? d.revenue / d.spend : 0)
  }
})
function delta(key: 'spend' | 'revenue' | 'roas' | 'conversions'): number | null {
  if (prev.value.spend <= 0) return null
  return pctChange(cur.value[key], prev.value[key])
}
function tipIcon(tone: Tip['tone']): unknown {
  return tone === 'opportunity' ? ICONS.TrendCharts : tone === 'warning' ? ICONS.Warning : ICONS.InfoFilled
}
function goChannel(key: ChannelKey): void { router.push({ name: 'campaigns', query: { channel: key } }) }
function openDrawer(id: string): void { drawerId.value = id; drawerOpen.value = true }
function reset(): void { store.resetDemo(); ElMessage.success('演示数据已恢复') }
</script>

<style scoped lang="scss">
.dash-toolbar { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
.dash-toolbar-label { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 650; color: var(--text-2); }
.dash-toolbar-label svg { width: 14px; height: 14px; color: var(--text-3); }
.dash-toolbar-note { font-size: 11.5px; color: var(--text-3); margin-left: 4px; }
.mono-note { display: inline-block; margin-left: 10px; font-family: var(--font-num); font-size: 11.5px; color: var(--text-3); }
.metric-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-bottom: 16px; }
.dash-main { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 16px; align-items: start; margin-bottom: 16px; }
.chart-card { min-width: 0; }
.chart-body { padding-top: 6px; }
.dash-side { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.side-card .card-body { padding-top: 8px; }
.dash-bottom { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 16px; align-items: start; }
.tip-ai { display: inline-flex; align-items: center; gap: 4px; padding: 4px 9px; border-radius: 999px; background: #f1edff; color: #5b3fd6; font-size: 11px; font-weight: 650; white-space: nowrap; }
.tip-ai svg { width: 12px; height: 12px; }
.tips-list { display: flex; flex-direction: column; padding: 4px 20px 16px; }
.tip-row { display: flex; align-items: flex-start; gap: 11px; width: 100%; text-align: left; border: 0; background: transparent; padding: 12px 4px; border-bottom: 1px solid #f0f3f8; cursor: pointer; }
.tip-row:last-child { border-bottom: 0; }
.tip-row:hover .tip-main b { color: var(--brand-dark); }
.tip-ic { width: 30px; height: 30px; border-radius: 9px; flex: none; display: flex; align-items: center; justify-content: center; }
.tip-ic svg { width: 15px; height: 15px; }
.tip-ic.opportunity { color: #0c8c6e; background: #e6f8f1; }
.tip-ic.warning { color: #b86b07; background: #fff4df; }
.tip-ic.info { color: #2b5fe0; background: #edf2ff; }
.tip-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.tip-main b { font-size: 12.5px; font-weight: 700; color: var(--text); transition: color .16s ease; }
.tip-main em { font-style: normal; font-size: 11.5px; line-height: 1.62; color: var(--text-3); }
.tip-go { flex: none; display: inline-flex; align-items: center; gap: 2px; font-size: 11px; font-weight: 650; color: var(--brand); white-space: nowrap; padding-top: 2px; }
.tip-go svg { width: 11px; height: 11px; }
.link-more { display: inline-flex; align-items: center; gap: 3px; font-size: 11.5px; font-weight: 650; color: var(--brand); white-space: nowrap; }
.link-more svg { width: 11px; height: 11px; }
.top-list { padding: 2px 16px 14px; }
.top-row { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; border: 0; background: transparent; padding: 10px 4px; border-bottom: 1px solid #f0f3f8; cursor: pointer; border-radius: 8px; }
.top-row:last-child { border-bottom: 0; }
.top-row:hover { background: #f8faff; }
.top-rank { flex: none; width: 20px; font-family: var(--font-num); font-size: 12px; font-weight: 700; color: var(--text-3); text-align: center; }
.top-rank.first { color: #d97706; }
.top-name { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.top-name b { font-size: 12.5px; font-weight: 650; color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.top-name em { font-style: normal; font-size: 11px; color: var(--text-3); }
.top-figs { flex: none; display: flex; flex-direction: column; text-align: right; gap: 2px; }
.top-figs > b { font-size: 12.5px; color: var(--text); }
.top-figs em { font-style: normal; font-size: 10.5px; color: var(--text-3); }
.top-figs i { font-style: normal; font-family: var(--font-num); font-weight: 700; }
.top-figs i.good { color: #0c8c6e; }
.top-figs i.warn { color: #b86b07; }
.dash-empty { padding: 54px 20px; }
.em-actions { display: flex; gap: 8px; justify-content: center; margin-top: 14px; }
@media (max-width: 1280px) {
  .dash-main { grid-template-columns: minmax(0, 1fr) 320px; }
  .dash-bottom { grid-template-columns: 1fr; }
}
@media (max-width: 1100px) {
  .metric-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .dash-main { grid-template-columns: 1fr; }
  .dash-side { display: grid; grid-template-columns: 1fr 1fr; align-items: start; }
}
@media (max-width: 760px) {
  .dash-side { grid-template-columns: 1fr; }
  .mono-note { display: block; margin: 4px 0 0; }
  .dash-toolbar-note { display: none; }
  .top-row .status-pill { display: none; }
}
@media (max-width: 520px) {
  .metric-grid { gap: 10px; }
  .tips-list { padding: 4px 14px 12px; }
  .tip-go { display: none; }
}
</style>
