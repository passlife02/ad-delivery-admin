import type { Campaign, CampaignStatus, ChannelKey, DailyStat, MetricSet, RegionKey } from '@/types'
import { CHANNELS, CHANNEL_KEYS, MARKETS, MARKET_MAP, REGIONS, REGION_LIST, regionOfMarket } from '@/data/catalog'
import { DEMO_TODAY, STATS_START } from '@/data/seed'
import { addDays, aggregateMetrics, clamp, finalizeMetrics, formatNumber, formatPercent, formatRatio, sumStats } from '@/utils/format'
import type { RouteLocationRaw } from 'vue-router'

export interface PeriodRange {
  days: number
  start: string
  end: string
  prevStart: string
  prevEnd: string
}

export function buildPeriod(days: number, end = DEMO_TODAY): PeriodRange {
  const start = addDays(end, -(days - 1))
  const prevEnd = addDays(start, -1)
  const prevStart = addDays(prevEnd, -(days - 1))
  return { days, start, end, prevStart, prevEnd }
}

export interface ChannelRow {
  key: ChannelKey
  label: string
  short: string
  color: string
  soft: string
  icon: string
  spend: number
  revenue: number
  conversions: number
  clicks: number
  impressions: number
  roas: number
  cpa: number
  ctr: number
  share: number
  activeCount: number
}

export function channelRows(campaigns: Campaign[], start: string, end: string): ChannelRow[] {
  let totalSpend = 0
  const rows = CHANNEL_KEYS.map(key => {
    const meta = CHANNELS[key]
    const list = campaigns.filter(c => c.channel === key)
    const m = aggregateMetrics(list, start, end)
    totalSpend += m.spend
    return {
      key, label: meta.label, short: meta.short, color: meta.color, soft: meta.soft, icon: meta.icon,
      spend: m.spend, revenue: m.revenue, conversions: m.conversions, clicks: m.clicks, impressions: m.impressions,
      roas: m.roas, cpa: m.cpa, ctr: m.ctr, share: 0,
      activeCount: list.filter(c => c.status === 'active').length
    }
  })
  for (const row of rows) row.share = totalSpend > 0 ? row.spend / totalSpend : 0
  return rows
}

export interface RegionRow {
  key: RegionKey
  label: string
  color: string
  spend: number
  revenue: number
  conversions: number
  markets: string[]
  share: number
}

export function regionRows(campaigns: Campaign[], start: string, end: string): RegionRow[] {
  const map = new Map<RegionKey, { spend: number; revenue: number; conversions: number; markets: Set<string> }>()
  for (const r of REGION_LIST) map.set(r.key, { spend: 0, revenue: 0, conversions: 0, markets: new Set() })
  for (const c of campaigns) {
    const stats = c.stats.filter(d => d.date >= start && d.date <= end)
    if (stats.length === 0) continue
    const perMarketSpend = stats.reduce((a, d) => a + d.spend, 0) / c.markets.length
    for (const code of c.markets) {
      const region = regionOfMarket(code)
      const agg = map.get(region)!
      for (const d of stats) {
        agg.spend += d.spend / c.markets.length
        agg.revenue += d.revenue / c.markets.length
        agg.conversions += d.conversions / c.markets.length
      }
      if (perMarketSpend >= 0) agg.markets.add(code)
    }
  }
  const list = REGION_LIST.map(r => {
    const agg = map.get(r.key)!
    return {
      key: r.key, label: r.label, color: r.color,
      spend: agg.spend, revenue: agg.revenue, conversions: agg.conversions,
      markets: Array.from(agg.markets).map(code => MARKET_MAP[code]?.flag || code),
      share: 0
    }
  })
  const total = list.reduce((a, r) => a + r.spend, 0)
  for (const r of list) r.share = total > 0 ? r.spend / total : 0
  list.sort((a, b) => b.spend - a.spend)
  return list
}

export interface Tip {
  id: string
  tone: 'opportunity' | 'warning' | 'info'
  title: string
  body: string
  action: string
  to: RouteLocationRaw
}

