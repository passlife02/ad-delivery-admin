<template>
  <div class="page insights">
    <div class="page-head">
      <div>
        <div class="page-eyebrow">INSIGHTS · 数据洞察</div>
        <h1 class="page-title">数据洞察</h1>
        <p class="page-sub">从趋势、渠道与区域三个视角复盘投放效率，发现下一轮预算的杠杆点。<span class="mono-note">{{ period.start }} 至 {{ period.end }} · 数据更新 {{ formatDateTime(store.dataUpdatedAt) }}</span></p>
      </div>
      <div class="page-actions">
        <div class="seg period-seg" role="tablist" aria-label="洞察周期">
          <button v-for="opt in PERIODS" :key="opt.days" type="button" :class="{ active: days === opt.days }" :aria-pressed="days === opt.days" @click="days = opt.days">{{ opt.label }}</button>
        </div>
        <button class="btn btn-ghost" type="button" @click="exportInsights"><component :is="ICONS.Download" /> 导出渠道报表</button>
      </div>
    </div>

    <div v-if="!store.campaigns.length" class="card empty-box">
      <div class="em-icon"><component :is="ICONS.DataAnalysis" /></div><h4>暂无可分析的数据</h4><p>先创建或发布广告计划，洞察页会自动汇总投放表现。</p>
      <div class="em-actions"><router-link to="/campaigns/new" class="btn btn-primary"><component :is="ICONS.Plus" /> 新建广告计划</router-link></div>
    </div>

    <template v-else>
      <div class="metric-grid">
        <MetricCard label="总消耗" :value="formatMoney(cur.spend, 0)" icon="Money" tone="blue" :delta="delta('spend')" :period-label="prevLabel" :spark="spark.spend" />
        <MetricCard label="归因收入" :value="formatMoney(cur.revenue, 0)" icon="Coin" tone="violet" :delta="delta('revenue')" :period-label="prevLabel" :spark="spark.revenue" />
        <MetricCard label="平均 ROAS" :value="cur.spend > 0 ? formatRatio(cur.roas) : '—'" icon="TrendCharts" tone="teal" :delta="delta('roas')" :period-label="prevLabel" :spark="spark.roas" />
        <MetricCard label="转化次数" :value="formatNumber(cur.conversions)" icon="CircleCheckFilled" tone="amber" :delta="delta('conversions')" :period-label="prevLabel" :spark="spark.conversions" />
      </div>

      <div class="micro-strip card">
        <div><span>展示次数</span><b class="num">{{ compactNumber(cur.impressions) }}</b></div>
        <div><span>点击次数</span><b class="num">{{ compactNumber(cur.clicks) }}</b></div>
        <div><span>点击率 CTR</span><b class="num">{{ formatPercent(cur.ctr) }}</b></div>
        <div><span>点击成本 CPC</span><b class="num">{{ formatMoney(cur.cpc, 2) }}</b></div>
        <div><span>转化成本 CPA</span><b class="num">{{ cur.conversions > 0 ? formatMoney(cur.cpa, 2) : '—' }}</b></div>
        <div><span>千次展示成本 CPM</span><b class="num">{{ formatMoney(cur.cpm, 2) }}</b></div>
        <div><span>转化率 CVR</span><b class="num">{{ formatPercent(cur.cvr) }}</b></div>
      </div>

      <div class="ins-grid">
        <section class="card trend-card">
          <div class="card-head"><div><h3 class="card-title">消耗与收入趋势</h3><p class="card-desc">悬停图表查看每日明细</p></div><span class="soft-pill"><component :is="ICONS.DataLine" /> {{ series.length }} 天</span></div>
          <div class="card-body chart-body"><TrendChart v-if="series.length" :series="series" /><div v-else class="empty-box"><p>该周期暂无每日数据</p></div></div>
        </section>

        <section class="card funnel-card">
          <div class="card-head"><div><h3 class="card-title">转化漏斗</h3><p class="card-desc">展示 → 点击 → 转化</p></div></div>
          <div class="card-body">
            <div class="funnel">
              <div v-for="(step, i) in funnel" :key="step.label" class="funnel-row">
                <div class="fn-label"><span>{{ step.label }}</span><b class="num">{{ step.display }}</b></div>
                <div class="fn-bar"><i :style="{ width: funnelWidth(step.value) + '%', background: step.color }"></i></div>
                <div class="fn-foot"><span>{{ i === 0 ? '曝光基数' : step.rate }}</span><span v-if="i > 0" class="num">相对上一步 {{ step.value && funnel[i - 1].value ? ((step.value / funnel[i - 1].value) * 100).toFixed(1) + '%' : '—' }}</span></div>
              </div>
            </div>
            <div class="funnel-summary"><div><span>每次转化成本</span><b class="num">{{ cur.conversions > 0 ? formatMoney(cur.cpa, 2) : '—' }}</b></div><div><span>每美元收入</span><b class="num">{{ cur.spend > 0 ? formatRatio(cur.roas) : '—' }}</b></div></div>
          </div>
        </section>
      </div>

      <div class="ins-two">
        <section class="card">
          <div class="card-head"><div><h3 class="card-title">渠道效率对比</h3><p class="card-desc">点击任意渠道查看其计划列表</p></div><router-link to="/campaigns" class="link-more">全部计划 <component :is="ICONS.ArrowRight" /></router-link></div>
          <div class="table-scroll">
            <table class="ins-table">
              <thead><tr><th>渠道</th><th class="ta-r">消耗</th><th class="ta-r">消耗占比</th><th class="ta-r">收入</th><th class="ta-r">ROAS</th><th class="ta-r">CPA</th><th class="ta-r">转化</th><th></th></tr></thead>
              <tbody>
                <tr v-for="row in channels" :key="row.key" @click="goChannel(row.key)">
                  <td><div class="it-name"><ChannelIcon :channel="row.key" :size="30" /><span><b>{{ row.label }}</b><em>{{ row.activeCount }} 个计划在投</em></span></div></td>
                  <td class="ta-r num">{{ formatMoney(row.spend, 0) }}</td>
                  <td class="ta-r"><div class="share-cell"><div class="bar"><i :style="{ width: row.share / maxShare * 100 + '%', background: row.color }"></i></div><span class="num">{{ (row.share * 100).toFixed(1) }}%</span></div></td>
                  <td class="ta-r num">{{ formatMoney(row.revenue, 0) }}</td>
                  <td class="ta-r num" :class="row.roas >= 1.2 ? 'good' : (row.spend > 0 ? 'warn' : '')">{{ row.spend > 0 ? formatRatio(row.roas) : '—' }}</td>
                  <td class="ta-r num">{{ row.conversions > 0 ? formatMoney(row.cpa, 2) : '—' }}</td>
                  <td class="ta-r num">{{ formatNumber(row.conversions) }}</td>
                  <td class="ta-r"><span class="row-arrow"><component :is="ICONS.ArrowRight" /></span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="card region-card">
          <div class="card-head"><div><h3 class="card-title">区域消耗与回报</h3><p class="card-desc">按市场归属汇总</p></div></div>
          <div class="card-body">
            <RegionBreakdown :rows="regions" />
            <div class="region-roas">
              <div v-for="r in regions.slice(0, 4)" :key="r.key"><span><i :style="{ background: r.color }"></i>{{ r.label }}</span><b class="num">{{ r.spend > 0 ? formatRatio(r.revenue / r.spend) : '—' }}</b></div>
            </div>
          </div>
        </section>
      </div>

      <div class="ins-two bottom">
        <section class="card">
          <div class="card-head"><div><h3 class="card-title">高消耗计划</h3><p class="card-desc">本周期消耗 Top 6 · 点击查看详情</p></div><router-link to="/campaigns" class="link-more">管理计划 <component :is="ICONS.ArrowRight" /></router-link></div>
          <div class="rank-list">
            <button v-for="(row, i) in topCampaigns" :key="row.campaign.id" type="button" class="rank-row" @click="openDrawer(row.campaign.id)">
              <span class="rank-no" :class="{ top: i < 3 }">{{ i + 1 }}</span>
              <ChannelIcon :channel="row.campaign.channel" :size="30" />
              <span class="rank-name"><b>{{ row.campaign.name }}</b><em>{{ CHANNELS[row.campaign.channel].label }} · {{ OBJECTIVES[row.campaign.objective].label }}</em></span>
              <span class="rank-fig"><b class="num">{{ formatMoney(row.spend, 0) }}</b><em>ROAS {{ formatRatio(row.roas) }}</em></span>
              <span class="rank-bar"><i :style="{ width: row.spend / maxSpend * 100 + '%' }"></i></span>
            </button>
          </div>
        </section>

        <section class="card tips-card">
          <div class="card-head"><div><h3 class="card-title">可行动的洞察</h3><p class="card-desc">基于近 7 天数据的规则化建议</p></div><span class="tip-ai"><component :is="ICONS.Lightning" /> 智能提醒</span></div>
          <div class="tips-list">
            <button v-for="tip in tips" :key="tip.id" type="button" class="tip-row" @click="router.push(tip.to as any)">
              <span class="tip-ic" :class="tip.tone"><component :is="tipIcon(tip.tone)" /></span>
              <span class="tip-main"><b>{{ tip.title }}</b><em>{{ tip.body }}</em></span>
              <span class="tip-go">{{ tip.action }} <component :is="ICONS.ArrowRight" /></span>
            </button>
          </div>
          <div class="ins-note"><component :is="ICONS.InfoFilled" /> 区域数据由计划市场均摊估算；全部指标基于演示环境生成，仅用于产品能力展示。</div>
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
import { buildPeriod, buildTips, channelRows, funnelData, peakCampaigns, regionRows, type Tip } from '@/utils/analytics'
import { aggregateMetrics, dailySeries, pctChange, compactNumber, formatDateTime, formatMoney, formatNumber, formatPercent, formatRatio } from '@/utils/format'
import type { ChannelKey } from '@/types'
import { CHANNELS, OBJECTIVES } from '@/data/catalog'
import { ICONS } from '@/utils/icons'
import { downloadCsv, toCsv } from '@/utils/csv'
import MetricCard from '@/components/MetricCard.vue'
import TrendChart from '@/components/TrendChart.vue'
import ChannelBreakdown from '@/components/ChannelBreakdown.vue'
import RegionBreakdown from '@/components/RegionBreakdown.vue'
import ChannelIcon from '@/components/ChannelIcon.vue'
import CampaignDrawer from '@/components/CampaignDrawer.vue'

