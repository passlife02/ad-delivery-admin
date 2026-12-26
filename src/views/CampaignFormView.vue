<template>
  <div class="page form-page">
    <div class="form-top">
      <router-link to="/campaigns" class="back-link"><component :is="ICONS.ArrowLeft" /> 返回广告计划</router-link>
      <div class="page-head">
        <div>
          <div class="page-eyebrow">{{ isEdit ? 'EDIT CAMPAIGN · 编辑计划' : 'NEW CAMPAIGN · 新建计划' }}</div>
          <h1 class="page-title">{{ isEdit ? '编辑广告计划' : '新建广告计划' }}</h1>
          <p class="page-sub">{{ isEdit ? '调整预算、受众或创意后保存，正在投放的计划会立即应用新设置。' : '按步骤完善投放目标、预算、受众与创意。保存为草稿可稍后继续，发布后即进入投放。' }}</p>
        </div>
      </div>
    </div>

    <el-form ref="formRef" :model="form" :rules="rules" label-position="top" class="form-layout" @submit.prevent>
      <div class="form-main">
        <section class="card form-card">
          <div class="fc-head"><span class="fc-num">01</span><div><h3>基本信息</h3><p>给计划起一个清晰的名字，并选择最贴近业务目标的投放目标与渠道。</p></div></div>
          <div class="fc-body">
            <el-form-item label="计划名称" prop="name">
              <el-input v-model="form.name" maxlength="60" show-word-limit placeholder="例如：GlowSkin 防晒乳｜欧美拉新" />
            </el-form-item>
            <div class="form-grid-2">
              <el-form-item label="投放目标" prop="objective">
                <el-select v-model="form.objective" class="w-full">
                  <el-option v-for="k in OBJECTIVE_KEYS" :key="k" :label="OBJECTIVES[k].label + ' · ' + OBJECTIVES[k].description" :value="k" />
                </el-select>
              </el-form-item>
              <el-form-item label="投放渠道" prop="channel">
                <el-select v-model="form.channel" class="w-full">
                  <el-option v-for="k in CHANNEL_KEYS" :key="k" :label="CHANNELS[k].label" :value="k" />
                </el-select>
              </el-form-item>
            </div>
            <div class="channel-pick">
              <button v-for="k in CHANNEL_KEYS" :key="k" type="button" class="channel-opt" :class="{ active: form.channel === k }" :style="{ '--ch': CHANNELS[k].color, '--ch-soft': CHANNELS[k].soft }" @click="form.channel = k">
                <ChannelIcon :channel="k" :size="34" /><span><b>{{ CHANNELS[k].label }}</b><em>{{ CHANNELS[k].description }}</em></span><i><Check /></i>
              </button>
            </div>
          </div>
        </section>

        <section class="card form-card">
          <div class="fc-head"><span class="fc-num">02</span><div><h3>预算与排期</h3><p>设置投放总预算、日消耗上限与排期，出价策略决定系统如何为您争取转化。</p></div></div>
          <div class="fc-body">
            <div class="form-grid-3">
              <el-form-item label="总预算（USD）" prop="totalBudget"><el-input-number v-model="form.totalBudget" :min="100" :max="10000000" :step="1000" controls-position="right" class="w-full" /></el-form-item>
              <el-form-item label="日预算（USD）" prop="dailyBudget"><el-input-number v-model="form.dailyBudget" :min="10" :max="1000000" :step="100" controls-position="right" class="w-full" /></el-form-item>
              <el-form-item label="出价策略" prop="bidStrategy">
                <el-select v-model="form.bidStrategy" class="w-full"><el-option v-for="k in BID_KEYS" :key="k" :label="BID_STRATEGIES[k].label" :value="k" /></el-select>
              </el-form-item>
            </div>
            <div class="form-grid-3">
              <el-form-item label="开始日期" prop="startDate"><el-date-picker v-model="form.startDate" type="date" value-format="YYYY-MM-DD" placeholder="选择开始日期" class="w-full" /></el-form-item>
              <el-form-item label="结束日期" prop="endDate"><el-date-picker v-model="form.endDate" type="date" value-format="YYYY-MM-DD" placeholder="选择结束日期" class="w-full" /></el-form-item>
              <el-form-item :label="bidLabel" prop="bid"><el-input-number v-model="form.bid" :min="0.01" :max="100000" :step="bidStrategy === 'lowest_cost' ? 0.5 : 1" :precision="2" controls-position="right" class="w-full" /></el-form-item>
            </div>
            <div class="budget-hint"><component :is="ICONS.InfoFilled" /> 计划周期共 {{ durationDays }} 天，折算日均预算约 <b class="num">{{ formatMoney(durationDays > 0 ? form.totalBudget / durationDays : 0, 0) }}</b>；日预算上限 <b class="num">{{ formatMoney(form.dailyBudget, 0) }}</b>。{{ budgetWarn }}</div>
          </div>
        </section>

        <section class="card form-card">
          <div class="fc-head"><span class="fc-num">03</span><div><h3>受众定向</h3><p>选择目标市场、语言、年龄、设备与兴趣，决定广告投给谁。</p></div></div>
          <div class="fc-body">
            <el-form-item label="投放市场" prop="markets">
              <div class="market-grid">
                <button v-for="m in MARKETS" :key="m.code" type="button" class="market-opt" :class="{ active: form.markets.includes(m.code) }" @click="toggleMarket(m.code)">
                  <span class="m-flag">{{ m.flag }}</span><span class="m-name">{{ m.name }}</span><em>{{ m.language }}</em><i><Check /></i>
                </button>
              </div>
            </el-form-item>
            <div class="lang-line">自动匹配语言：
              <span v-for="lang in selectedLanguages" :key="lang" class="lang-chip">{{ lang }}</span>
              <em v-if="!selectedLanguages.length">请先选择市场</em>
            </div>
            <div class="form-grid-2">
              <el-form-item label="年龄范围" prop="ageMin">
                <div class="age-range"><span>最低</span><el-input-number v-model="form.ageMin" :min="13" :max="65" controls-position="right" /><span>最高</span><el-input-number v-model="form.ageMax" :min="13" :max="65" controls-position="right" /><span>岁</span></div>
              </el-form-item>
              <el-form-item label="性别" prop="genders">
                <el-checkbox-group v-model="form.genders" @change="onGenderChange"><el-checkbox v-for="g in GENDER_OPTIONS" :key="g" :label="g" :value="g">{{ g }}</el-checkbox></el-checkbox-group>
              </el-form-item>
            </div>
            <el-form-item label="设备" prop="devices"><el-checkbox-group v-model="form.devices"><el-checkbox v-for="d in DEVICE_OPTIONS" :key="d" :label="d" :value="d">{{ d }}</el-checkbox></el-checkbox-group></el-form-item>
            <el-form-item label="兴趣标签（至少选 1 个）" prop="interests">
              <div class="chip-grid"><button v-for="it in INTERESTS" :key="it" type="button" class="choose-chip" :class="{ active: form.interests.includes(it) }" @click="toggle(form.interests, it)">{{ it }}<i v-if="form.interests.includes(it)"><Check /></i></button></div>
            </el-form-item>
            <el-form-item label="版位（至少选 1 个）" prop="placements">
              <div class="placements"><button v-for="p in PLACEMENT_OPTIONS" :key="p.value" type="button" class="placement-opt" :class="{ active: form.placements.includes(p.value) }" @click="toggle(form.placements, p.value)"><span><b>{{ p.value }}</b><em>{{ p.desc }}</em></span><i><Check /></i></button></div>
            </el-form-item>
          </div>
        </section>

        <section class="card form-card">
          <div class="fc-head"><span class="fc-num">04</span><div><h3>广告创意</h3><p>撰写吸引目标受众的标题与正文，右侧实时预览广告呈现效果。</p></div></div>
          <div class="fc-body">
            <el-form-item label="广告标题 Headline" prop="headline"><el-input v-model="form.headline" maxlength="60" show-word-limit placeholder="例如：Summer, but make it glow." /></el-form-item>
            <el-form-item label="广告正文 Primary text" prop="primaryText"><el-input v-model="form.primaryText" type="textarea" :rows="3" maxlength="200" show-word-limit placeholder="用一两句话讲清楚卖点与行动理由…" /></el-form-item>
            <div class="form-grid-2">
              <el-form-item label="行动号召 CTA" prop="cta"><el-select v-model="form.cta" class="w-full"><el-option v-for="c in CTA_OPTIONS" :key="c" :label="c" :value="c" /></el-select></el-form-item>
              <el-form-item label="落地页链接" prop="destinationUrl"><el-input v-model="form.destinationUrl" placeholder="https://brand.example.com/landing" /></el-form-item>
            </div>
          </div>
        </section>
      </div>

      <aside class="form-aside">
        <div class="card preview-card">
          <div class="pc-head"><span>实时预览</span><span class="preview-tag">{{ CHANNELS[form.channel].label }}</span></div>
          <div class="ad-preview">
            <div class="ap-top"><span class="ap-logo" :style="{ background: CHANNELS[form.channel].soft, color: CHANNELS[form.channel].color }"><component :is="ICONS[CHANNELS[form.channel].icon]" /></span><div><b>Globex Commerce</b><em>Sponsored · {{ formatMoney(form.dailyBudget || 0, 0) }}/天</em></div><MoreFilled class="ap-more" /></div>
            <p class="ap-text">{{ form.primaryText || '在这里输入广告正文，让受众一眼看懂你的卖点。' }}</p>
            <div class="ap-visual" :style="{ background: 'linear-gradient(135deg, ' + CHANNELS[form.channel].soft + ' 0%, #ffffff 58%, #eef4ff 100%)' }"><span>{{ CHANNELS[form.channel].short }}</span><strong>{{ form.headline || '你的广告标题' }}</strong><em>{{ OBJECTIVES[form.objective].label }} · {{ OBJECTIVES[form.objective].description }}</em></div>
            <div class="ap-foot"><span class="ap-url">{{ hostPreview }}</span><span class="ap-cta">{{ form.cta }}</span></div>
          </div>
          <div class="pc-summary">
            <div><span>投放市场</span><b>{{ form.markets.length ? form.markets.map(m => MARKET_MAP[m]?.flag).join(' ') : '未选择' }}</b></div>
            <div><span>受众年龄</span><b>{{ form.ageMin }}–{{ form.ageMax }} 岁{{ form.genders.length ? ' · ' + form.genders.join('/') : '' }}</b></div>
            <div><span>兴趣标签</span><b>{{ form.interests.length }} 个</b></div>
            <div><span>投放版位</span><b>{{ form.placements.length }} 个</b></div>
            <div><span>开售周期</span><b>{{ form.startDate }} 至 {{ form.endDate }}</b></div>
          </div>
          <div class="pc-note"><component :is="ICONS.InfoFilled" /> 发布后将按预算与出价策略生成模拟投放数据，可在总览与洞察中查看效果。</div>
        </div>
      </aside>
    </el-form>

    <div class="form-footer">
      <div class="ff-note"><component :is="ICONS.InfoFilled" /> {{ isEdit ? '修改会立即保存到本机演示数据。' : '发布后计划会立即进入投放列表，可随时暂停或编辑。' }}</div>
      <div class="ff-actions">
        <button class="btn btn-ghost" type="button" @click="cancel">取消</button>
        <template v-if="isEdit">
          <button v-if="originalStatus === 'draft'" class="btn btn-ghost" type="button" :disabled="saving" @click="save('draft')"><component :is="ICONS.Document" /> 保存为草稿</button>
          <button class="btn btn-primary" type="button" :disabled="saving" @click="save(originalStatus === 'draft' ? 'publish' : 'keep')"><component :is="ICONS.Check" /> {{ originalStatus === 'draft' ? '保存并发布' : '保存修改' }}</button>
        </template>
        <template v-else>
          <button class="btn btn-ghost" type="button" :disabled="saving" @click="save('draft')"><component :is="ICONS.Document" /> 保存为草稿</button>
          <button class="btn btn-primary" type="button" :disabled="saving" @click="save('publish')"><component :is="ICONS.Promotion" /> 保存并发布</button>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { MoreFilled } from '@element-plus/icons-vue'
