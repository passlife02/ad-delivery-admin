<template>
  <div class="page campaigns-page">
    <div class="page-head">
      <div>
        <div class="page-eyebrow">CAMPAIGNS · 广告计划</div>
        <h1 class="page-title">广告计划</h1>
        <p class="page-sub">统一管理所有投放计划的生命周期、预算与投放效果。共 {{ store.campaigns.length }} 个计划，{{ store.statusCounts.active }} 个正在投放。</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-ghost" type="button" @click="exportCsv"><component :is="ICONS.Download" /> 导出 CSV</button>
        <router-link to="/campaigns/new" class="btn btn-primary"><component :is="ICONS.Plus" /> 新建广告计划</router-link>
      </div>
    </div>

    <div class="stat-strip">
      <button v-for="tab in STATUS_TABS" :key="tab.key" type="button" class="stat-tab" :class="{ active: statusFilter === tab.key }" @click="statusFilter = tab.key">
        <span class="stat-tab-dot" :style="{ background: tab.dot }"></span>
        <span class="stat-tab-name">{{ tab.label }}</span>
        <b class="num">{{ tab.key === 'all' ? store.campaigns.length : store.statusCounts[tab.key as CampaignStatus] }}</b>
      </button>
    </div>

    <div class="card filter-card">
      <div class="filters">
        <div class="filter-search">
          <Search aria-hidden="true" />
          <input v-model="q" type="text" placeholder="搜索计划名称、ID、主题或市场…" aria-label="搜索广告计划" />
          <button v-if="q" type="button" class="clear-q" aria-label="清空搜索" @click="q = ''"><Close /></button>
        </div>
        <el-select v-model="channelFilter" placeholder="全部渠道" clearable class="filter-select" aria-label="按渠道筛选">
          <el-option label="全部渠道" value="all" />
          <el-option v-for="k in CHANNEL_KEYS" :key="k" :label="CHANNELS[k].label" :value="k" />
        </el-select>
        <el-select v-model="objectiveFilter" placeholder="全部目标" clearable class="filter-select" aria-label="按投放目标筛选">
          <el-option label="全部目标" value="all" />
          <el-option v-for="k in OBJECTIVE_KEYS" :key="k" :label="OBJECTIVES[k].label" :value="k" />
        </el-select>
        <el-select v-model="sortBy" class="filter-select sort-select" aria-label="排序方式">
          <el-option label="按消耗从高到低" value="spend" />
          <el-option label="按收入从高到低" value="revenue" />
          <el-option label="按 ROAS 从高到低" value="roas" />
          <el-option label="按预算使用率" value="budget" />
          <el-option label="最近更新优先" value="updated" />
        </el-select>
        <div class="view-switch seg" role="tablist" aria-label="视图切换">
          <button type="button" :class="{ active: viewMode === 'table' }" title="表格视图" aria-label="表格视图" @click="viewMode = 'table'"><component :is="ICONS.List" /></button>
          <button type="button" :class="{ active: viewMode === 'card' }" title="卡片视图" aria-label="卡片视图" @click="viewMode = 'card'"><component :is="ICONS.Grid" /></button>
        </div>
      </div>
      <div class="filter-meta">
        <span>找到 <b class="num">{{ filtered.length }}</b> 个计划<span v-if="hasFilter">（已应用筛选）</span></span>
        <button v-if="hasFilter" type="button" class="reset-link" @click="resetFilters"><component :is="ICONS.Refresh" /> 清空筛选</button>
      </div>
    </div>

    <template v-if="filtered.length">
      <div v-if="viewMode === 'table'" class="card table-card">
        <el-table :data="paged" class="data-table" row-class-name="clickable-row" @row-click="onRowClick">
          <el-table-column label="广告计划" min-width="260">
            <template #default="{ row }">
              <div class="plan-cell"><ChannelIcon :channel="row.channel" :size="36" /><div class="plan-text"><b>{{ row.name }}</b><span><code>{{ row.id }}</code> · {{ OBJECTIVES[row.objective].label }} · {{ row.markets.slice(0, 4).map((m: string) => MARKET_MAP[m]?.flag).join(' ') }}{{ row.markets.length > 4 ? ' +' + (row.markets.length - 4) : '' }}</span></div></div>
            </template>
          </el-table-column>
          <el-table-column label="渠道" width="130">
            <template #default="{ row }"><span class="ch-tag" :style="{ color: CHANNELS[row.channel].color, background: CHANNELS[row.channel].soft }">{{ CHANNELS[row.channel].label }}</span></template>
          </el-table-column>
          <el-table-column label="状态" width="94"><template #default="{ row }"><StatusPill :status="row.status" /></template></el-table-column>
          <el-table-column label="预算进度" width="160">
            <template #default="{ row }"><div class="budget-cell"><div class="budget-nums"><b class="num">{{ budgetProgress(row).label }}</b><span class="num">{{ formatMoney(budgetProgress(row).spent, 0) }} / {{ formatMoney(row.totalBudget, 0) }}</span></div><div class="bar" :class="{ warn: budgetProgress(row).ratio >= 0.9 }"><i :style="{ width: Math.min(100, budgetProgress(row).ratio * 100) + '%' }"></i></div></div></template>
          </el-table-column>
          <el-table-column label="消耗" width="108" align="right"><template #default="{ row }"><span class="num t-strong">{{ formatMoney(lifetime(row).spend, 0) }}</span></template></el-table-column>
          <el-table-column label="ROAS" width="86" align="right"><template #default="{ row }"><span class="num t-strong" :class="lifetime(row).roas >= 1.2 ? 'good' : (lifetime(row).spend > 0 ? 'warn' : '')">{{ lifetime(row).spend > 0 ? formatRatio(lifetime(row).roas) : '—' }}</span></template></el-table-column>
          <el-table-column label="转化" width="82" align="right"><template #default="{ row }"><span class="num t-strong">{{ formatNumber(lifetime(row).conversions) }}</span></template></el-table-column>
          <el-table-column label="操作" width="140" align="right">
            <template #default="{ row }">
              <div class="row-actions" @click.stop>
                <button type="button" class="row-link" @click="openDrawer(row.id)">查看</button>
                <button type="button" class="row-link" @click="edit(row.id)">编辑</button>
                <el-dropdown trigger="click" @command="(cmd: string) => onCommand(cmd, row)">
                  <button type="button" class="row-more" aria-label="更多操作"><MoreFilled /></button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="duplicate"><component :is="ICONS.CopyDocument" style="width:13px;height:13px" /> 复制为草稿</el-dropdown-item>
                      <el-dropdown-item v-if="row.status === 'active'" command="pause"><component :is="ICONS.VideoPause" style="width:13px;height:13px" /> 暂停投放</el-dropdown-item>
                      <el-dropdown-item v-if="row.status === 'paused' || row.status === 'draft'" command="activate"><component :is="ICONS.VideoPlay" style="width:13px;height:13px" /> {{ row.status === 'draft' ? '发布计划' : '恢复投放' }}</el-dropdown-item>
                      <el-dropdown-item command="delete" divided><span class="danger-text"><component :is="ICONS.Delete" style="width:13px;height:13px" /> 删除计划</span></el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div v-else class="camp-grid">
        <article v-for="c in paged" :key="c.id" class="camp-card card" @click="openDrawer(c.id)">
          <div class="cc-top"><ChannelIcon :channel="c.channel" :size="40" /><div class="cc-title"><b>{{ c.name }}</b><span><code>{{ c.id }}</code> · {{ CHANNELS[c.channel].label }}</span></div><StatusPill :status="c.status" /></div>
          <div class="cc-tags"><span class="ch-tag" :style="{ color: CHANNELS[c.channel].color, background: CHANNELS[c.channel].soft }">{{ OBJECTIVES[c.objective].label }}</span><span v-for="m in c.markets.slice(0, 6)" :key="m" class="flag" :title="MARKET_MAP[m]?.name">{{ MARKET_MAP[m]?.flag }}</span><span v-if="c.markets.length > 6" class="more-markets">+{{ c.markets.length - 6 }}</span></div>
          <div class="cc-metrics"><div><span>累计消耗</span><b class="num">{{ formatMoney(lifetime(c).spend, 0) }}</b></div><div><span>ROAS</span><b class="num" :class="lifetime(c).roas >= 1.2 ? 'good' : 'warn'">{{ lifetime(c).spend > 0 ? formatRatio(lifetime(c).roas) : '—' }}</b></div><div><span>转化</span><b class="num">{{ formatNumber(lifetime(c).conversions) }}</b></div></div>
          <div class="cc-budget"><div class="budget-nums"><span>预算使用</span><span class="num">{{ formatMoney(budgetProgress(c).spent, 0) }} / {{ formatMoney(c.totalBudget, 0) }}</span></div><div class="bar"><i :style="{ width: Math.min(100, budgetProgress(c).ratio * 100) + '%' }"></i></div></div>
          <div class="cc-foot"><span>排期 {{ c.startDate }} 至 {{ c.endDate }}</span><div class="cc-actions" @click.stop><button type="button" class="row-link" @click="edit(c.id)">编辑</button><button type="button" class="row-link" @click="openDrawer(c.id)">查看详情 →</button></div></div>
        </article>
      </div>

      <div class="pager">
        <span>第 {{ page }} / {{ pageCount }} 页 · 每页 {{ pageSize }} 个</span>
        <el-pagination v-model:current-page="page" :page-size="pageSize" :total="filtered.length" layout="prev, pager, next" background />
      </div>
    </template>

    <div v-else class="card empty-box empty-list">
      <div class="em-icon"><component :is="ICONS.Search" /></div>
      <h4>{{ store.campaigns.length ? '没有符合条件的广告计划' : '还没有广告计划' }}</h4>
      <p>{{ store.campaigns.length ? '试试更换关键词，或清空当前筛选条件。' : '创建你的第一个广告计划，开始全球化投放。' }}</p>
      <div class="em-actions"><button v-if="store.campaigns.length" class="btn btn-ghost" type="button" @click="resetFilters"><component :is="ICONS.Refresh" /> 清空筛选</button><router-link to="/campaigns/new" class="btn btn-primary"><component :is="ICONS.Plus" /> 新建广告计划</router-link></div>
    </div>

    <CampaignDrawer v-model="drawerOpen" :campaign-id="drawerId" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Close, MoreFilled } from '@element-plus/icons-vue'
