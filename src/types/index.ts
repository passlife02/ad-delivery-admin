export type ChannelKey = 'video' | 'social' | 'search' | 'display'
export type ObjectiveKey = 'awareness' | 'traffic' | 'app_installs' | 'leads' | 'conversions'
export type CampaignStatus = 'active' | 'paused' | 'draft' | 'ended'
export type BidStrategy = 'lowest_cost' | 'cost_cap' | 'bid_cap'
export type RegionKey = 'north_america' | 'europe' | 'middle_east' | 'southeast_asia' | 'latin_america' | 'east_asia'

export interface DailyStat {
  date: string
  impressions: number
  clicks: number
  conversions: number
  spend: number
  revenue: number
}

export interface Campaign {
  id: string
  name: string
  status: CampaignStatus
  channel: ChannelKey
  objective: ObjectiveKey
  markets: string[]
  languages: string[]
  dailyBudget: number
  totalBudget: number
  bidStrategy: BidStrategy
  bid: number
  startDate: string
  endDate: string
  ageMin: number
  ageMax: number
  genders: string[]
  devices: string[]
  interests: string[]
  placements: string[]
  headline: string
  primaryText: string
  cta: string
  destinationUrl: string
  createdAt: string
  updatedAt: string
  stats: DailyStat[]
}

export interface CampaignDraft {
  name: string
  channel: ChannelKey
  objective: ObjectiveKey
  markets: string[]
  languages: string[]
  dailyBudget: number
  totalBudget: number
  bidStrategy: BidStrategy
  bid: number
  startDate: string
  endDate: string
  ageMin: number
  ageMax: number
  genders: string[]
  devices: string[]
  interests: string[]
  placements: string[]
  headline: string
  primaryText: string
  cta: string
  destinationUrl: string
}

export interface MetricSet {
  spend: number
  revenue: number
  impressions: number
  clicks: number
  conversions: number
  ctr: number
  cvr: number
  roas: number
  cpc: number
  cpa: number
  cpm: number
}

export interface MetricDelta {
  key: keyof MetricSet
  label: string
  value: number
  previous: number
  format: 'money' | 'number' | 'percent' | 'ratio' | 'ctr'
  delta: number
  positive: boolean
  note: string
  color: string
  icon: string
}