import { useCampaignStore } from '@/store/campaign'
import type { CampaignDraft, CampaignStatus } from '@/types'
import { BID_KEYS, BID_STRATEGIES, CHANNELS, CHANNEL_KEYS, CTA_OPTIONS, DEVICE_OPTIONS, GENDER_OPTIONS, INTERESTS, LANGUAGES, MARKETS, MARKET_MAP, OBJECTIVES, OBJECTIVE_KEYS, PLACEMENT_OPTIONS } from '@/data/catalog'
import { addDays, formatMoney } from '@/utils/format'
import { DEMO_TODAY } from '@/data/seed'
import { ICONS } from '@/utils/icons'
import ChannelIcon from '@/components/ChannelIcon.vue'

const route = useRoute()
const router = useRouter()
const store = useCampaignStore()
const formRef = ref<FormInstance>()
const saving = ref(false)
const editId = computed(() => (route.name === 'campaign-edit' ? String(route.params.id) : ''))
const isEdit = computed(() => !!editId.value)
const originalStatus = ref<CampaignStatus>('draft')

function emptyDraft(): CampaignDraft {
  return {
    name: '', channel: 'video', objective: 'conversions', markets: ['US'], languages: ['英语'], dailyBudget: 1800, totalBudget: 54000,
    bidStrategy: 'lowest_cost', bid: 5, startDate: DEMO_TODAY, endDate: addDays(DEMO_TODAY, 29), ageMin: 18, ageMax: 44, genders: ['全部'],
    devices: ['移动端 iOS', '移动端 Android'], interests: ['美妆个护', '时尚穿搭'], placements: ['沉浸式竖屏', '信息流'], headline: '', primaryText: '',
    cta: '立即购买', destinationUrl: 'https://brand.example.com/landing'
  }
}
const form = reactive<CampaignDraft>(emptyDraft())

