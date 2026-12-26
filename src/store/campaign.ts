import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { Campaign, CampaignDraft, CampaignStatus } from '@/types'
import { buildSeedCampaigns, simulateStatsForCampaign } from '@/data/seed'
import { todayISO, uid } from '@/utils/format'

const STORAGE_KEY = 'adpilot:campaigns:v1'
const DEMO_UPDATED_AT = '2026-12-25T23:40:00+08:00'

interface PersistShape {
  version: number
  savedAt: string
  campaigns: Campaign[]
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function loadCampaigns(): Campaign[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as PersistShape
      if (parsed && parsed.version === 1 && Array.isArray(parsed.campaigns) && parsed.campaigns.length > 0) {
        return parsed.campaigns
      }
    }
  } catch (e) {
    // Corrupted or unavailable storage should never block the console.
    console.warn('[AdPilot] 本地数据读取失败，已回退到演示数据', e)
  }
  return buildSeedCampaigns()
}

function nowISO(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  const offset = -d.getTimezoneOffset()
  const sign = offset >= 0 ? '+' : '-'
  const abs = Math.abs(offset)
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}${sign}${p(Math.floor(abs / 60))}:${p(abs % 60)}`
}

function makeCampaign(draft: CampaignDraft, status: CampaignStatus, id?: string): Campaign {
  const now = nowISO()
  const campaign: Campaign = {
    ...clone(draft),
    id: id || uid('cmp'),
    status,
    createdAt: now,
    updatedAt: now,
    stats: []
  }
  if (status === 'active' || status === 'paused') campaign.stats = simulateStatsForCampaign(campaign)
  return campaign
}

export const useCampaignStore = defineStore('campaigns', () => {
  const campaigns = ref<Campaign[]>(loadCampaigns())
  const dataUpdatedAt = ref(DEMO_UPDATED_AT)
  const storageReady = typeof localStorage !== 'undefined'

  function persist(): void {
    if (!storageReady) return
    const payload: PersistShape = { version: 1, savedAt: nowISO(), campaigns: campaigns.value }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch (e) {
      console.warn('[AdPilot] 本地保存失败（可能是存储空间不足）', e)
    }
  }

  watch(campaigns, persist, { deep: true })

  const statusCounts = computed<Record<CampaignStatus, number>>(() => {
    const out: Record<CampaignStatus, number> = { active: 0, paused: 0, draft: 0, ended: 0 }
    for (const c of campaigns.value) out[c.status] += 1
    return out
  })

  const activeCampaigns = computed(() => campaigns.value.filter(c => c.status === 'active'))
  const drafts = computed(() => campaigns.value.filter(c => c.status === 'draft'))

  function getById(id: string): Campaign | undefined {
    return campaigns.value.find(c => c.id === id)
  }

  function addCampaign(draft: CampaignDraft, status: 'draft' | 'active'): Campaign {
    const campaign = makeCampaign(draft, status)
    campaigns.value.unshift(campaign)
    dataUpdatedAt.value = nowISO()
    return campaign
  }

  function updateCampaign(id: string, draft: CampaignDraft, nextStatus?: CampaignStatus): Campaign | undefined {
    const index = campaigns.value.findIndex(c => c.id === id)
    if (index < 0) return undefined
    const prev = campaigns.value[index]
    const status = nextStatus || prev.status
    const next: Campaign = {
      ...clone(draft),
      id: prev.id,
      status,
      createdAt: prev.createdAt,
      updatedAt: nowISO(),
      stats: prev.stats
    }
    if ((status === 'active' || status === 'paused') && (prev.stats.length === 0 || prev.status === 'draft')) {
      next.stats = simulateStatsForCampaign(next)
    }
    campaigns.value.splice(index, 1, next)
    dataUpdatedAt.value = nowISO()
    return next
  }

  function setStatus(id: string, status: CampaignStatus): Campaign | undefined {
    const c = getById(id)
    if (!c) return undefined
    if (status === c.status) return c
    const next: Campaign = { ...clone(c), status, updatedAt: nowISO() }
    if ((status === 'active' || status === 'paused') && next.stats.length === 0) {
      next.stats = simulateStatsForCampaign(next)
    }
    if (status === 'active' && next.startDate > todayISO()) {
      // Starting a draft early is allowed; stats remain empty until its start date.
      next.stats = simulateStatsForCampaign(next)
    }
    const index = campaigns.value.findIndex(item => item.id === id)
    campaigns.value.splice(index, 1, next)
    dataUpdatedAt.value = nowISO()
    return next
  }

  function duplicateCampaign(id: string): Campaign | undefined {
    const source = getById(id)
    if (!source) return undefined
    const copy: Campaign = {
      ...clone(source),
      id: uid('cmp'),
      name: `${source.name}（副本）`,
      status: 'draft',
      createdAt: nowISO(),
      updatedAt: nowISO(),
      stats: []
    }
    const idx = campaigns.value.findIndex(item => item.id === id)
    campaigns.value.splice(idx + 1, 0, copy)
    dataUpdatedAt.value = nowISO()
    return copy
  }

  function deleteCampaign(id: string): boolean {
    const before = campaigns.value.length
    campaigns.value = campaigns.value.filter(c => c.id !== id)
    if (campaigns.value.length !== before) {
      dataUpdatedAt.value = nowISO()
      return true
    }
    return false
  }

  function resetDemo(): void {
    campaigns.value = buildSeedCampaigns()
    dataUpdatedAt.value = DEMO_UPDATED_AT
    if (storageReady) {
      try { localStorage.removeItem(STORAGE_KEY) } catch (e) { /* ignore */ }
    }
  }

  return {
    campaigns, dataUpdatedAt, statusCounts, activeCampaigns, drafts,
    getById, addCampaign, updateCampaign, setStatus, duplicateCampaign, deleteCampaign, resetDemo
  }
})
