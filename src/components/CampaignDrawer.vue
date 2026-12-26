<template>
  <el-drawer :model-value="modelValue" :with-header="false" size="460px" class="campaign-drawer" @update:model-value="onVisible">
    <div v-if="campaign" class="cd">
      <div class="cd-hero" :style="{ background: 'linear-gradient(135deg, ' + meta.soft + ' 0%, #ffffff 78%)' }">
        <div class="cd-hero-top">
          <ChannelIcon :channel="campaign.channel" :size="46" />
          <div class="cd-hero-name">
            <span class="cd-kicker">{{ meta.label }} · {{ OBJ_META.label }}</span>
            <h3>{{ campaign.name }}</h3>
            <div class="cd-id"><code>{{ campaign.id }}</code> · 更新于 {{ formatDateTime(campaign.updatedAt) }}</div>
          </div>
          <button class="cd-close" type="button" aria-label="关闭详情" @click="close"><Close /></button>
        </div>
        <div class="cd-hero-meta">
          <StatusPill :status="campaign.status" />
          <span class="cd-flags">{{ flags }}</span>
          <span>{{ campaign.startDate }} 至 {{ campaign.endDate }}</span>
        </div>
      </div>

      <div class="cd-body">
        <div class="cd-actions">
          <button v-if="campaign.status === 'active'" class="btn btn-ghost btn-sm" type="button" @click="toggleStatus"><component :is="ICONS.VideoPause" /> 暂停投放</button>
          <button v-else-if="campaign.status === 'paused' || campaign.status === 'draft'" class="btn btn-primary btn-sm" type="button" @click="toggleStatus"><component :is="campaign.status === 'draft' ? ICONS.Promotion : ICONS.VideoPlay" /> {{ campaign.status === 'draft' ? '发布计划' : '恢复投放' }}</button>
          <button class="btn btn-ghost btn-sm" type="button" @click="edit"><component :is="ICONS.EditPen" /> 编辑计划</button>
          <button class="icon-btn cd-tool" type="button" title="复制为草稿" aria-label="复制为草稿" @click="duplicate"><CopyDocument /></button>
          <button class="icon-btn cd-tool danger" type="button" title="删除计划" aria-label="删除计划" @click="remove"><Delete /></button>
        </div>

        <div class="cd-kpi-grid">
          <div class="cd-kpi"><span>累计消耗</span><b class="num">{{ formatMoney(lifetime.spend, 0) }}</b></div>
          <div class="cd-kpi"><span>归因收入</span><b class="num">{{ formatMoney(lifetime.revenue, 0) }}</b></div>
          <div class="cd-kpi"><span>ROAS</span><b class="num" :class="lifetime.roas >= 1.2 ? 'good' : 'warn'">{{ lifetime.spend > 0 ? formatRatio(lifetime.roas) : '—' }}</b></div>
          <div class="cd-kpi"><span>转化次数</span><b class="num">{{ formatNumber(lifetime.conversions) }}</b></div>
        </div>

        <div class="cd-strip">
          <span><em>展示</em><b class="num">{{ compactNumber(lifetime.impressions) }}</b></span>
          <span><em>点击</em><b class="num">{{ compactNumber(lifetime.clicks) }}</b></span>
          <span><em>CTR</em><b class="num">{{ formatPercent(lifetime.ctr) }}</b></span>
          <span><em>CPC</em><b class="num">{{ formatMoney(lifetime.cpc, 2) }}</b></span>
          <span><em>CPA</em><b class="num">{{ lifetime.conversions > 0 ? formatMoney(lifetime.cpa, 2) : '—' }}</b></span>
        </div>

        <section class="cd-sec">
          <div class="cd-sec-head"><h4>预算与排期</h4><span class="num">{{ budget.label }} 已使用</span></div>
          <div class="bar cd-budget-bar"><i :style="{ width: Math.min(100, budget.ratio * 100) + '%' }"></i></div>
          <div class="cd-budget-row">
            <span><b class="num">{{ formatMoney(budget.spent, 0) }}</b> / {{ formatMoney(campaign.totalBudget, 0) }} 总预算</span>
            <span>日预算 <b class="num">{{ formatMoney(campaign.dailyBudget, 0) }}</b></span>
          </div>
          <div class="cd-facts">
            <div><span>投放周期</span><b>{{ daysBetween(campaign.startDate, campaign.endDate) }} 天</b></div>
            <div><span>出价策略</span><b>{{ bid.label }}</b></div>
            <div><span>目标出价</span><b class="num">{{ formatMoney(campaign.bid, 2) }}</b></div>
          </div>
        </section>

        <section class="cd-sec">
          <div class="cd-sec-head"><h4>投放受众</h4><span>覆盖 {{ campaign.markets.length }} 个市场 · {{ campaign.languages.join(' / ') }}</span></div>
          <div class="cd-market-list">
            <span v-for="code in campaign.markets" :key="code" class="cd-market">{{ MARKET_MAP[code]?.flag }} {{ MARKET_MAP[code]?.name || code }}</span>
          </div>
          <div class="cd-facts three">
            <div><span>年龄</span><b>{{ campaign.ageMin }}–{{ campaign.ageMax }} 岁</b></div>
            <div><span>性别</span><b>{{ campaign.genders.join(' / ') }}</b></div>
            <div><span>设备</span><b>{{ campaign.devices.map(d => d.replace('移动端 ', '')).join(' / ') }}</b></div>
          </div>
          <div class="cd-tag-row">
            <span class="cd-tag-label">兴趣</span>
            <div class="cd-tags"><i v-for="t in campaign.interests" :key="t">{{ t }}</i></div>
          </div>
          <div class="cd-tag-row">
            <span class="cd-tag-label">版位</span>
            <div class="cd-tags"><i v-for="t in campaign.placements" :key="t">{{ t }}</i></div>
          </div>
        </section>

        <section class="cd-sec">
          <div class="cd-sec-head"><h4>投放创意预览</h4><span>{{ campaign.cta }}</span></div>
          <div class="cd-ad" :style="{ borderColor: meta.color + '33' }">
            <div class="cd-ad-top">
              <span class="cd-ad-logo" :style="{ background: meta.soft, color: meta.color }"><component :is="ICONS[meta.icon]" /></span>
              <div><b>Globex Commerce</b><em>Sponsored · {{ meta.label }}</em></div>
              <span class="cd-ad-more"><MoreFilled /></span>
            </div>
            <p class="cd-ad-text">{{ campaign.primaryText }}</p>
            <div class="cd-ad-card"><div class="cd-ad-inner"><strong>{{ campaign.headline }}</strong><span>{{ campaign.cta }} →</span></div></div>
            <div class="cd-ad-foot"><span><component :is="ICONS.Link" /> {{ hostOf(campaign.destinationUrl) }}</span><b>{{ campaign.cta }}</b></div>
          </div>
        </section>

        <div class="cd-note"><component :is="ICONS.InfoFilled" /> 以上指标为演示环境根据预算、渠道基准与随机波动生成的模拟数据，不代表真实投放效果。</div>
      </div>
    </div>
    <div v-else class="empty-box"><div class="em-icon"><component :is="ICONS.Search" /></div><h4>计划不存在</h4><p>该广告计划可能已被删除，返回列表查看其他计划。</p><button class="btn btn-primary btn-sm" type="button" @click="close">返回列表</button></div>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Close, CopyDocument, Delete, MoreFilled } from '@element-plus/icons-vue'
