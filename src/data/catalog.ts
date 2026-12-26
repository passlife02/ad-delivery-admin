import type { BidStrategy, CampaignStatus, ChannelKey, ObjectiveKey, RegionKey } from '@/types'

export interface ChannelMeta {
  label: string
  short: string
  description: string
  color: string
  soft: string
  icon: string
  cpm: number
  ctr: number
  cvr: number
  aov: number
}

export const CHANNELS: Record<ChannelKey, ChannelMeta> = {
  video: {
    label: '短视频信息流', short: 'Video', description: '沉浸式竖屏与原生信息流，适合品牌放大与爆品转化',
    color: '#2f5bff', soft: '#edf2ff', icon: 'VideoCamera', cpm: 8.2, ctr: 0.015, cvr: 0.028, aov: 58
  },
  social: {
    label: '社交互动广告', short: 'Social', description: '以兴趣与相似人群为起点的互动式广告',
    color: '#7c5cff', soft: '#f1edff', icon: 'ChatDotRound', cpm: 5.2, ctr: 0.0105, cvr: 0.025, aov: 52
  },
  search: {
    label: '搜索推广', short: 'Search', description: '承接高意图搜索词，打穿决策临门一脚',
    color: '#0ea5a3', soft: '#e6f8f6', icon: 'Search', cpm: 24, ctr: 0.045, cvr: 0.045, aov: 38
  },
  display: {
    label: '展示广告网络', short: 'Display', description: '跨应用与网站的程序化展示，低成本覆盖',
    color: '#f59e0b', soft: '#fff6e5', icon: 'PictureRounded', cpm: 2.8, ctr: 0.0052, cvr: 0.019, aov: 44
  }
}
export const CHANNEL_KEYS: ChannelKey[] = ['video', 'social', 'search', 'display']

export interface ObjectiveMeta {
  label: string
  short: string
  description: string
  icon: string
}
export const OBJECTIVES: Record<ObjectiveKey, ObjectiveMeta> = {
  awareness: { label: '品牌认知', short: '认知', description: '最大化高质量曝光与视频完播', icon: 'View' },
  traffic: { label: '网站访问', short: '访问', description: '把感兴趣的受众带到落地页', icon: 'Position' },
  app_installs: { label: '应用推广', short: '拉新', description: '推动应用安装与首次激活', icon: 'Iphone' },
  leads: { label: '销售线索', short: '线索', description: '收集表单、咨询与订阅线索', icon: 'Tickets' },
  conversions: { label: '转化量', short: '转化', description: '以购买、付费等关键行为为优化目标', icon: 'ShoppingCart' }
}
export const OBJECTIVE_KEYS: ObjectiveKey[] = ['awareness', 'traffic', 'app_installs', 'leads', 'conversions']

export interface StatusMeta {
  label: string
  dot: string
  color: string
  bg: string
  description: string
}
export const STATUS_META: Record<CampaignStatus, StatusMeta> = {
  active: { label: '投放中', dot: '#10b981', color: '#087a5c', bg: '#e7f8f1', description: '正在按设置竞价与投放' },
  paused: { label: '已暂停', dot: '#f59e0b', color: '#a15c07', bg: '#fff4df', description: '数据保留，可随时恢复投放' },
  draft: { label: '草稿', dot: '#64748b', color: '#51607a', bg: '#eef2f7', description: '尚未提交投放，不计入消耗' },
  ended: { label: '已结束', dot: '#94a3b8', color: '#64748b', bg: '#f1f4f8', description: '已到排期结束日期' }
}

export interface BidMeta { label: string; description: string; icon: string }
export const BID_STRATEGIES: Record<BidStrategy, BidMeta> = {
  lowest_cost: { label: '最低成本', description: '在预算内尽可能多拿转化，系统自动出价', icon: 'MagicStick' },
  cost_cap: { label: '成本上限', description: '控制平均转化成本，尽量不超过设定值', icon: 'Aim' },
  bid_cap: { label: '手动出价', description: '自行设置目标出价，精细掌控每一次竞价', icon: 'Operation' }
}
export const BID_KEYS: BidStrategy[] = ['lowest_cost', 'cost_cap', 'bid_cap']