const bidLabel = computed(() => form.bidStrategy === 'cost_cap' ? '目标转化成本（USD）' : form.bidStrategy === 'bid_cap' ? '目标出价（USD）' : '参考目标出价（USD）')
const selectedLanguages = computed(() => Array.from(new Set(form.markets.map(code => MARKET_MAP[code]?.language).filter((x): x is string => !!x && LANGUAGES.includes(x)))))
const durationDays = computed(() => {
  const a = new Date(form.startDate + 'T00:00:00').getTime(); const b = new Date(form.endDate + 'T00:00:00').getTime()
  if (Number.isNaN(a) || Number.isNaN(b)) return 0
  return Math.round((b - a) / 86400000) + 1
})
const budgetWarn = computed(() => {
  if (form.endDate < form.startDate) return '结束日期不能早于开始日期。'
  if (form.dailyBudget * durationDays.value < form.totalBudget) return '按当前日预算可能在排期内花不完总预算，建议提高日预算或延长排期。'
  return '日预算 × 周期可覆盖总预算，排期健康。'
})
const hostPreview = computed(() => { try { return new URL(form.destinationUrl).host } catch (e) { return 'brand.example.com' } })

function toggle(list: string[], value: string): void {
  const i = list.indexOf(value)
  if (i >= 0) { if (list.length > 1) list.splice(i, 1) } else list.push(value)
}
function toggleMarket(code: string): void { toggle(form.markets, code) }
function onGenderChange(vals: Array<string | number | boolean>): void {
  const next = vals.map(String)
  if (next.includes('全部') && next.length > 1) {
    const last = next[next.length - 1]
    form.genders = last === '全部' ? ['全部'] : [last]
  }
}
function validateMoneyBudget(_rule: unknown, value: number, callback: (err?: Error) => void): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) callback(new Error('请输入大于 0 的金额'))
  else if (value < 100) callback(new Error('总预算至少为 $100'))
  else callback()
}
function validateDaily(_rule: unknown, value: number, callback: (err?: Error) => void): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) callback(new Error('请输入大于 0 的日预算'))
  else if (value > form.totalBudget) callback(new Error('日预算不应高于总预算'))
  else callback()
}
function validateEnd(_rule: unknown, value: string, callback: (err?: Error) => void): void {
  if (!value) callback(new Error('请选择结束日期'))
  else if (form.startDate && value < form.startDate) callback(new Error('结束日期不能早于开始日期'))
  else callback()
}
function validateAge(_rule: unknown, value: number, callback: (err?: Error) => void): void {
  if (!Number.isFinite(value) || value < 13 || value > 65) callback(new Error('年龄需在 13–65 岁之间'))
  else if (value > form.ageMax) callback(new Error('最低年龄不能大于最高年龄'))
  else callback()
}
function validateUrl(_rule: unknown, value: string, callback: (err?: Error) => void): void {
  if (!value) callback(new Error('请输入落地页链接'))
  else if (!/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(value)) callback(new Error('请输入有效的 http(s) 链接'))
  else callback()
}
const rules = reactive<FormRules>({
  name: [{ required: true, message: '请输入计划名称', trigger: 'blur' }, { min: 3, max: 60, message: '计划名称长度应为 3–60 个字符', trigger: 'blur' }],
  objective: [{ required: true, message: '请选择投放目标', trigger: 'change' }],
  channel: [{ required: true, message: '请选择投放渠道', trigger: 'change' }],
  totalBudget: [{ validator: validateMoneyBudget, trigger: 'change' }],
  dailyBudget: [{ validator: validateDaily, trigger: 'change' }],
  bidStrategy: [{ required: true, message: '请选择出价策略', trigger: 'change' }],
  bid: [{ required: true, message: '请输入出价', trigger: 'change' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }, { validator: validateEnd, trigger: 'change' }],
  markets: [{ type: 'array', required: true, min: 1, message: '至少选择一个投放市场', trigger: 'change' }],
  ageMin: [{ validator: validateAge, trigger: 'change' }],
  genders: [{ type: 'array', required: true, min: 1, message: '至少选择一种性别', trigger: 'change' }],
  devices: [{ type: 'array', required: true, min: 1, message: '至少选择一种设备', trigger: 'change' }],
  interests: [{ type: 'array', required: true, min: 1, message: '至少选择一个兴趣标签', trigger: 'change' }],
  placements: [{ type: 'array', required: true, min: 1, message: '至少选择一个版位', trigger: 'change' }],
  headline: [{ required: true, message: '请输入广告标题', trigger: 'blur' }, { min: 2, max: 60, message: '标题长度应为 2–60 个字符', trigger: 'blur' }],
  primaryText: [{ required: true, message: '请输入广告正文', trigger: 'blur' }, { min: 5, max: 200, message: '正文长度应为 5–200 个字符', trigger: 'blur' }],
  cta: [{ required: true, message: '请选择行动号召', trigger: 'change' }],
  destinationUrl: [{ validator: validateUrl, trigger: 'blur' }]
})