import { useCampaignStore } from '@/store/campaign'
import { BID_STRATEGIES, CHANNELS, MARKET_MAP, OBJECTIVES } from '@/data/catalog'
import { budgetProgress, lifetimeMetrics } from '@/utils/analytics'
import { compactNumber, daysBetween, formatDateTime, formatMoney, formatNumber, formatPercent, formatRatio } from '@/utils/format'
import { ICONS } from '@/utils/icons'
import ChannelIcon from './ChannelIcon.vue'
import StatusPill from './StatusPill.vue'

const props = defineProps<{ modelValue: boolean; campaignId: string | null }>()
const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void }>()
const router = useRouter()
const store = useCampaignStore()

const campaign = computed(() => (props.campaignId ? store.getById(props.campaignId) : undefined))
const meta = computed(() => campaign.value ? CHANNELS[campaign.value.channel] : CHANNELS.video)
const OBJ_META = computed(() => campaign.value ? OBJECTIVES[campaign.value.objective] : OBJECTIVES.conversions)
const bid = computed(() => campaign.value ? BID_STRATEGIES[campaign.value.bidStrategy] : BID_STRATEGIES.lowest_cost)
const lifetime = computed(() => campaign.value ? lifetimeMetrics(campaign.value) : { spend: 0, revenue: 0, impressions: 0, clicks: 0, conversions: 0, ctr: 0, cvr: 0, roas: 0, cpc: 0, cpa: 0, cpm: 0 })
const budget = computed(() => campaign.value ? budgetProgress(campaign.value) : { spent: 0, ratio: 0, label: '0%' })
const flags = computed(() => (campaign.value ? campaign.value.markets.map(code => MARKET_MAP[code]?.flag || code).join(' ') : ''))