import { useCampaignStore } from '@/store/campaign'
import type { Campaign, CampaignStatus, ChannelKey, ObjectiveKey } from '@/types'
import { BID_STRATEGIES, CHANNELS, CHANNEL_KEYS, MARKET_MAP, OBJECTIVES, OBJECTIVE_KEYS, STATUS_META } from '@/data/catalog'
import { budgetProgress, lifetimeMetrics } from '@/utils/analytics'
import { formatMoney, formatNumber, formatRatio } from '@/utils/format'
import { ICONS } from '@/utils/icons'
import { downloadCsv, toCsv } from '@/utils/csv'
import CampaignDrawer from '@/components/CampaignDrawer.vue'
import ChannelIcon from '@/components/ChannelIcon.vue'
import StatusPill from '@/components/StatusPill.vue'

const STATUS_TABS = [{ key: 'all', label: '全部', dot: '#64748b' }, { key: 'active', label: '投放中', dot: '#10b981' }, { key: 'paused', label: '已暂停', dot: '#f59e0b' }, { key: 'draft', label: '草稿', dot: '#64748b' }, { key: 'ended', label: '已结束', dot: '#94a3b8' }]
const route = useRoute()
const router = useRouter()
const store = useCampaignStore()
const q = ref(typeof route.query.q === 'string' ? route.query.q : '')
const statusFilter = ref<string>(typeof route.query.status === 'string' ? route.query.status : 'all')
const channelFilter = ref<string>(typeof route.query.channel === 'string' ? route.query.channel : 'all')
const objectiveFilter = ref<string>(typeof route.query.objective === 'string' ? route.query.objective : 'all')
const sortBy = ref('spend')
const viewMode = ref<'table' | 'card'>('table')
const page = ref(1)
const pageSize = 8
const drawerOpen = ref(false)
const drawerId = ref<string | null>(null)

