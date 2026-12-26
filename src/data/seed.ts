import type { BidStrategy, Campaign, CampaignStatus, ChannelKey, DailyStat, ObjectiveKey } from '@/types'
import { CHANNELS, MARKET_MAP } from './catalog'
import { addDays, clamp, round } from '@/utils/format'

export const DEMO_TODAY = '2026-12-25'
export const STATS_START = '2026-10-27'
export const STATS_DAYS = 60

interface SeedSpec {
  id: string
  name: string
  status: CampaignStatus
  channel: ChannelKey
  objective: ObjectiveKey
  markets: string[]
  dailyBudget: number
  totalBudget: number
  bidStrategy: BidStrategy
  bid: number
  startDate: string
  endDate: string
  headline: string
  primaryText: string
  cta: string
  interests?: string[]
  placements?: string[]
  genders?: string[]
  devices?: string[]
  ageMin?: number
  ageMax?: number
  quality: number
  touch?: string
}

const DEFAULT_INTERESTS = ['美妆个护', '时尚穿搭', '家居生活', '3C 数码']
const DEFAULT_PLACEMENTS: Record<ChannelKey, string[]> = {
  video: ['沉浸式竖屏', '信息流'],
  social: ['信息流', '搜索结果页'],
  search: ['搜索结果页'],
  display: ['侧边栏横幅', '信息流']
}

