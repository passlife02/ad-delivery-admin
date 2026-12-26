import type { Campaign, DailyStat, MetricSet } from '@/types'

export const EMPTY_METRICS: MetricSet = {
  spend: 0, revenue: 0, impressions: 0, clicks: 0, conversions: 0,
  ctr: 0, cvr: 0, roas: 0, cpc: 0, cpa: 0, cpm: 0
}

export function round(value: number, digits = 2): number {
  const p = Math.pow(10, digits)
  return Math.round((value + Number.EPSILON) * p) / p
}

export function compactNumber(value: number, digits = 1): string {
  const abs = Math.abs(value)
  if (abs >= 1e9) return (value / 1e9).toFixed(digits) + 'B'
  if (abs >= 1e6) return (value / 1e6).toFixed(digits) + 'M'
  if (abs >= 1e3) return (value / 1e3).toFixed(digits) + 'k'
  return String(Math.round(value))
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(value || 0))
}

export function formatMoney(value: number, digits = 0): string {
  const v = Number.isFinite(value) ? value : 0
  return '$' + new Intl.NumberFormat('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(v)
}

export function formatMoneyCompact(value: number): string {
  return '$' + compactNumber(value, value >= 100000 ? 1 : 1)
}

export function formatPercent(value: number, digits = 2): string {
  return (value * 100).toFixed(digits) + '%'
}

export function formatRatio(value: number, digits = 2): string {
  return value.toFixed(digits) + 'x'
}

export function formatSignedPercent(value: number): string {
  const sign = value > 0 ? '+' : ''
  return sign + (value * 100).toFixed(1) + '%'
}

export function formatDateTime(iso: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

export function shortDate(date: string): string {
  return date ? date.slice(5) : '—'
}

export function daysBetween(start: string, end: string): number {
  const a = new Date(start + 'T00:00:00').getTime()
  const b = new Date(end + 'T00:00:00').getTime()
  if (Number.isNaN(a) || Number.isNaN(b)) return 0
  return Math.max(1, Math.round((b - a) / 86400000) + 1)
}

export function todayISO(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function addDays(date: string, days: number): string {
  const d = new Date(date + 'T00:00:00')
  d.setDate(d.getDate() + days)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function dateRange(end: string, days: number): [string, string] {
  return [addDays(end, -(days - 1)), end]
}

export function inRange(date: string, start: string, end: string): boolean {
  return date >= start && date <= end
}

/** Sum daily rows for a campaign between two ISO dates (inclusive). */
export function sumStats(campaign: Campaign, start: string, end: string): Omit<MetricSet, 'ctr' | 'cvr' | 'roas' | 'cpc' | 'cpa' | 'cpm'> {
  let spend = 0, revenue = 0, impressions = 0, clicks = 0, conversions = 0
  for (const d of campaign.stats) {
    if (d.date >= start && d.date <= end) {
      spend += d.spend
      revenue += d.revenue
      impressions += d.impressions
      clicks += d.clicks
      conversions += d.conversions
    }
  }
  return { spend, revenue, impressions, clicks, conversions }
}

export function finalizeMetrics(base: Pick<MetricSet, 'spend' | 'revenue' | 'impressions' | 'clicks' | 'conversions'>): MetricSet {
  const { spend, revenue, impressions, clicks, conversions } = base
  return {
    spend, revenue, impressions, clicks, conversions,
    ctr: impressions > 0 ? clicks / impressions : 0,
    cvr: clicks > 0 ? conversions / clicks : 0,
    roas: spend > 0 ? revenue / spend : 0,
    cpc: clicks > 0 ? spend / clicks : 0,
    cpa: conversions > 0 ? spend / conversions : 0,
    cpm: impressions > 0 ? (spend / impressions) * 1000 : 0
  }
}

export function aggregateMetrics(campaigns: Campaign[], start: string, end: string): MetricSet {
  const t = { spend: 0, revenue: 0, impressions: 0, clicks: 0, conversions: 0 }
  for (const c of campaigns) {
    const s = sumStats(c, start, end)
    t.spend += s.spend
    t.revenue += s.revenue
    t.impressions += s.impressions
    t.clicks += s.clicks
    t.conversions += s.conversions
  }
  return finalizeMetrics(t)
}

/** Daily totals for charting, padded so the x-axis always has `days` points. */
export function dailySeries(campaigns: Campaign[], start: string, end: string): Array<DailyStat> {
  const map = new Map<string, DailyStat>()
  let cursor = start
  while (cursor <= end) {
    map.set(cursor, { date: cursor, impressions: 0, clicks: 0, conversions: 0, spend: 0, revenue: 0 })
    cursor = addDays(cursor, 1)
  }
  for (const c of campaigns) {
    for (const d of c.stats) {
      if (d.date >= start && d.date <= end) {
        const row = map.get(d.date)!
        row.impressions += d.impressions
        row.clicks += d.clicks
        row.conversions += d.conversions
        row.spend += d.spend
        row.revenue += d.revenue
      }
    }
  }
  return Array.from(map.values())
}

export function pctChange(current: number, previous: number): number {
  if (!previous) return current > 0 ? 1 : 0
  return (current - previous) / Math.abs(previous)
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}