function hostOf(url: string): string {
  try { return new URL(url).host } catch (e) { return url }
}
function onVisible(v: boolean): void { emit('update:modelValue', v) }
function close(): void { emit('update:modelValue', false) }
function edit(): void { if (!campaign.value) return; const id = campaign.value.id; close(); router.push({ name: 'campaign-edit', params: { id } }) }
function toggleStatus(): void {
  const c = campaign.value
  if (!c) return
  if (c.status === 'active') {
    store.setStatus(c.id, 'paused')
    ElMessage.success('已暂停投放，可随时恢复')
  } else if (c.status === 'paused') {
    store.setStatus(c.id, 'active')
    ElMessage.success('已恢复投放')
  } else if (c.status === 'draft') {
    store.setStatus(c.id, 'active')
    ElMessage.success('计划已发布并开始投放')
  }
}
function duplicate(): void {
  const c = campaign.value
  if (!c) return
  const copy = store.duplicateCampaign(c.id)
  if (copy) {
    ElMessage.success('已复制为草稿：' + copy.name)
    close()
  }
}
async function remove(): Promise<void> {
  const c = campaign.value
  if (!c) return
  try {
    await ElMessageBox.confirm(`删除「${c.name}」后不可恢复，确认删除吗？`, '删除广告计划', { confirmButtonText: '确认删除', cancelButtonText: '取消', type: 'warning', confirmButtonClass: 'el-button--danger' })
    store.deleteCampaign(c.id)
    ElMessage.success('计划已删除')
    close()
  } catch (e) { /* cancelled */ }
}
</script>