const SPECS: SeedSpec[] = [
  {
    id: 'cmp_1001', name: 'GlowSkin 防晒乳｜欧美拉新', status: 'active', channel: 'video', objective: 'conversions',
    markets: ['US', 'GB', 'DE'], dailyBudget: 4600, totalBudget: 420000, bidStrategy: 'cost_cap', bid: 22,
    startDate: '2026-10-08', endDate: '2026-12-31', quality: 1.38,
    headline: 'Summer, but make it glow.', primaryText: 'SPF50+ 轻薄防晒乳，清爽不搓泥。海外达人同款，限时首单 8 折。',
    cta: '立即购买', interests: ['美妆个护', '时尚穿搭', '旅行出行'], genders: ['女性'], ageMin: 18, ageMax: 44
  },
  {
    id: 'cmp_1002', name: 'LumiCase 磁吸充电宝｜中东转化', status: 'active', channel: 'search', objective: 'conversions',
    markets: ['AE', 'SA'], dailyBudget: 2800, totalBudget: 240000, bidStrategy: 'bid_cap', bid: 0.85,
    startDate: '2026-11-02', endDate: '2027-01-15', quality: 1.16,
    headline: '磁吸秒充，出行不断电', primaryText: '10000mAh 磁吸无线充电宝，轻薄卡片设计，兼容 iPhone / Android 主流机型。',
    cta: '立即购买', interests: ['3C 数码', '旅行出行', '游戏动漫'], placements: ['搜索结果页'], devices: ['移动端 iOS', '移动端 Android'], ageMin: 20, ageMax: 49
  },
  {
    id: 'cmp_1003', name: 'ByteNote 效率笔记｜北美拉新', status: 'active', channel: 'video', objective: 'app_installs',
    markets: ['US', 'CA'], dailyBudget: 5200, totalBudget: 520000, bidStrategy: 'lowest_cost', bid: 3.2,
    startDate: '2026-09-20', endDate: '2026-12-31', quality: 0.94,
    headline: 'Think it. Note it. Done.', primaryText: '把会议纪要、灵感和待办放进同一个工作台。免费下载，30 秒上手 AI 摘要。',
    cta: '立即下载', interests: ['3C 数码', '教育培训', '金融理财'], placements: ['沉浸式竖屏', '信息流'], genders: ['全部'], devices: ['移动端 iOS', '移动端 Android'], ageMin: 22, ageMax: 49
  },
  {
    id: 'cmp_1004', name: 'Aurora Home 香薰机｜欧洲品牌季', status: 'active', channel: 'video', objective: 'awareness',
    markets: ['GB', 'DE', 'FR'], dailyBudget: 3600, totalBudget: 220000, bidStrategy: 'lowest_cost', bid: 4.8,
    startDate: '2026-11-10', endDate: '2027-01-05', quality: 0.72,
    headline: '把呼吸，还给森林', primaryText: '冷雾香薰机 × 冬季限定雪松香。让每一个加班的夜晚，都有一片自己的森林。',
    cta: '了解更多', interests: ['家居生活', '美妆个护', '宠物生活'], placements: ['沉浸式竖屏', '开屏'], genders: ['全部'], ageMin: 25, ageMax: 54
  },
  {
    id: 'cmp_1005', name: 'PetJoy 冻干零食｜东南亚转化', status: 'active', channel: 'social', objective: 'conversions',
    markets: ['SG', 'ID', 'TH'], dailyBudget: 2100, totalBudget: 180000, bidStrategy: 'cost_cap', bid: 6.5,
    startDate: '2026-10-15', endDate: '2026-12-31', quality: 1.46,
    headline: '主子挑食？试试这个', primaryText: '98% 鲜肉冻干，0 谷物添加。挑食猫狗也爱不释口，今日下单享第二件半价。',
    cta: '立即购买', interests: ['宠物生活', '美食烹饪', '家居生活'], placements: ['信息流'], genders: ['全部'], ageMin: 18, ageMax: 44
  },
  {
    id: 'cmp_1006', name: 'Solis 旅行套装｜拉美访问', status: 'paused', channel: 'social', objective: 'traffic',
    markets: ['BR', 'MX'], dailyBudget: 1500, totalBudget: 130000, bidStrategy: 'lowest_cost', bid: 0.42,
    startDate: '2026-10-01', endDate: '2026-12-20', quality: 0.84,
    headline: '打包好，就出发', primaryText: '六件套旅行收纳，从此告别行李超重。探索南美夏日限定配色。',
    cta: '了解更多', interests: ['旅行出行', '时尚穿搭', '家居生活'], placements: ['信息流'], ageMin: 20, ageMax: 44
  },
  {
    id: 'cmp_1007', name: 'ByteNote 效率笔记｜日本搜索', status: 'active', channel: 'search', objective: 'app_installs',
    markets: ['JP'], dailyBudget: 2400, totalBudget: 140000, bidStrategy: 'bid_cap', bid: 1.15,
    startDate: '2026-11-05', endDate: '2026-12-31', quality: 1.28,
    headline: 'メモを、もっと賢く。', primaryText: '会議メモもアイデアも一つの場所に。AI が要点を自動で整理します。',
    cta: '立即下载', interests: ['3C 数码', '教育培训'], placements: ['搜索结果页'], devices: ['移动端 iOS', '移动端 Android'], ageMin: 22, ageMax: 49
  },
  {
    id: 'cmp_1008', name: 'NexaWatch 运动手表｜欧洲发布', status: 'active', channel: 'video', objective: 'awareness',
    markets: ['GB', 'DE', 'FR'], dailyBudget: 5500, totalBudget: 350000, bidStrategy: 'lowest_cost', bid: 5.6,
    startDate: '2026-12-01', endDate: '2027-01-31', quality: 0.98,
    headline: 'Train smarter. Recover better.', primaryText: '双频 GPS、14 天续航、全天候心率监测。首发期间预约，赠定制表带。',
    cta: '了解更多', interests: ['运动健身', '3C 数码', '旅行出行'], placements: ['沉浸式竖屏', '开屏'], genders: ['全部'], ageMin: 20, ageMax: 49
  },
  {
    id: 'cmp_1009', name: 'GlowSkin 精华｜北美搜索承接', status: 'paused', channel: 'search', objective: 'conversions',
    markets: ['US', 'CA'], dailyBudget: 3200, totalBudget: 260000, bidStrategy: 'cost_cap', bid: 0.68,
    startDate: '2026-09-10', endDate: '2026-11-28', quality: 1.18,
    headline: '28 天焕亮计划', primaryText: '烟酰胺 + 传明酸双通路精华，针对暗沉与痘印。搜索专享首单礼盒。',
    cta: '立即购买', interests: ['美妆个护', '时尚穿搭', '生活方式'], placements: ['搜索结果页'], genders: ['女性'], ageMin: 20, ageMax: 49
  },
  {
    id: 'cmp_1010', name: 'CasaLuz 智能灯带｜欧洲展示再营销', status: 'active', channel: 'display', objective: 'traffic',
    markets: ['DE', 'FR'], dailyBudget: 1200, totalBudget: 60000, bidStrategy: 'lowest_cost', bid: 0.26,
    startDate: '2026-11-15', endDate: '2026-12-31', quality: 0.7,
    headline: '一秒点亮居家氛围', primaryText: '1600 万色智能灯带，App / 语音双控制。老客加购，第二套 7 折。',
    cta: '了解更多', interests: ['家居生活', '3C 数码', '游戏动漫'], placements: ['侧边栏横幅', '信息流'], genders: ['全部'], ageMin: 18, ageMax: 44
  },
  {
    id: 'cmp_1011', name: 'PeakFuel 能量棒｜北美展示扩量', status: 'active', channel: 'display', objective: 'conversions',
    markets: ['US'], dailyBudget: 1800, totalBudget: 140000, bidStrategy: 'cost_cap', bid: 14,
    startDate: '2026-10-20', endDate: '2026-12-31', quality: 0.62,
    headline: 'Clean energy, real food.', primaryText: '12g 植物蛋白，低糖不粘牙。健身前后来一根，满 $35 包邮。',
    cta: '立即购买', interests: ['运动健身', '美食烹饪', '时尚穿搭'], placements: ['侧边栏横幅', '信息流'], genders: ['全部'], ageMin: 18, ageMax: 44
  },
  {
    id: 'cmp_1012', name: 'ByteNote 团队版｜中东拉新', status: 'draft', channel: 'video', objective: 'app_installs',
    markets: ['AE', 'SA'], dailyBudget: 3200, totalBudget: 210000, bidStrategy: 'lowest_cost', bid: 3.0,
    startDate: '2026-12-26', endDate: '2027-02-28', quality: 0.9,
    headline: 'Your team’s second brain.', primaryText: '多人协作、实时同步、智能纪要。团队版 14 天免费试用，随时取消。',
    cta: '免费试用', interests: ['3C 数码', '教育培训', '金融理财'], placements: ['沉浸式竖屏', '信息流'], genders: ['全部'], devices: ['移动端 iOS', '移动端 Android', '桌面端'], ageMin: 22, ageMax: 49
  },
  {
    id: 'cmp_1013', name: 'Kawaii Mug 马克杯｜日本社媒测试', status: 'ended', channel: 'social', objective: 'traffic',
    markets: ['JP'], dailyBudget: 900, totalBudget: 45000, bidStrategy: 'lowest_cost', bid: 0.35,
    startDate: '2026-10-01', endDate: '2026-11-15', quality: 0.82,
    headline: '毎日に、ちいさな幸せ。', primaryText: '招き猫马克杯新色入荷。握着温热的咖啡，把好运也一起捧在手心。',
    cta: '了解更多', interests: ['家居生活', '游戏动漫', '美食烹饪'], placements: ['信息流'], genders: ['全部'], ageMin: 18, ageMax: 34, touch: '2026-11-16T09:24:00+08:00'
  },
  {
    id: 'cmp_1014', name: 'AeroFit 瑜伽裤｜北美网红同款', status: 'active', channel: 'social', objective: 'conversions',
    markets: ['US', 'CA'], dailyBudget: 3900, totalBudget: 220000, bidStrategy: 'cost_cap', bid: 11.5,
    startDate: '2026-11-18', endDate: '2027-01-10', quality: 1.5,
    headline: 'Buttery soft. Zero slip.', primaryText: '裸感高腰瑜伽裤，深蹲不卷边。TikTok 达人同款，今天下单享 7 折。',
    cta: '立即购买', interests: ['运动健身', '时尚穿搭', '美妆个护'], placements: ['信息流'], genders: ['女性'], ageMin: 18, ageMax: 34
  },
  {
    id: 'cmp_1015', name: 'LumiCase 磁吸充电宝｜东南亚拉新', status: 'paused', channel: 'video', objective: 'app_installs',
    markets: ['ID', 'TH', 'VN'], dailyBudget: 1700, totalBudget: 90000, bidStrategy: 'lowest_cost', bid: 1.8,
    startDate: '2026-10-25', endDate: '2026-12-15', quality: 0.9,
    headline: 'Power on the go.', primaryText: '出门在外，一贴即充。LumiCase 轻薄磁吸电源，东南亚限时首发价。',
    cta: '立即下载', interests: ['3C 数码', '旅行出行', '时尚穿搭'], placements: ['沉浸式竖屏', '信息流'], ageMin: 18, ageMax: 39
  },
  {
    id: 'cmp_1016', name: 'Aurora Home 香薰机｜韩国搜索', status: 'active', channel: 'search', objective: 'conversions',
    markets: ['KR'], dailyBudget: 2200, totalBudget: 100000, bidStrategy: 'bid_cap', bid: 0.62,
    startDate: '2026-11-20', endDate: '2026-12-31', quality: 1.34,
    headline: '향기로 채우는 하루', primaryText: '초미세 안개 아로마 디퓨저. 2만원 이상 구매 시 무료배송, 오늘의 특가.',
    cta: '立即购买', interests: ['家居生活', '美妆个护', '宠物生活'], placements: ['搜索结果页'], genders: ['女性'], ageMin: 25, ageMax: 54
  },
  {
    id: 'cmp_1017', name: 'Solstice 太阳镜｜拉美展示引流', status: 'ended', channel: 'display', objective: 'traffic',
    markets: ['BR', 'MX'], dailyBudget: 800, totalBudget: 50000, bidStrategy: 'lowest_cost', bid: 0.22,
    startDate: '2026-09-01', endDate: '2026-10-31', quality: 0.98,
    headline: 'Golden hour, every hour.', primaryText: '偏光 UV400 复古太阳镜，轻量 TR90 镜框。夏季系列现已上线。',
    cta: '了解更多', interests: ['时尚穿搭', '旅行出行', '运动健身'], placements: ['侧边栏横幅', '信息流'], genders: ['全部'], ageMin: 18, ageMax: 39, touch: '2026-11-01T10:05:00+08:00'
  },
  {
    id: 'cmp_1018', name: 'CasaLuz 智能灯带｜北美新品筹备', status: 'draft', channel: 'video', objective: 'awareness',
    markets: ['US', 'CA'], dailyBudget: 2800, totalBudget: 160000, bidStrategy: 'lowest_cost', bid: 5.0,
    startDate: '2027-01-04', endDate: '2027-02-28', quality: 0.9,
    headline: 'Set the mood. Instantly.', primaryText: '全彩智能灯带，音乐律动同步。北美新品首发预告，敬请期待。',
    cta: '了解更多', interests: ['家居生活', '3C 数码', '游戏动漫'], placements: ['沉浸式竖屏', '开屏'], genders: ['全部'], ageMin: 18, ageMax: 44
  }
]