onMounted(() => {
  if (!isEdit.value) return
  const c = store.getById(editId.value)
  if (!c) {
    ElMessage.error('要编辑的广告计划不存在')
    router.replace('/campaigns')
    return
  }
  originalStatus.value = c.status
  const draft: CampaignDraft = {
    name: c.name, channel: c.channel, objective: c.objective, markets: [...c.markets], languages: [...c.languages], dailyBudget: c.dailyBudget, totalBudget: c.totalBudget,
    bidStrategy: c.bidStrategy, bid: c.bid, startDate: c.startDate, endDate: c.endDate, ageMin: c.ageMin, ageMax: c.ageMax, genders: [...c.genders], devices: [...c.devices],
    interests: [...c.interests], placements: [...c.placements], headline: c.headline, primaryText: c.primaryText, cta: c.cta, destinationUrl: c.destinationUrl
  }
  Object.assign(form, draft)
})

async function save(mode: 'draft' | 'publish' | 'keep'): Promise<void> {
  if (!formRef.value) return
  try {
    const ok = await formRef.value.validate().catch(() => false)
    if (!ok) { ElMessage.warning('请先检查并修正表单中标红的必填项'); return }
    saving.value = true
    if (form.markets.length === 0 || form.interests.length === 0 || form.placements.length === 0) { ElMessage.warning('受众定向尚未填写完整'); return }
    if (form.ageMin > form.ageMax) { ElMessage.warning('最低年龄不能大于最高年龄'); return }
    const payload: CampaignDraft = JSON.parse(JSON.stringify({ ...form, name: form.name.trim(), languages: selectedLanguages.value, totalBudget: Math.round(form.totalBudget), dailyBudget: Math.round(form.dailyBudget), bid: Math.round(form.bid * 100) / 100 }))
    if (isEdit.value) {
      const status = mode === 'publish' ? 'active' : mode === 'draft' ? 'draft' : originalStatus.value
      store.updateCampaign(editId.value, payload, status)
      ElMessage.success(status === 'active' && originalStatus.value === 'draft' ? '计划已保存并发布' : '计划修改已保存')
    } else {
      const created = store.addCampaign(payload, mode === 'publish' ? 'active' : 'draft')
      ElMessage.success(mode === 'publish' ? `计划已发布，ID：${created.id}` : `已保存为草稿，ID：${created.id}`)
    }
    router.push('/campaigns')
  } finally { saving.value = false }
}
function cancel(): void { router.push('/campaigns') }
</script>