const hasFilter = computed(() => q.value.trim() !== '' || statusFilter.value !== 'all' || channelFilter.value !== 'all' || objectiveFilter.value !== 'all')
const lifetime = (c: Campaign) => lifetimeMetrics(c)

const filtered = computed(() => {
  const keyword = q.value.trim().toLowerCase()
  const list = store.campaigns.filter(c => {
    if (statusFilter.value !== 'all' && c.status !== statusFilter.value) return false
    if (channelFilter.value !== 'all' && c.channel !== channelFilter.value) return false
    if (objectiveFilter.value !== 'all' && c.objective !== objectiveFilter.value) return false
    if (keyword) {
      const hay = [c.name, c.id, c.headline, c.primaryText, CHANNELS[c.channel].label, OBJECTIVES[c.objective].label, ...c.markets.map(m => MARKET_MAP[m]?.name || ''), ...c.interests].join(' ').toLowerCase()
      if (!hay.includes(keyword)) return false
    }
    return true
  })
  return list.sort((a, b) => {
    const la = lifetime(a), lb = lifetime(b)
    if (sortBy.value === 'revenue') return lb.revenue - la.revenue
    if (sortBy.value === 'roas') return (lb.spend ? lb.roas : -1) - (la.spend ? la.roas : -1)
    if (sortBy.value === 'budget') return budgetProgress(b).ratio - budgetProgress(a).ratio
    if (sortBy.value === 'updated') return b.updatedAt.localeCompare(a.updatedAt)
    return lb.spend - la.spend
  })
})
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))