export function buildTips(campaigns: Campaign[]): Tip[] {
  const active = campaigns.filter(c => c.status === 'active')
  const week = buildPeriod(7)
  const withWeek = active.map(c => ({ c, s: sumStats(c, week.start, week.end) }))
  const tips: Tip[] = []
  const rows = channelRows(campaigns, week.start, week.end).filter(r => r.spend > 0)
  const best = [...rows].sort((a, b) => b.roas - a.roas)[0]
  if (best) {
    tips.push({
      id: 'best-channel', tone: 'opportunity',
      title: `${best.label} ROAS 领跑`,
      body: `近 7 天 ROAS 达到 ${formatRatio(best.roas)}，高于整体水平；可优先把新增预算向 ${best.short} 倾斜，同时观察边际成本。`,
      action: '查看渠道计划', to: { name: 'campaigns', query: { channel: best.key } }
    })
  }
  const low = withWeek
    .filter(x => x.s.spend > 0 && x.s.spend > 0 && x.s.revenue / x.s.spend < 1.2)
    .sort((a, b) => (a.s.revenue / a.s.spend) - (b.s.revenue / b.s.spend))[0]
  if (low) {
    tips.push({
      id: 'low-roas', tone: 'warning',
      title: `「${low.c.name}」效率承压`,
      body: `近 7 天 ROAS 仅 ${formatRatio(low.s.revenue / low.s.spend)}，消耗 $${formatNumber(low.s.spend)}。建议检查素材疲劳度与受众频次，必要时收紧成本上限。`,
      action: '打开计划详情', to: { name: 'campaigns', query: { q: low.c.id } }
    })
  }
  const pacing = active
    .map(c => {
      const spent = c.stats.reduce((a, d) => a + d.spend, 0)
      const totalDays = Math.max(1, Math.round((new Date(c.endDate + 'T00:00:00').getTime() - new Date(c.startDate + 'T00:00:00').getTime()) / 86400000) + 1)
      const elapsed = clamp(Math.round((new Date(DEMO_TODAY + 'T00:00:00').getTime() - new Date(c.startDate + 'T00:00:00').getTime()) / 86400000) + 1, 0, totalDays)
      return { c, spent, ratio: spent / c.totalBudget, timeRatio: elapsed / totalDays }
    })
    .filter(x => x.ratio > x.timeRatio + 0.12 && x.ratio < 1)
    .sort((a, b) => (b.ratio - b.timeRatio) - (a.ratio - a.timeRatio))[0]
  if (pacing) {
    tips.push({
      id: 'pacing', tone: 'warning',
      title: '预算消耗快于投放节奏',
      body: `「${pacing.c.name}」已消耗总预算的 ${(pacing.ratio * 100).toFixed(0)}%，进度略快。可按日预算上限复核，避免提前停止投放。`,
      action: '去调整预算', to: { name: 'campaign-edit', params: { id: pacing.c.id } }
    })
  }
  const drafts = campaigns.filter(c => c.status === 'draft')
  if (drafts.length > 0) {
    tips.push({
      id: 'draft', tone: 'info',
      title: `${drafts.length} 个草稿等待发布`,
      body: `「${drafts[0].name}」${drafts.length > 1 ? `等 ${drafts.length} 个计划` : ''}已完成基础配置，发布后即可进入投放并开始累计数据。`,
      action: '去完善并发布', to: { name: 'campaign-edit', params: { id: drafts[0].id } }
    })
  }
  const regions = regionRows(campaigns, week.start, week.end).filter(r => r.spend > 0)
  if (regions[0]) {
    tips.push({
      id: 'region', tone: 'opportunity',
      title: `${regions[0].label}是本周消耗主力`,
      body: `贡献了 ${(regions[0].share * 100).toFixed(1)}% 的投放消耗，覆盖 ${regions[0].markets.length} 个市场。可结合区域 ROAS 决定是否加码。`,
      action: '查看区域洞察', to: { name: 'insights' }
    })
  }
  return tips.slice(0, 4)
}

export function funnelData(metrics: MetricSet): Array<{ label: string; value: number; display: string; rate?: string; color: string }> {
  return [
    { label: '广告展示', value: metrics.impressions, display: metrics.impressions >= 10000 ? (metrics.impressions / 10000).toFixed(1) + ' 万' : formatNumber(metrics.impressions), color: '#2f5bff' },
    { label: '有效点击', value: metrics.clicks, display: formatNumber(metrics.clicks), rate: `CTR ${formatPercent(metrics.ctr)}`, color: '#7c5cff' },
    { label: '转化完成', value: metrics.conversions, display: formatNumber(metrics.conversions), rate: `CVR ${formatPercent(metrics.cvr)}`, color: '#0ea5a3' }
  ]
}

export function peakCampaigns(campaigns: Campaign[], start: string, end: string): Array<{ campaign: Campaign; spend: number; revenue: number; roas: number; conversions: number }> {
  return campaigns
    .filter(c => c.status !== 'draft')
    .map(c => {
      const s = sumStats(c, start, end)
      return { campaign: c, spend: s.spend, revenue: s.revenue, conversions: s.conversions, roas: s.spend > 0 ? s.revenue / s.spend : 0 }
    })
    .filter(x => x.spend > 0)
    .sort((a, b) => b.spend - a.spend)
}

export function budgetProgress(c: Campaign): { spent: number; ratio: number; label: string } {
  const spent = c.stats.reduce((a, d) => a + d.spend, 0)
  const ratio = c.totalBudget > 0 ? spent / c.totalBudget : 0
  return { spent, ratio, label: `${(ratio * 100).toFixed(ratio > 0 && ratio < 0.1 ? 1 : 0)}%` }
}

export function lifetimeMetrics(c: Campaign): MetricSet {
  const base = { spend: 0, revenue: 0, impressions: 0, clicks: 0, conversions: 0 }
  for (const d of c.stats) {
    base.spend += d.spend; base.revenue += d.revenue; base.impressions += d.impressions
    base.clicks += d.clicks; base.conversions += d.conversions
  }
  return finalizeMetrics(base)
}

export const MARKET_GROUPS = REGION_LIST.map(r => ({ ...r, markets: MARKETS.filter(m => m.region === r.key) }))

export function statusLabel(s: CampaignStatus): string {
  return ({ active: '投放中', paused: '已暂停', draft: '草稿', ended: '已结束' } as Record<CampaignStatus, string>)[s]
}

export function resolveRegionLabel(code: string): string {
  return REGIONS[regionOfMarket(code)]?.label || ''
}

export { DEMO_TODAY, STATS_START }