<style scoped lang="scss">
.form-top { margin-bottom: 16px; }
.back-link { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 650; color: var(--text-2); margin-bottom: 12px; }
.back-link:hover { color: var(--brand); }
.back-link svg { width: 13px; height: 13px; }
.form-layout { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 16px; align-items: start; }
.form-main { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.form-card { padding: 0; overflow: hidden; }
.fc-head { display: flex; align-items: flex-start; gap: 12px; padding: 20px 24px 16px; border-bottom: 1px solid #eef2f7; background: linear-gradient(180deg, #fbfcff 0%, #ffffff 100%); }
.fc-num { flex: none; width: 34px; height: 34px; border-radius: 11px; background: #edf3ff; color: var(--brand-dark); font-family: var(--font-num); font-weight: 800; font-size: 12px; display: flex; align-items: center; justify-content: center; }
.fc-head h3 { font-size: 15px; font-weight: 750; color: var(--text); margin-bottom: 3px; }
.fc-head p { font-size: 12px; line-height: 1.55; color: var(--text-3); }
.fc-body { padding: 20px 24px 8px; }
.form-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 16px; }
.form-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 14px; }
.w-full { width: 100%; }
:deep(.el-form-item) { margin-bottom: 18px; }
:deep(.el-form-item__label) { font-size: 12px; font-weight: 650; color: var(--text-2); padding-bottom: 5px !important; line-height: 1.4; }
:deep(.el-input-number .el-input__inner) { text-align: left; font-family: var(--font-num); }
.channel-pick { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 12px; }
.channel-opt { position: relative; display: flex; align-items: center; gap: 10px; padding: 11px 12px; border-radius: 12px; border: 1px solid var(--border); background: #fff; text-align: left; cursor: pointer; transition: all .16s ease; }
.channel-opt:hover { border-color: var(--ch); }
.channel-opt.active { border-color: var(--ch); background: var(--ch-soft); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ch) 10%, transparent); }
.channel-opt > span:not(.channel-icon) { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.channel-opt b { font-size: 12.5px; font-weight: 700; color: var(--text); }
.channel-opt em { font-style: normal; font-size: 10.8px; color: var(--text-3); line-height: 1.45; }
.channel-opt > i { display: none; flex: none; width: 18px; height: 18px; border-radius: 50%; background: var(--ch); color: #fff; align-items: center; justify-content: center; font-style: normal; }
.channel-opt > i svg { width: 11px; height: 11px; }
.channel-opt.active > i { display: flex; }
.budget-hint { display: flex; align-items: flex-start; gap: 6px; flex-wrap: wrap; padding: 10px 12px; margin-bottom: 16px; background: #f7faff; border: 1px solid #e2ecfc; border-radius: 10px; font-size: 11.5px; line-height: 1.6; color: var(--text-2); }
.budget-hint > svg { width: 13px; height: 13px; flex: none; margin-top: 3px; color: var(--brand); }
.budget-hint b { color: var(--text); font-weight: 700; }
.market-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; width: 100%; }
.market-opt { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 10px 9px; border-radius: 11px; border: 1px solid var(--border); background: #fff; cursor: pointer; text-align: left; min-width: 0; transition: all .15s ease; }
.market-opt:hover { border-color: #b7caec; background: #fafcff; }
.market-opt.active { border-color: #7da4f6; background: #f0f6ff; box-shadow: 0 0 0 3px rgba(37,99,235,.06); }
.m-flag { font-size: 18px; line-height: 1.1; }
.m-name { font-size: 11.5px; font-weight: 650; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.market-opt em { font-style: normal; font-size: 10px; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.market-opt > i { position: absolute; top: 5px; right: 5px; display: none; width: 15px; height: 15px; border-radius: 50%; background: var(--brand); color: #fff; align-items: center; justify-content: center; }
.market-opt > i svg { width: 9px; height: 9px; }
.market-opt.active > i { display: flex; }
.lang-line { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 11.5px; color: var(--text-3); margin: -8px 0 16px; }
.lang-line em { font-style: normal; color: var(--text-3); }
.lang-chip { padding: 2px 8px; border-radius: 6px; background: #eef4ff; color: #365a9f; font-size: 11px; font-weight: 600; }
.age-range { display: flex; align-items: center; gap: 8px; width: 100%; font-size: 11.5px; color: var(--text-3); white-space: nowrap; }
.age-range :deep(.el-input-number) { flex: 1; width: auto; min-width: 0; }
.chip-grid { display: flex; flex-wrap: wrap; gap: 8px; }
.choose-chip { position: relative; display: inline-flex; align-items: center; gap: 4px; padding: 6px 12px; border-radius: 9px; border: 1px solid var(--border); background: #fff; font-size: 12px; color: var(--text-2); cursor: pointer; transition: all .15s ease; }
.choose-chip:hover { border-color: #a9c2f3; color: var(--brand-dark); }
.choose-chip.active { border-color: #8eb2f8; background: #eef5ff; color: var(--brand-dark); font-weight: 650; }
.choose-chip i { display: inline-flex; font-style: normal; }
.choose-chip i svg { width: 11px; height: 11px; }
.placements { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; width: 100%; }
.placement-opt { display: flex; align-items: center; gap: 8px; padding: 9px 11px; border-radius: 11px; border: 1px solid var(--border); background: #fff; text-align: left; cursor: pointer; transition: all .15s ease; }
.placement-opt:hover { border-color: #a9c2f3; }
.placement-opt.active { border-color: #8eb2f8; background: #f2f7ff; }
.placement-opt > span { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.placement-opt b { font-size: 12px; font-weight: 650; color: var(--text); }
.placement-opt em { font-style: normal; font-size: 10.5px; color: var(--text-3); }
.placement-opt > i { display: none; flex: none; width: 16px; height: 16px; border-radius: 5px; background: var(--brand); color: #fff; align-items: center; justify-content: center; }
.placement-opt > i svg { width: 10px; height: 10px; }
.placement-opt.active > i { display: flex; }
.form-aside { position: sticky; top: 86px; min-width: 0; }
.preview-card { padding: 18px 18px 16px; }
.pc-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; font-size: 13px; font-weight: 750; color: var(--text); }
.preview-tag { font-size: 10.5px; font-weight: 600; color: var(--text-3); background: #f3f6fb; padding: 3px 8px; border-radius: 6px; }
.ad-preview { border: 1px solid #e5ebf4; border-radius: 14px; padding: 13px; background: #fff; box-shadow: 0 8px 22px rgba(25, 43, 78, .06); }
.ap-top { display: flex; align-items: center; gap: 8px; }
.ap-logo { width: 30px; height: 30px; border-radius: 9px; display: flex; align-items: center; justify-content: center; flex: none; }
.ap-logo svg { width: 15px; height: 15px; }
.ap-top > div { display: flex; flex-direction: column; line-height: 1.35; }
.ap-top b { font-size: 12px; font-weight: 700; color: var(--text); }
.ap-top em { font-style: normal; font-size: 10.5px; color: var(--text-3); }
.ap-more { margin-left: auto; width: 16px; height: 16px; color: var(--text-3); }
.ap-text { font-size: 12px; line-height: 1.65; color: var(--text-2); margin: 10px 0; min-height: 40px; white-space: pre-wrap; word-break: break-word; }
.ap-visual { border-radius: 11px; padding: 16px 14px; min-height: 132px; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.ap-visual span { font-size: 10px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--brand-dark); }
.ap-visual strong { font-size: 17px; font-weight: 800; line-height: 1.32; color: #132850; letter-spacing: -0.01em; word-break: break-word; }
.ap-visual em { font-style: normal; font-size: 10.5px; color: #5e7190; line-height: 1.5; }
.ap-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 11px; padding-top: 10px; border-top: 1px solid #f0f3f8; }
.ap-url { font-size: 10.5px; color: var(--text-3); font-family: var(--font-num); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ap-cta { font-size: 11px; font-weight: 700; color: var(--brand-dark); white-space: nowrap; }
.pc-summary { margin-top: 16px; padding-top: 4px; display: flex; flex-direction: column; gap: 0; }
.pc-summary > div { display: flex; justify-content: space-between; gap: 8px; align-items: baseline; padding: 8px 0; border-bottom: 1px dashed #eef2f7; font-size: 11.5px; }
.pc-summary span { color: var(--text-3); flex: none; }
.pc-summary b { color: var(--text-2); font-weight: 650; text-align: right; word-break: break-word; }
.pc-note { display: flex; gap: 5px; margin-top: 13px; font-size: 10.8px; line-height: 1.6; color: var(--text-3); }
.pc-note svg { width: 12px; height: 12px; flex: none; margin-top: 3px; }
.form-footer { position: sticky; bottom: 0; z-index: 20; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 16px; padding: 13px 18px; background: rgba(255,255,255,.93); backdrop-filter: blur(12px); border: 1px solid var(--border); border-radius: 14px; box-shadow: 0 -6px 24px rgba(20, 38, 70, .06); }
.ff-note { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--text-3); }
.ff-note svg { width: 13px; height: 13px; }
.ff-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-left: auto; }
@media (max-width: 1100px) {
  .form-layout { grid-template-columns: 1fr; }
  .form-aside { position: static; order: -1; }
  .preview-card { display: grid; grid-template-columns: 1fr 1fr; gap: 0 18px; align-items: start; }
  .pc-head, .pc-note { grid-column: 1 / -1; }
  .pc-summary { margin-top: 0; }
}
@media (max-width: 760px) {
  .fc-head { padding: 16px 16px 13px; }
  .fc-body { padding: 16px 16px 4px; }
  .form-grid-2, .form-grid-3 { grid-template-columns: 1fr; }
  .channel-pick { grid-template-columns: 1fr; }
  .market-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .placements { grid-template-columns: 1fr; }
  .preview-card { display: block; }
  .pc-summary { margin-top: 16px; }
  .ff-note { display: none; }
  .form-footer { padding: 11px 12px; }
  .ff-actions { width: 100%; }
  .ff-actions .btn { flex: 1; justify-content: center; }
}
</style>