watch([q, statusFilter, channelFilter, objectiveFilter, sortBy, viewMode], () => { page.value = 1 })
watch(pageCount, (n) => { if (page.value > n) page.value = n })

function resetFilters(): void { q.value = ''; statusFilter.value = 'all'; channelFilter.value = 'all'; objectiveFilter.value = 'all'; sortBy.value = 'spend' }
function openDrawer(id: string): void { drawerId.value = id; drawerOpen.value = true }
function edit(id: string): void { router.push({ name: 'campaign-edit', params: { id } }) }
function onRowClick(row: Campaign): void { openDrawer(row.id) }
async function onCommand(cmd: string, row: Campaign): Promise<void> {
  if (cmd === 'duplicate') {
    const copy = store.duplicateCampaign(row.id)
    if (copy) ElMessage.success('已复制为草稿：' + copy.name)
  } else if (cmd === 'pause') {
    store.setStatus(row.id, 'paused'); ElMessage.success('已暂停投放')
  } else if (cmd === 'activate') {
    store.setStatus(row.id, 'active'); ElMessage.success(row.status === 'draft' ? '计划已发布并开始投放' : '已恢复投放')
  } else if (cmd === 'delete') {
    try {
      await ElMessageBox.confirm(`删除「${row.name}」后不可恢复，确认删除吗？`, '删除广告计划', { confirmButtonText: '确认删除', cancelButtonText: '取消', type: 'warning' })
      store.deleteCampaign(row.id)
      if (drawerId.value === row.id) drawerOpen.value = false
      ElMessage.success('计划已删除')
    } catch (e) { /* cancelled */ }
  }
}
function exportCsv(): void {
  const columns = [
    { key: 'id', title: '计划 ID', value: (c: Campaign) => c.id },
    { key: 'name', title: '计划名称', value: (c: Campaign) => c.name },
    { key: 'channel', title: '投放渠道', value: (c: Campaign) => CHANNELS[c.channel].label },
    { key: 'status', title: '状态', value: (c: Campaign) => STATUS_META[c.status].label },
    { key: 'objective', title: '投放目标', value: (c: Campaign) => OBJECTIVES[c.objective].label },
    { key: 'bidStrategy', title: '出价策略', value: (c: Campaign) => BID_STRATEGIES[c.bidStrategy].label },
    { key: 'markets', title: '投放市场', value: (c: Campaign) => c.markets.map(m => MARKET_MAP[m]?.name || m).join(' / ') },
    { key: 'startDate', title: '开始日期', value: (c: Campaign) => c.startDate },
    { key: 'endDate', title: '结束日期', value: (c: Campaign) => c.endDate },
    { key: 'totalBudget', title: '总预算(USD)', value: (c: Campaign) => c.totalBudget },
    { key: 'spent', title: '累计消耗(USD)', value: (c: Campaign) => Math.round(lifetime(c).spend * 100) / 100 },
    { key: 'revenue', title: '归因收入(USD)', value: (c: Campaign) => Math.round(lifetime(c).revenue * 100) / 100 },
    { key: 'roas', title: 'ROAS', value: (c: Campaign) => Number(lifetime(c).roas.toFixed(2)) },
    { key: 'conversions', title: '转化次数', value: (c: Campaign) => lifetime(c).conversions },
    { key: 'clicks', title: '点击次数', value: (c: Campaign) => lifetime(c).clicks },
    { key: 'impressions', title: '展示次数', value: (c: Campaign) => lifetime(c).impressions }
  ]
  const stamp = new Date().toISOString().slice(0, 10)
  downloadCsv(`adpilot-campaigns-${stamp}.csv`, toCsv(columns, filtered.value))
  ElMessage.success(`已导出 ${filtered.value.length} 个计划到 CSV`)
}
const _types: Array<CampaignStatus | ChannelKey | ObjectiveKey> = []
void _types
</script>