const PERIODS = [{ days: 7, label: '近 7 天' }, { days: 14, label: '近 14 天' }, { days: 28, label: '近 28 天' }, { days: 60, label: '近 60 天' }]
const router = useRouter()
const store = useCampaignStore()
const days = ref(14)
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
const funnel = computed(() => funnelData(cur.value))
const topCampaigns = computed(() => peakCampaigns(store.campaigns, period.value.start, period.value.end).slice(0, 6))
const maxShare = computed(() => Math.max(0.001, ...channels.value.map(c => c.share)))
const maxSpend = computed(() => Math.max(1, ...topCampaigns.value.map(c => c.spend)))
const spark = computed(() => ({ spend: series.value.map(d => d.spend), revenue: series.value.map(d => d.revenue), conversions: series.value.map(d => d.conversions), roas: series.value.map(d => d.spend ? d.revenue / d.spend : 0) }))
function delta(key: 'spend' | 'revenue' | 'roas' | 'conversions'): number | null { return prev.value.spend <= 0 ? null : pctChange(cur.value[key], prev.value[key]) }
function funnelWidth(v: number): number { return Math.max(2, funnel.value[0].value > 0 ? (v / funnel.value[0].value) * 100 : 0) }
function tipIcon(tone: Tip['tone']): unknown { return tone === 'opportunity' ? ICONS.TrendCharts : tone === 'warning' ? ICONS.Warning : ICONS.InfoFilled }
function goChannel(key: ChannelKey): void { router.push({ name: 'campaigns', query: { channel: key } }) }
function openDrawer(id: string): void { drawerId.value = id; drawerOpen.value = true }
function exportInsights(): void {
  const columns = [
    { key: 'label', title: '渠道', value: (r: typeof channels.value[number]) => r.label },
    { key: 'active', title: '在投计划数', value: (r: typeof channels.value[number]) => r.activeCount },
    { key: 'spend', title: '消耗(USD)', value: (r: typeof channels.value[number]) => Math.round(r.spend * 100) / 100 },
    { key: 'share', title: '消耗占比', value: (r: typeof channels.value[number]) => (r.share * 100).toFixed(1) + '%' },
    { key: 'revenue', title: '归因收入(USD)', value: (r: typeof channels.value[number]) => Math.round(r.revenue * 100) / 100 },
    { key: 'roas', title: 'ROAS', value: (r: typeof channels.value[number]) => Number(r.roas.toFixed(2)) },
    { key: 'cpa', title: 'CPA(USD)', value: (r: typeof channels.value[number]) => Number(r.cpa.toFixed(2)) },
    { key: 'conversions', title: '转化次数', value: (r: typeof channels.value[number]) => Math.round(r.conversions) }
  ]
  downloadCsv(`adpilot-channel-insights-${period.value.start}-to-${period.value.end}.csv`, toCsv(columns, channels.value))
  ElMessage.success('渠道洞察报表已导出')
}
void ChannelBreakdown
</script>