export interface RegionMeta { key: RegionKey; label: string; color: string }
export const REGIONS: Record<RegionKey, RegionMeta> = {
  north_america: { key: 'north_america', label: '北美', color: '#2f5bff' },
  europe: { key: 'europe', label: '欧洲', color: '#7c5cff' },
  middle_east: { key: 'middle_east', label: '中东', color: '#f59e0b' },
  southeast_asia: { key: 'southeast_asia', label: '东南亚', color: '#0ea5a3' },
  latin_america: { key: 'latin_america', label: '拉美', color: '#ec4899' },
  east_asia: { key: 'east_asia', label: '东亚', color: '#64748b' }
}
export const REGION_LIST = Object.values(REGIONS)

export interface MarketMeta { code: string; name: string; flag: string; region: RegionKey; language: string }
export const MARKETS: MarketMeta[] = [
  { code: 'US', name: '美国', flag: '🇺🇸', region: 'north_america', language: '英语' },
  { code: 'CA', name: '加拿大', flag: '🇨🇦', region: 'north_america', language: '英语' },
  { code: 'GB', name: '英国', flag: '🇬🇧', region: 'europe', language: '英语' },
  { code: 'DE', name: '德国', flag: '🇩🇪', region: 'europe', language: '德语' },
  { code: 'FR', name: '法国', flag: '🇫🇷', region: 'europe', language: '法语' },
  { code: 'AE', name: '阿联酋', flag: '🇦🇪', region: 'middle_east', language: '阿拉伯语' },
  { code: 'SA', name: '沙特', flag: '🇸🇦', region: 'middle_east', language: '阿拉伯语' },
  { code: 'SG', name: '新加坡', flag: '🇸🇬', region: 'southeast_asia', language: '英语' },
  { code: 'ID', name: '印度尼西亚', flag: '🇮🇩', region: 'southeast_asia', language: '印尼语' },
  { code: 'TH', name: '泰国', flag: '🇹🇭', region: 'southeast_asia', language: '泰语' },
  { code: 'VN', name: '越南', flag: '🇻🇳', region: 'southeast_asia', language: '越南语' },
  { code: 'BR', name: '巴西', flag: '🇧🇷', region: 'latin_america', language: '葡萄牙语' },
  { code: 'MX', name: '墨西哥', flag: '🇲🇽', region: 'latin_america', language: '西班牙语' },
  { code: 'JP', name: '日本', flag: '🇯🇵', region: 'east_asia', language: '日语' },
  { code: 'KR', name: '韩国', flag: '🇰🇷', region: 'east_asia', language: '韩语' }
]
export const MARKET_MAP: Record<string, MarketMeta> = Object.fromEntries(MARKETS.map(m => [m.code, m]))
export const regionOfMarket = (code: string): RegionKey => MARKET_MAP[code]?.region ?? 'north_america'
export const regionLabel = (code: string): string => REGIONS[regionOfMarket(code)].label

export const LANGUAGES = ['英语', '德语', '法语', '日语', '韩语', '阿拉伯语', '印尼语', '泰语', '越南语', '葡萄牙语', '西班牙语']
export const INTERESTS = ['美妆个护', '时尚穿搭', '3C 数码', '家居生活', '游戏动漫', '运动健身', '母婴亲子', '旅行出行', '金融理财', '教育培训', '美食烹饪', '宠物生活']
export const DEVICE_OPTIONS = ['移动端 iOS', '移动端 Android', '桌面端']
export const GENDER_OPTIONS = ['全部', '女性', '男性']
export const PLACEMENT_OPTIONS = [
  { value: '沉浸式竖屏', desc: '全屏竖屏，高沉浸、高完播' },
  { value: '信息流', desc: '原生融入内容流，点击成本友好' },
  { value: '开屏', desc: '第一时间抓住注意力，适合品牌' },
  { value: '搜索结果页', desc: '高意图位置，承接主动搜索' },
  { value: '侧边栏横幅', desc: '展示网络中的高性价比曝光' }
]
export const CTA_OPTIONS = ['立即购买', '了解更多', '免费试用', '立即下载', '领取优惠', '预约演示']
export const DESTINATION_HOSTS = ['example.com', 'brand.example.com', 'shop.acme-demo.test']