<style scoped lang="scss">
.stat-strip { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
.stat-tab { display: inline-flex; align-items: center; gap: 7px; height: 38px; padding: 0 14px; border-radius: 11px; border: 1px solid var(--border); background: #fff; color: var(--text-2); font-size: 12.5px; font-weight: 600; cursor: pointer; transition: all .16s ease; }
.stat-tab:hover { border-color: #c7d5ef; color: var(--text); }
.stat-tab.active { border-color: #9bb8f7; background: #f1f6ff; color: var(--brand-dark); box-shadow: 0 0 0 3px rgba(37,99,235,.06); }
.stat-tab-dot { width: 7px; height: 7px; border-radius: 50%; }
.stat-tab b { font-family: var(--font-num); font-weight: 750; margin-left: 1px; }
.filter-card { padding: 16px 18px 13px; margin-bottom: 14px; }
.filters { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.filter-search { flex: 1; min-width: 220px; height: 38px; display: flex; align-items: center; gap: 8px; background: #f8fafc; border: 1px solid var(--border); border-radius: 11px; padding: 0 12px; color: var(--text-3); transition: all .16s ease; }
.filter-search:focus-within { background: #fff; border-color: #9bb8f7; box-shadow: 0 0 0 4px rgba(37,99,235,.08); color: var(--brand); }
.filter-search > svg { width: 15px; height: 15px; flex: none; }
.filter-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font-size: 12.5px; font-family: inherit; color: var(--text); }
.clear-q { border: 0; background: #e9eef7; color: var(--text-2); width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; }
.clear-q svg { width: 11px; height: 11px; }
.filter-select { width: 142px; }
.sort-select { width: 158px; }
.view-switch { flex: none; margin-left: auto; height: 38px; }
.view-switch button { flex: none; width: 38px; padding: 0; display: inline-flex; align-items: center; justify-content: center; }
.view-switch button svg { width: 15px; height: 15px; }
.filter-meta { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 11px; padding-top: 10px; border-top: 1px solid #f0f3f8; font-size: 11.5px; color: var(--text-3); }
.filter-meta b { color: var(--text); font-family: var(--font-num); font-weight: 700; }
.reset-link { display: inline-flex; align-items: center; gap: 3px; border: 0; background: transparent; color: var(--brand); font-size: 11.5px; font-weight: 650; cursor: pointer; padding: 2px 0; }
.reset-link svg { width: 11px; height: 11px; }
.table-card { overflow: hidden; }
.plan-cell { display: flex; align-items: center; gap: 10px; min-width: 0; }
.plan-text { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.plan-text b { font-size: 12.8px; font-weight: 700; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.plan-text span { font-size: 11px; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.plan-text code { font-family: var(--font-num); }
.ch-tag { display: inline-block; font-size: 11px; font-weight: 650; padding: 3px 8px; border-radius: 7px; white-space: nowrap; }
.budget-cell { display: flex; flex-direction: column; gap: 5px; min-width: 108px; }
.budget-nums { display: flex; justify-content: space-between; gap: 6px; align-items: baseline; font-size: 11px; color: var(--text-3); white-space: nowrap; }
.budget-nums b { color: var(--text); font-size: 11.5px; font-weight: 700; }
.budget-cell .bar { height: 5px; }
.budget-cell .bar.warn i { background: #f59e0b; }
.t-strong { font-size: 12.5px; font-weight: 700; color: var(--text); }
.good { color: #0c8c6e !important; }
.warn { color: #b86b07 !important; }
.row-actions { display: inline-flex; align-items: center; gap: 8px; }
.row-link { border: 0; background: transparent; color: var(--brand); font-size: 11.8px; font-weight: 650; cursor: pointer; padding: 3px 2px; white-space: nowrap; }
.row-link:hover { color: var(--brand-dark); text-decoration: underline; }
.row-more { border: 0; background: transparent; width: 24px; height: 24px; border-radius: 7px; color: var(--text-3); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; }
.row-more:hover { background: #eef3fb; color: var(--text); }
.row-more svg { width: 14px; height: 14px; }
.danger-text { color: #d5484e; display: inline-flex; align-items: center; gap: 5px; }
:deep(.clickable-row) { cursor: pointer; }
.camp-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.camp-card { padding: 17px 18px 13px; cursor: pointer; transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease; }
.camp-card:hover { transform: translateY(-2px); border-color: #c8d8f4; box-shadow: 0 12px 26px rgba(26, 49, 93, .09); }
.cc-top { display: flex; align-items: flex-start; gap: 10px; }
.cc-title { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.cc-title b { font-size: 13.5px; font-weight: 700; line-height: 1.4; color: var(--text); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.cc-title span { font-size: 10.8px; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cc-title code { font-family: var(--font-num); }
.cc-top :deep(.status-pill) { flex: none; }
.cc-tags { display: flex; align-items: center; gap: 5px; margin-top: 12px; min-height: 23px; flex-wrap: wrap; }
.flag { font-size: 14px; line-height: 1; }
.more-markets { font-size: 10.5px; color: var(--text-3); font-family: var(--font-num); }
.cc-metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 14px 0 13px; padding: 11px 0; border-top: 1px solid #f0f3f8; border-bottom: 1px solid #f0f3f8; }
.cc-metrics > div { display: flex; flex-direction: column; gap: 3px; }
.cc-metrics span { font-size: 10.8px; color: var(--text-3); }
.cc-metrics b { font-size: 14px; font-weight: 750; }
.cc-budget .bar { height: 5px; margin-top: 6px; }
.cc-foot { display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-top: 12px; font-size: 10.8px; color: var(--text-3); flex-wrap: wrap; }
.cc-actions { display: inline-flex; gap: 9px; margin-left: auto; }
.pager { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 16px; font-size: 11.5px; color: var(--text-3); }
.empty-list { margin-top: 4px; padding: 52px 20px; }
.em-actions { display: flex; gap: 8px; justify-content: center; margin-top: 14px; }
@media (max-width: 1180px) { .camp-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 920px) {
  .view-switch { margin-left: 0; }
  .filter-search { flex-basis: 100%; }
  .filter-select { flex: 1; min-width: 130px; width: auto; }
}
@media (max-width: 640px) {
  .camp-grid { grid-template-columns: 1fr; }
  .sort-select { flex-basis: 100%; width: 100%; }
  .filter-search { min-width: 0; }
}
</style>