<style scoped lang="scss">
.period-seg { height: 38px; }
.mono-note { display: inline-block; margin-left: 10px; font-family: var(--font-num); font-size: 11.5px; color: var(--text-3); }
.metric-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-bottom: 14px; }
.micro-strip { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); padding: 14px 20px; margin-bottom: 16px; }
.micro-strip > div { display: flex; flex-direction: column; gap: 4px; padding: 0 14px; border-left: 1px solid #eef2f7; min-width: 0; }
.micro-strip > div:first-child { border-left: 0; padding-left: 0; }
.micro-strip span { font-size: 11px; color: var(--text-3); white-space: nowrap; }
.micro-strip b { font-size: 15px; font-weight: 750; color: var(--text); white-space: nowrap; }
.ins-grid { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); gap: 16px; margin-bottom: 16px; align-items: stretch; }
.trend-card { min-width: 0; }
.chart-body { padding-top: 4px; }
.funnel { display: flex; flex-direction: column; gap: 15px; padding-top: 4px; }
.fn-label { display: flex; justify-content: space-between; gap: 10px; align-items: baseline; margin-bottom: 6px; font-size: 12px; color: var(--text-2); }
.fn-label b { font-size: 14px; font-weight: 750; color: var(--text); }
.fn-bar { height: 12px; border-radius: 7px; background: #f0f3f8; overflow: hidden; }
.fn-bar i { display: block; height: 100%; border-radius: 7px; opacity: .88; transition: width .5s cubic-bezier(.2,.8,.25,1); }
.fn-foot { display: flex; justify-content: space-between; gap: 8px; margin-top: 5px; font-size: 10.8px; color: var(--text-3); }
.funnel-summary { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 18px; padding-top: 14px; border-top: 1px solid #eef2f7; }
.funnel-summary > div { display: flex; flex-direction: column; gap: 3px; background: #f8fafc; border-radius: 10px; padding: 10px 12px; }
.funnel-summary span { font-size: 11px; color: var(--text-3); }
.funnel-summary b { font-size: 16px; font-weight: 750; color: var(--text); }
.ins-two { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); gap: 16px; margin-bottom: 16px; align-items: start; }
.ins-two.bottom { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); margin-bottom: 0; }
.link-more { display: inline-flex; align-items: center; gap: 3px; font-size: 11.5px; font-weight: 650; color: var(--brand); white-space: nowrap; }
.link-more svg { width: 11px; height: 11px; }
.table-scroll { overflow-x: auto; }
.ins-table { width: 100%; border-collapse: collapse; min-width: 660px; }
.ins-table th { text-align: left; font-size: 11px; font-weight: 650; color: var(--text-3); padding: 10px 14px; background: #fafbfd; border-top: 1px solid #eef2f7; border-bottom: 1px solid #eef2f7; white-space: nowrap; }
.ins-table td { padding: 12px 14px; font-size: 12px; color: var(--text-2); border-bottom: 1px solid #f0f3f8; white-space: nowrap; }
.ins-table tr:last-child td { border-bottom: 0; }
.ins-table tbody tr { cursor: pointer; transition: background .15s ease; }
.ins-table tbody tr:hover { background: #f8faff; }
.ta-r { text-align: right !important; }
.ins-table td.ta-r.num { font-family: var(--font-num); font-weight: 650; color: var(--text); }
.it-name { display: flex; align-items: center; gap: 9px; }
.it-name span { display: flex; flex-direction: column; gap: 2px; }
.it-name b { font-size: 12.2px; font-weight: 650; color: var(--text); }
.it-name em { font-style: normal; font-size: 10.5px; color: var(--text-3); }
.share-cell { display: inline-flex; align-items: center; gap: 7px; justify-content: flex-end; }
.share-cell .bar { width: 52px; height: 5px; }
.share-cell span { font-family: var(--font-num); font-size: 11px; color: var(--text-2); min-width: 36px; }
.good { color: #0c8c6e !important; }
.warn { color: #b86b07 !important; }
.row-arrow { display: inline-flex; color: var(--text-3); }
.row-arrow svg { width: 13px; height: 13px; }
.region-roas { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 14px; padding-top: 12px; border-top: 1px solid #eef2f7; }
.region-roas > div { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; border-radius: 9px; background: #f8fafc; font-size: 11.5px; color: var(--text-2); }
.region-roas span { display: inline-flex; align-items: center; gap: 5px; }
.region-roas i { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }
.region-roas b { font-size: 13px; font-weight: 700; color: var(--text); }
.rank-list { padding: 4px 16px 14px; }
.rank-row { position: relative; display: flex; align-items: center; gap: 9px; width: 100%; text-align: left; border: 0; background: transparent; padding: 11px 4px 13px; border-bottom: 1px solid #f0f3f8; cursor: pointer; }
.rank-row:last-child { border-bottom: 0; }
.rank-row:hover { background: #f8faff; }
.rank-no { width: 20px; text-align: center; font-family: var(--font-num); font-size: 12px; font-weight: 750; color: var(--text-3); flex: none; }
.rank-no.top { color: var(--brand); }
.rank-name { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.rank-name b { font-size: 12.5px; font-weight: 650; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rank-name em { font-style: normal; font-size: 10.8px; color: var(--text-3); }
.rank-fig { display: flex; flex-direction: column; text-align: right; gap: 2px; flex: none; }
.rank-fig b { font-size: 12.5px; color: var(--text); font-weight: 700; }
.rank-fig em { font-style: normal; font-size: 10.5px; color: var(--text-3); }
.rank-bar { position: absolute; left: 67px; right: 130px; bottom: 5px; height: 2px; background: #f0f3f8; border-radius: 2px; overflow: hidden; }
.rank-bar i { display: block; height: 100%; background: #bcd1fb; border-radius: 2px; }
.tips-card .tips-list { display: flex; flex-direction: column; padding: 4px 20px 12px; }
.tip-ai { display: inline-flex; align-items: center; gap: 4px; padding: 4px 9px; border-radius: 999px; background: #f1edff; color: #5b3fd6; font-size: 11px; font-weight: 650; white-space: nowrap; }
.tip-ai svg { width: 12px; height: 12px; }
.tip-row { display: flex; align-items: flex-start; gap: 10px; width: 100%; text-align: left; border: 0; background: transparent; padding: 12px 4px; border-bottom: 1px solid #f0f3f8; cursor: pointer; }
.tip-row:hover .tip-main b { color: var(--brand-dark); }
.tip-ic { width: 29px; height: 29px; border-radius: 9px; flex: none; display: flex; align-items: center; justify-content: center; }
.tip-ic svg { width: 14px; height: 14px; }
.tip-ic.opportunity { color: #0c8c6e; background: #e6f8f1; }
.tip-ic.warning { color: #b86b07; background: #fff4df; }
.tip-ic.info { color: #2b5fe0; background: #edf2ff; }
.tip-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.tip-main b { font-size: 12.3px; font-weight: 700; color: var(--text); }
.tip-main em { font-style: normal; font-size: 11.2px; line-height: 1.62; color: var(--text-3); }
.tip-go { flex: none; display: inline-flex; align-items: center; gap: 2px; font-size: 10.8px; font-weight: 650; color: var(--brand); white-space: nowrap; padding-top: 2px; }
.tip-go svg { width: 10px; height: 10px; }
.ins-note { display: flex; gap: 5px; margin: 0 20px 16px; padding-top: 11px; border-top: 1px solid #eef2f7; font-size: 10.8px; line-height: 1.6; color: var(--text-3); }
.ins-note svg { width: 12px; height: 12px; flex: none; margin-top: 3px; }
.em-actions { display: flex; justify-content: center; margin-top: 14px; }
@media (max-width: 1250px) {
  .micro-strip { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px 0; }
  .micro-strip > div:nth-child(5) { border-left: 0; padding-left: 0; }
}
@media (max-width: 1100px) {
  .metric-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ins-grid, .ins-two, .ins-two.bottom { grid-template-columns: minmax(0, 1fr); }
  .ins-two > .card, .ins-grid > .card { min-width: 0; }
}
@media (max-width: 760px) {
  .page-actions { width: 100%; }
  .period-seg { flex: 1; }
  .period-seg button { flex: 1; padding: 0 8px; }
  .mono-note { display: block; margin: 4px 0 0; }
  .micro-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); padding: 12px 14px; gap: 12px 0; }
  .micro-strip > div { border-left: 0; padding: 0 6px 0 0; }
  .micro-strip > div:nth-child(even) { border-left: 1px solid #eef2f7; padding-left: 12px; }
  .tip-go { display: none; }
}
</style>