<style scoped lang="scss">
.cd { display: flex; flex-direction: column; min-height: 100%; background: #fff; }
.cd-hero { padding: 24px 24px 18px; border-bottom: 1px solid #eef2f7; }
.cd-hero-top { display: flex; align-items: flex-start; gap: 12px; }
.cd-hero-name { flex: 1; min-width: 0; }
.cd-kicker { display: block; font-size: 11px; font-weight: 700; letter-spacing: .08em; color: var(--text-3); text-transform: uppercase; margin-bottom: 4px; }
.cd-hero-name h3 { font-size: 18px; line-height: 1.38; font-weight: 750; color: var(--text); letter-spacing: -0.01em; }
.cd-id { margin-top: 5px; font-size: 11.5px; color: var(--text-3); }
.cd-id code { font-family: var(--font-num); color: var(--text-2); }
.cd-close { flex: none; width: 30px; height: 30px; border: 0; border-radius: 9px; background: rgba(255,255,255,.7); color: var(--text-2); display: flex; align-items: center; justify-content: center; cursor: pointer; }
.cd-close:hover { background: #fff; color: var(--text); }
.cd-close svg { width: 16px; height: 16px; }
.cd-hero-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 10px; margin-top: 13px; font-size: 12px; color: var(--text-2); }
.cd-flags { letter-spacing: 2px; font-size: 14px; }
.cd-body { padding: 18px 24px 28px; display: flex; flex-direction: column; gap: 18px; }
.cd-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.cd-tool { border: 1px solid var(--border); width: 32px; height: 32px; }
.cd-tool.danger:hover { background: var(--negative-soft); color: var(--negative); }
.cd-kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.cd-kpi { background: #f8fafc; border: 1px solid #edf1f7; border-radius: 12px; padding: 11px 10px 10px; display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.cd-kpi span { font-size: 11px; color: var(--text-3); }
.cd-kpi b { font-size: 17px; font-weight: 700; color: var(--text); white-space: nowrap; }
.cd-kpi b.good { color: var(--positive); }
.cd-kpi b.warn { color: #d97706; }
.cd-strip { display: flex; flex-wrap: wrap; gap: 8px 16px; padding: 12px 14px; border-radius: 12px; background: #fbfcfe; border: 1px solid #edf1f7; }
.cd-strip span { display: inline-flex; align-items: baseline; gap: 5px; font-size: 11.5px; }
.cd-strip em { font-style: normal; color: var(--text-3); }
.cd-strip b { color: var(--text); font-weight: 700; font-size: 12px; }
.cd-sec { padding-top: 2px; }
.cd-sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin-bottom: 11px; }
.cd-sec-head h4 { font-size: 13.5px; font-weight: 750; color: var(--text); }
.cd-sec-head span { font-size: 11.5px; color: var(--text-3); text-align: right; }
.cd-budget-bar { height: 8px; background: #edf1f7; }
.cd-budget-row { display: flex; justify-content: space-between; gap: 10px; font-size: 12px; color: var(--text-2); margin-top: 8px; flex-wrap: wrap; }
.cd-budget-row b { color: var(--text); font-weight: 700; }
.cd-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 13px; }
.cd-facts > div { background: #f8fafc; border-radius: 10px; padding: 9px 10px; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.cd-facts span { font-size: 11px; color: var(--text-3); }
.cd-facts b { font-size: 12.5px; color: var(--text); font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cd-market-list { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 4px; }
.cd-market { display: inline-flex; align-items: center; gap: 4px; padding: 5px 9px; border-radius: 9px; background: #f4f7fc; font-size: 12px; color: var(--text-2); font-weight: 600; }
.cd-tag-row { display: flex; align-items: flex-start; gap: 10px; margin-top: 12px; }
.cd-tag-label { flex: none; font-size: 11.5px; color: var(--text-3); padding-top: 4px; width: 28px; }
.cd-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.cd-tags i { font-style: normal; font-size: 11.5px; padding: 3px 9px; background: #f2f6fd; color: #36527f; border-radius: 8px; }
.cd-ad { border: 1px solid var(--border); border-radius: 14px; padding: 13px; background: #fff; box-shadow: 0 3px 12px rgba(16,27,45,.04); }
.cd-ad-top { display: flex; align-items: center; gap: 8px; }
.cd-ad-logo { width: 30px; height: 30px; border-radius: 9px; display: flex; align-items: center; justify-content: center; flex: none; }
.cd-ad-logo svg { width: 15px; height: 15px; }
.cd-ad-top > div { display: flex; flex-direction: column; line-height: 1.32; }
.cd-ad-top b { font-size: 12px; color: var(--text); font-weight: 700; }
.cd-ad-top em { font-style: normal; font-size: 10.5px; color: var(--text-3); }
.cd-ad-more { margin-left: auto; color: var(--text-3); display: flex; }
.cd-ad-more svg { width: 16px; height: 16px; }
.cd-ad-text { font-size: 12.5px; line-height: 1.65; color: var(--text-2); margin: 10px 0; }
.cd-ad-card { border-radius: 11px; background: linear-gradient(135deg, #eef4ff 0%, #f8faff 50%, #ecfaf8 100%); padding: 16px 14px; }
.cd-ad-inner strong { display: block; font-size: 15px; line-height: 1.4; color: #102346; font-weight: 750; margin-bottom: 8px; }
.cd-ad-inner span { font-size: 11.5px; color: var(--brand-dark); font-weight: 650; }
.cd-ad-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 10px; padding-top: 9px; border-top: 1px solid #f0f3f8; font-size: 11px; color: var(--text-3); }
.cd-ad-foot span { display: inline-flex; align-items: center; gap: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cd-ad-foot svg { width: 12px; height: 12px; flex: none; }
.cd-ad-foot b { color: var(--brand-dark); font-weight: 650; white-space: nowrap; }
.cd-note { display: flex; gap: 6px; font-size: 11px; line-height: 1.6; color: var(--text-3); background: #fbfcfe; padding: 10px 12px; border-radius: 10px; }
.cd-note svg { width: 13px; height: 13px; flex: none; margin-top: 2px; }
:deep(.el-drawer.campaign-drawer) { width: min(460px, 100vw) !important; border-radius: 22px 0 0 22px; }
:deep(.el-drawer.campaign-drawer .el-drawer__body) { padding: 0; overflow-y: auto; }
@media (max-width: 500px) {
  .cd-hero { padding: 20px 16px 15px; }
  .cd-body { padding: 16px 16px 24px; gap: 16px; }
  .cd-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  :deep(.el-drawer.campaign-drawer) { border-radius: 0; }
}
</style>