// deterministic PRNG (mulberry32)
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return function (): number {
    a |= 0
    a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashString(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const OBJECTIVE_REVENUE_WEIGHT: Record<ObjectiveKey, number> = {
  awareness: 0.28, traffic: 0.55, app_installs: 0.5, leads: 0.95, conversions: 1
}

export function makeStats(spec: Pick<SeedSpec, 'id' | 'status' | 'channel' | 'objective' | 'markets' | 'dailyBudget' | 'startDate' | 'endDate' | 'quality'>, seedIndex: number): DailyStat[] {
  if (spec.status === 'draft') return []
  const meta = CHANNELS[spec.channel]
  const rnd = mulberry32(hashString(spec.id) ^ (0x9e3779b9 + seedIndex * 7919))
  const from = spec.startDate > STATS_START ? spec.startDate : STATS_START
  const to = spec.endDate < DEMO_TODAY ? spec.endDate : DEMO_TODAY
  const rows: DailyStat[] = []
  const totalDays = Math.max(1, Math.round((new Date(spec.endDate + 'T00:00:00').getTime() - new Date(spec.startDate + 'T00:00:00').getTime()) / 86400000) + 1)
  let date = from
  while (date <= to) {
    const dayIndex = Math.round((new Date(date + 'T00:00:00').getTime() - new Date(spec.startDate + 'T00:00:00').getTime()) / 86400000)
    const progress = clamp(dayIndex / Math.max(1, totalDays - 1), 0, 1)
    const weekday = new Date(date + 'T00:00:00').getDay()
    const weekend = weekday === 0 || weekday === 6 ? 1.04 : 1
    const ramp = Math.min(1, 0.58 + dayIndex / 8 * 0.42)
    const trend = 1 + (progress - 0.45) * 0.28 * (spec.quality - 0.7)
    const noise = 0.88 + rnd() * 0.24
    const spend = round(spec.dailyBudget * ramp * noise * (0.92 + progress * 0.12), 2)
    const impressions = Math.max(1000, Math.round(spend / meta.cpm * 1000 * (0.9 + rnd() * 0.2)))
    const ctr = meta.ctr * (0.86 + rnd() * 0.28) * (0.9 + spec.quality * 0.12) * weekend
    const clicks = Math.max(1, Math.round(impressions * ctr))
    const cvr = meta.cvr * (0.82 + rnd() * 0.36) * Math.pow(spec.quality, 1.35) * trend
    const conversions = Math.max(0, Math.round(clicks * cvr))
    const aov = meta.aov * OBJECTIVE_REVENUE_WEIGHT[spec.objective] * (0.9 + rnd() * 0.2) * (0.94 + progress * 0.12)
    const revenue = round(conversions * aov * (0.92 + rnd() * 0.16), 2)
    rows.push({ date, impressions, clicks, conversions, spend, revenue })
    date = addDays(date, 1)
  }
  return rows
}

export function buildSeedCampaigns(): Campaign[] {
  return SPECS.map((spec, index) => {
    const languages = Array.from(new Set(spec.markets.map(code => MARKET_MAP[code]?.language).filter(Boolean)))
    const base: Campaign = {
      id: spec.id,
      name: spec.name,
      status: spec.status,
      channel: spec.channel,
      objective: spec.objective,
      markets: spec.markets,
      languages,
      dailyBudget: spec.dailyBudget,
      totalBudget: spec.totalBudget,
      bidStrategy: spec.bidStrategy,
      bid: spec.bid,
      startDate: spec.startDate,
      endDate: spec.endDate,
      ageMin: spec.ageMin ?? 18,
      ageMax: spec.ageMax ?? 44,
      genders: spec.genders ?? ['全部'],
      devices: spec.devices ?? ['移动端 iOS', '移动端 Android'],
      interests: spec.interests ?? DEFAULT_INTERESTS,
      placements: spec.placements ?? DEFAULT_PLACEMENTS[spec.channel],
      headline: spec.headline,
      primaryText: spec.primaryText,
      cta: spec.cta,
      destinationUrl: `https://brand.example.com/campaigns/${spec.id}`,
      createdAt: `${spec.startDate}T09:00:00+08:00`,
      updatedAt: spec.touch ?? `2026-12-${String(18 + (index % 8)).padStart(2, '0')}T${String(9 + (index % 9)).padStart(2, '0')}:${String((index * 13) % 60).padStart(2, '0')}:00+08:00`,
      stats: makeStats(spec, index)
    }
    return base
  })
}

export function simulateStatsForCampaign(campaign: Campaign): DailyStat[] {
  if (campaign.status === 'draft' || campaign.status === 'ended') return []
  const totalDays = Math.max(1, Math.round((new Date(campaign.endDate + 'T00:00:00').getTime() - new Date(campaign.startDate + 'T00:00:00').getTime()) / 86400000) + 1)
  const dailyBudget = Math.max(1, Math.round(campaign.totalBudget / totalDays))
  return makeStats({
    id: campaign.id, status: campaign.status, channel: campaign.channel, objective: campaign.objective,
    markets: campaign.markets, dailyBudget, startDate: campaign.startDate, endDate: campaign.endDate, quality: 0.92
  }, 3)
}

export const DEMO_START = STATS_START
export const DEMO_END = DEMO_TODAY
