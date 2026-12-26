<template>
  <div class="app-shell">
    <div v-if="isMobile && mobileOpen" class="mobile-backdrop" @click="mobileOpen = false"></div>
    <aside class="sidebar" :class="{ collapsed: collapsed && !isMobile, 'mobile-open': mobileOpen }" aria-label="主导航">
      <div class="brand">
        <div class="brand-logo" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none"><path d="M16 4.5 26.5 25.5 16 20.6 5.5 25.5 16 4.5Z" fill="#fff"/><path d="M16 4.5 20.6 20 16 17.3V4.5Z" fill="#a8c6ff"/></svg>
        </div>
        <div class="brand-text">
          <strong>AdPilot</strong>
          <span>投放台</span>
        </div>
        <button class="collapse-btn" type="button" :aria-label="isMobile ? '关闭侧栏' : (collapsed ? '展开侧栏' : '折叠侧栏')" :aria-expanded="!collapsed" :title="isMobile ? '关闭' : (collapsed ? '展开侧栏' : '折叠侧栏')" @click="toggleSidebar">
          <component :is="isMobile ? Close : (collapsed ? Expand : Fold)" />
        </button>
      </div>

      <div class="workspace" :title="collapsed && !isMobile ? 'Globex Commerce · 全球化增长团队' : ''">
        <div class="ws-avatar">G</div>
        <div class="ws-text">
          <strong>Globex Commerce</strong>
          <span>全球化增长团队</span>
        </div>
        <ArrowDown class="ws-arrow" />
      </div>

      <nav class="nav">
        <div class="nav-label">工作台</div>
        <router-link to="/dashboard" class="nav-item" active-class="active" :title="collapsed ? '投放总览' : ''">
          <component :is="ICONS.Odometer" /><span class="nav-text">投放总览</span>
        </router-link>
        <router-link to="/campaigns" class="nav-item" active-class="active" :exact-active-class="''" :class="{ 'is-parent-active': route.path.startsWith('/campaigns') && route.name !== 'campaigns' }" :title="collapsed ? '广告计划' : ''">
          <component :is="ICONS.Promotion" /><span class="nav-text">广告计划</span>
          <span v-if="!collapsed || isMobile" class="nav-count">{{ store.campaigns.length }}</span>
        </router-link>
        <router-link to="/insights" class="nav-item" active-class="active" :title="collapsed ? '数据洞察' : ''">
          <component :is="ICONS.DataAnalysis" /><span class="nav-text">数据洞察</span>
        </router-link>

        <div class="nav-label nav-label-gap">快速开始</div>
        <router-link to="/campaigns/new" class="nav-item nav-item-create" active-class="active" :title="collapsed ? '新建广告计划' : ''">
          <component :is="ICONS.Plus" /><span class="nav-text">新建广告计划</span>
        </router-link>
      </nav>

      <div class="side-spacer"></div>

      <div class="side-tip">
        <div class="tip-badge"><component :is="ICONS.Lightning" /> 今日投放建议</div>
        <p>优先为 ROAS 领先的渠道加预算，同时复盘低效计划的素材疲劳。</p>
        <router-link to="/insights" class="tip-link">查看数据洞察 <ArrowRight /></router-link>
      </div>

      <div class="side-user">
        <div class="user-avatar">D</div>
        <div class="user-text">
          <strong>Demo 体验账号</strong>
          <span>投放优化师 · 演示工作区</span>
        </div>
        <el-dropdown trigger="click" placement="top-end" @command="onUserCommand">
          <button class="user-more" type="button" aria-label="账号与演示数据操作"><MoreFilled /></button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="reset"><component :is="ICONS.Refresh" style="width:14px;height:14px" /> 重置演示数据</el-dropdown-item>
              <el-dropdown-item command="about"><component :is="ICONS.InfoFilled" style="width:14px;height:14px" /> 关于 AdPilot</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </aside>

    <div class="main-area">
      <header class="topbar">
        <button class="mobile-menu-btn" type="button" aria-label="打开侧栏" @click="mobileOpen = true"><Menu /></button>
        <div class="crumbs">
          <span>AdPilot</span><i>/</i><strong>{{ currentTitle }}</strong>
        </div>
        <div class="topbar-right">
          <div class="search-box">
            <Search />
            <input ref="searchInput" v-model="keyword" type="text" placeholder="搜索计划名称或 ID…" aria-label="搜索广告计划" @focus="searchOpen = true" @keydown.enter="goSearch" @keydown.esc="searchOpen = false" @blur="onSearchBlur" />
            <div v-if="searchOpen" class="search-pop">
              <template v-if="keyword.trim()">
                <button v-for="item in suggestions" :key="item.id" type="button" class="sp-item" @mousedown.prevent="pickSuggest(item)">
                  <ChannelIcon :channel="item.channel" :size="28" />
                  <span class="sp-text"><b>{{ item.name }}</b><em>{{ item.id }}</em></span>
                  <StatusPill :status="item.status" />
                </button>
                <div v-if="!suggestions.length" class="sp-empty">没有找到匹配「{{ keyword.trim() }}」的广告计划</div>
                <button v-if="suggestions.length" type="button" class="sp-all" @mousedown.prevent="goSearch">查看全部搜索结果 <ArrowRight /></button>
              </template>
              <div v-else class="sp-hint">
                <strong>快速查找</strong>
                <span>输入计划名称、活动主题或 cmp_ 开头 ID</span>
                <div class="sp-hot">
                  <button v-for="item in recent" :key="item.id" type="button" @mousedown.prevent="pickSuggest(item)"><ChannelIcon :channel="item.channel" :size="20" />{{ item.name.split('｜')[0] }}</button>
                </div>
              </div>
            </div>
          </div>
          <span class="demo-pill"><i></i>Demo 数据</span>
          <el-popover v-model:visible="noticeOpen" placement="bottom-end" :width="330" trigger="click" popper-class="adpilot-pop">
            <template #reference>
              <button class="top-icon-btn" type="button" aria-label="查看提醒"><Bell /><i class="badge-dot"></i></button>
            </template>
            <div class="notice-panel">
              <div class="np-head"><strong>智能提醒</strong><span>{{ tips.length }} 条新观察</span></div>
              <button v-for="tip in tips.slice(0, 3)" :key="tip.id" type="button" class="np-item" @click="goTip(tip)">
                <span class="np-dot" :class="tip.tone"></span>
                <span class="np-text"><b>{{ tip.title }}</b><em>{{ tip.body }}</em></span>
              </button>
              <div class="np-foot"><router-link to="/insights" @click="noticeOpen = false">查看全部洞察 <ArrowRight /></router-link></div>
            </div>
          </el-popover>
          <div class="top-avatar" title="Demo 体验账号">D</div>
        </div>
      </header>

      <main class="page-body">
        <router-view v-slot="{ Component }">
          <transition name="page-fade" mode="out-in">
            <component :is="Component" :key="route.fullPath" />
          </transition>
        </router-view>
      </main>
      <footer class="app-footer">
        <span>AdPilot 投放台 · 演示数据每日 09:30 更新</span>
        <span>Built with Vue 3 · TypeScript · Element Plus · Webpack 5</span>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { ArrowDown, ArrowRight, Close, Expand, Fold, Menu, MoreFilled, Search } from '@element-plus/icons-vue'
import { useCampaignStore } from '@/store/campaign'
import { buildTips, type Tip } from '@/utils/analytics'
import { ICONS } from '@/utils/icons'
import ChannelIcon from '@/components/ChannelIcon.vue'
import StatusPill from '@/components/StatusPill.vue'

const route = useRoute()
const router = useRouter()
const store = useCampaignStore()

const isMobile = ref(typeof window !== 'undefined' ? window.innerWidth < 960 : false)
const collapsed = ref(typeof localStorage !== 'undefined' ? localStorage.getItem('adpilot:sidebar-collapsed') === '1' : false)
const mobileOpen = ref(false)
const keyword = ref('')
const searchOpen = ref(false)
const noticeOpen = ref(false)
const searchInput = ref<HTMLInputElement | null>(null)

const currentTitle = computed(() => (route.meta.title as string) || '投放总览')
const tips = computed<Tip[]>(() => buildTips(store.campaigns))
const suggestions = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  if (!q) return []
  return store.campaigns.filter(c => c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q)).slice(0, 6)
})
const recent = computed(() => store.campaigns.filter(c => c.status === 'active').slice(0, 3))

function toggleSidebar(): void {
  if (isMobile.value) { mobileOpen.value = !mobileOpen.value; return }
  collapsed.value = !collapsed.value
  try { localStorage.setItem('adpilot:sidebar-collapsed', collapsed.value ? '1' : '0') } catch (e) { /* ignore */ }
}
function onResize(): void {
  isMobile.value = window.innerWidth < 960
  if (!isMobile.value) mobileOpen.value = false
}
function pickSuggest(item: { id: string; name: string }): void {
  keyword.value = ''
  searchOpen.value = false
  router.push({ name: 'campaigns', query: { q: item.id } })
}
function goSearch(): void {
  const q = keyword.value.trim()
  keyword.value = ''
  searchOpen.value = false
  router.push({ name: 'campaigns', query: q ? { q } : {} })
}
function onSearchBlur(): void {
  window.setTimeout(() => { searchOpen.value = false }, 140)
}
function goTip(tip: Tip): void {
  noticeOpen.value = false
  router.push(tip.to as any)
}
async function onUserCommand(command: string): Promise<void> {
  if (command === 'reset') {
    try {
      await ElMessageBox.confirm('将恢复 18 个演示广告计划，你在本机新建或修改的内容会被清除。', '重置演示数据', { confirmButtonText: '确认重置', cancelButtonText: '再想想', type: 'warning' })
      store.resetDemo()
      ElMessage.success('演示数据已恢复')
      router.push('/dashboard')
    } catch (e) { /* user cancelled */ }
  } else if (command === 'about') {
    ElMessageBox.alert('AdPilot 投放台是面向国际化广告业务的 Vue 3 演示后台：支持投放总览、计划全生命周期管理与数据洞察。所有数据均为本地演示。', '关于 AdPilot', { confirmButtonText: '知道了' })
  }
}

watch(() => route.fullPath, () => { mobileOpen.value = false; searchOpen.value = false })
onMounted(() => window.addEventListener('resize', onResize))
onBeforeUnmount(() => window.removeEventListener('resize', onResize))
</script>

<style scoped lang="scss">
.app-shell { display: flex; min-height: 100vh; background: var(--bg); }

/* ============ Sidebar ============ */
.sidebar {
  position: sticky; top: 0; align-self: flex-start;
  flex: 0 0 auto; width: 238px; height: 100vh; overflow: hidden;
  display: flex; flex-direction: column;
  padding: 22px 14px 16px;
  color: #b6c4da;
  background:
    radial-gradient(340px 240px at -15% -5%, rgba(52, 111, 255, 0.38), transparent 65%),
    radial-gradient(260px 220px at 120% 102%, rgba(14, 165, 163, 0.22), transparent 65%),
    linear-gradient(180deg, #0a1528 0%, #0d1b31 55%, #0b172c 100%);
  transition: width .32s cubic-bezier(.2, .8, .25, 1), padding .32s cubic-bezier(.2, .8, .25, 1), transform .28s ease;
  z-index: 50;
}
.sidebar.collapsed { width: 76px; padding-left: 12px; padding-right: 12px; }
.brand { display: flex; align-items: center; gap: 10px; padding: 0 4px 0 3px; height: 42px; margin-bottom: 22px; position: relative; }
.brand-logo { width: 34px; height: 34px; border-radius: 11px; flex: none; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #3b7bff 0%, #1d4ed8 100%); box-shadow: 0 8px 16px rgba(37, 99, 235, 0.35), inset 0 1px 0 rgba(255,255,255,.28); transition: opacity .22s ease, transform .22s ease; }
.brand-logo svg { width: 23px; height: 23px; }
.brand-text { display: flex; flex-direction: column; white-space: nowrap; overflow: hidden; width: 96px; transition: width .32s cubic-bezier(.2,.8,.25,1), opacity .22s ease, transform .32s ease; flex: none; }
.brand-text strong { font-size: 18px; line-height: 1.15; font-weight: 800; color: #fff; letter-spacing: -0.01em; font-family: var(--font-num); }
.brand-text span { font-size: 10.5px; color: #91a7c7; letter-spacing: .14em; margin-top: 1px; }
.collapse-btn { margin-left: auto; flex: none; width: 30px; height: 30px; border: 0; border-radius: 9px; background: rgba(255,255,255,.06); color: #b7c8e2; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background .18s ease, color .18s ease; }
.collapse-btn svg { width: 16px; height: 16px; }
.collapse-btn:hover { background: rgba(255,255,255,.13); color: #fff; }
.sidebar.collapsed .brand { justify-content: center; gap: 0; }
.sidebar.collapsed .brand-logo { opacity: 0; width: 0; transform: scale(.6); margin: 0; overflow: hidden; pointer-events: none; visibility: hidden; position: absolute; }
.sidebar.collapsed .brand-text { width: 0; opacity: 0; transform: translateX(-8px); }
.sidebar.collapsed .collapse-btn { margin-left: 0; }

.workspace { display: flex; align-items: center; gap: 9px; padding: 9px 10px; margin: 0 2px 20px; border-radius: 12px; background: rgba(255,255,255,.065); border: 1px solid rgba(255,255,255,.08); white-space: nowrap; overflow: hidden; height: 52px; transition: padding .3s ease, background .2s ease; flex: none; }
.workspace:hover { background: rgba(255,255,255,.09); }
.ws-avatar { width: 28px; height: 28px; border-radius: 8px; background: linear-gradient(135deg, #facc15, #f59e0b); color: #442b00; font-weight: 800; font-size: 14px; display: flex; align-items: center; justify-content: center; flex: none; }
.ws-text { display: flex; flex-direction: column; flex: 1; min-width: 0; line-height: 1.3; overflow: hidden; transition: width .32s ease, opacity .2s ease; width: 142px; }
.ws-text strong { font-size: 12px; font-weight: 700; color: #fff; overflow: hidden; text-overflow: ellipsis; }
.ws-text span { font-size: 10.5px; color: #8fa5c5; margin-top: 1px; }
.ws-arrow { width: 13px; height: 13px; color: #748dae; flex: none; transition: opacity .2s ease; }
.sidebar.collapsed .workspace { padding: 9px 7px; margin-left: 0; margin-right: 0; gap: 0; justify-content: center; }
.sidebar.collapsed .ws-text, .sidebar.collapsed .ws-arrow { width: 0; opacity: 0; display: none; }
.sidebar.collapsed .ws-avatar { flex: none; }

.nav { display: flex; flex-direction: column; gap: 4px; }
.nav-label { padding: 0 12px; margin: 2px 0 8px; font-size: 10.5px; font-weight: 700; letter-spacing: .15em; color: #617a9c; white-space: nowrap; overflow: hidden; height: 15px; transition: opacity .2s ease; }
.nav-label-gap { margin-top: 20px; }
.nav-item { position: relative; display: flex; align-items: center; gap: 11px; height: 42px; padding: 0 12px; margin: 0 2px; border-radius: 11px; color: #9fb2cc; font-size: 13.5px; font-weight: 600; white-space: nowrap; overflow: hidden; transition: background .18s ease, color .18s ease, justify-content .3s ease, padding .3s ease; }
.nav-item > svg { width: 18px; height: 18px; flex: none; }
.nav-item:hover { color: #fff; background: rgba(255,255,255,.06); }
.nav-item.active { color: #fff; background: linear-gradient(90deg, rgba(59, 120, 255, .36) 0%, rgba(59, 120, 255, .12) 100%); box-shadow: inset 0 0 0 1px rgba(103, 150, 255, .22); }
.nav-item.active::before { content: ''; position: absolute; left: 0; top: 11px; bottom: 11px; width: 3px; border-radius: 0 3px 3px 0; background: #6ea0ff; box-shadow: 0 0 10px rgba(110, 160, 255, .8); }
.nav-item.is-parent-active { color: #fff; background: rgba(59, 120, 255, .16); }
.nav-text { display: inline-block; white-space: nowrap; overflow: hidden; width: 150px; opacity: 1; transition: width .32s cubic-bezier(.2,.8,.25,1), opacity .22s ease; }
.nav-count { margin-left: auto; font-size: 10.5px; font-family: var(--font-num); font-weight: 700; background: rgba(255,255,255,.1); color: #c4d5ef; padding: 1px 7px; border-radius: 999px; }
.nav-item-create { margin-top: 2px; background: rgba(255,255,255,.045); border: 1px dashed rgba(255,255,255,.13); }
.nav-item-create.active, .nav-item-create:hover { background: rgba(59, 120, 255, .16); }
.sidebar.collapsed .nav-label { opacity: 0; }
.sidebar.collapsed .nav-item { justify-content: center; padding: 0; gap: 0; }
.sidebar.collapsed .nav-text { width: 0; opacity: 0; }
.sidebar.collapsed .nav-count { display: none; }
.side-spacer { flex: 1; min-height: 16px; }
.side-tip { border-radius: 14px; padding: 13px 13px 12px; margin: 8px 2px 14px; background: linear-gradient(145deg, rgba(50, 110, 255, .22) 0%, rgba(14, 165, 163, .11) 100%); border: 1px solid rgba(118, 160, 255, .18); white-space: normal; overflow: hidden; transition: opacity .2s ease, height .3s ease, padding .3s ease; }
.tip-badge { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 700; color: #a9c6ff; margin-bottom: 7px; }
.tip-badge svg { width: 12px; height: 12px; }
.side-tip p { font-size: 11.5px; line-height: 1.65; color: #a7bad4; margin-bottom: 8px; }
.tip-link { display: inline-flex; align-items: center; gap: 4px; font-size: 11.5px; font-weight: 650; color: #cfe0ff; }
.tip-link svg { width: 12px; height: 12px; transition: transform .18s ease; }
.tip-link:hover svg { transform: translateX(2px); }
.sidebar.collapsed .side-tip { opacity: 0; height: 0; padding: 0; margin: 0; border: 0; pointer-events: none; }
.side-user { display: flex; align-items: center; gap: 9px; padding: 10px 5px 0; border-top: 1px solid rgba(255,255,255,.08); white-space: nowrap; overflow: hidden; min-height: 54px; }
.user-avatar { width: 32px; height: 32px; border-radius: 10px; flex: none; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #44d7c9, #0f9f9b); color: #fff; font-family: var(--font-num); font-weight: 700; font-size: 14px; }
.user-text { display: flex; flex-direction: column; line-height: 1.35; overflow: hidden; width: 128px; transition: width .3s ease, opacity .2s ease; }
.user-text strong { font-size: 12px; font-weight: 650; color: #eef4ff; }
.user-text span { font-size: 10.5px; color: #7c93b3; margin-top: 1px; }
.user-more { margin-left: auto; flex: none; width: 26px; height: 26px; border: 0; border-radius: 8px; background: transparent; color: #7f97b9; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.user-more:hover { background: rgba(255,255,255,.1); color: #fff; }
.user-more svg { width: 15px; height: 15px; }
.sidebar.collapsed .side-user { justify-content: center; gap: 0; padding-left: 0; padding-right: 0; }
.sidebar.collapsed .user-text, .sidebar.collapsed .user-more { width: 0; opacity: 0; display: none; }

/* ============ Main / Topbar ============ */
.main-area { flex: 1; min-width: 0; display: flex; flex-direction: column; background: radial-gradient(1100px 280px at 55% -120px, #e8f0ff 0%, rgba(232,240,255,0) 68%), var(--bg); }
.topbar { position: sticky; top: 0; z-index: 30; height: 68px; flex: none; padding: 0 30px; display: flex; align-items: center; justify-content: space-between; gap: 18px; background: rgba(255,255,255,.82); backdrop-filter: saturate(1.4) blur(16px); -webkit-backdrop-filter: saturate(1.4) blur(16px); border-bottom: 1px solid rgba(225,232,242,.9); }
.mobile-menu-btn { display: none; width: 36px; height: 36px; border: 1px solid var(--border); background: #fff; border-radius: 10px; color: var(--text); align-items: center; justify-content: center; cursor: pointer; }
.mobile-menu-btn svg { width: 18px; height: 18px; }
.crumbs { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--text-3); white-space: nowrap; min-width: 0; }
.crumbs span { font-weight: 600; color: var(--text-3); }
.crumbs i { font-style: normal; color: #c0cad8; }
.crumbs strong { font-weight: 700; color: var(--text); overflow: hidden; text-overflow: ellipsis; }
.topbar-right { display: flex; align-items: center; gap: 12px; min-width: 0; }
.search-box { position: relative; width: 246px; height: 38px; display: flex; align-items: center; gap: 8px; padding: 0 12px; border-radius: 11px; border: 1px solid var(--border); background: #f8fafc; color: var(--text-3); transition: all .18s ease; }
.search-box:focus-within { background: #fff; border-color: #9bb8f7; box-shadow: 0 0 0 4px rgba(37, 99, 235, .09); color: var(--brand); }
.search-box > svg { width: 15px; height: 15px; flex: none; }
.search-box input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font-family: inherit; font-size: 12.5px; color: var(--text); }
.search-box input::placeholder { color: #95a1b2; }
.search-pop { position: absolute; top: calc(100% + 9px); left: 0; width: 390px; max-width: calc(100vw - 32px); background: #fff; border: 1px solid var(--border); border-radius: 15px; box-shadow: 0 18px 44px rgba(16, 27, 45, .16); padding: 8px; color: var(--text); z-index: 60; }
.sp-item { display: flex; align-items: center; gap: 9px; width: 100%; text-align: left; padding: 8px 9px; border: 0; background: transparent; border-radius: 10px; cursor: pointer; }
.sp-item:hover { background: #f4f8ff; }
.sp-text { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.35; }
.sp-text b { font-size: 12.5px; font-weight: 650; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sp-text em { font-style: normal; font-size: 10.5px; color: var(--text-3); font-family: var(--font-num); margin-top: 1px; }
.sp-empty { padding: 16px 10px; font-size: 12.5px; color: var(--text-3); text-align: center; }
.sp-all { display: flex; align-items: center; justify-content: center; gap: 4px; width: 100%; padding: 9px; margin-top: 4px; border: 0; border-top: 1px solid #eef2f7; background: transparent; color: var(--brand); font-size: 12px; font-weight: 650; cursor: pointer; }
.sp-all svg { width: 12px; height: 12px; }
.sp-hint { padding: 8px 8px 6px; display: flex; flex-direction: column; }
.sp-hint strong { font-size: 12.5px; color: var(--text); margin-bottom: 2px; }
.sp-hint > span { font-size: 11.5px; color: var(--text-3); }
.sp-hot { display: flex; flex-direction: column; gap: 2px; margin-top: 10px; }
.sp-hot button { display: flex; align-items: center; gap: 8px; border: 0; background: transparent; padding: 6px 4px; border-radius: 8px; text-align: left; font-size: 12px; color: var(--text-2); cursor: pointer; }
.sp-hot button:hover { background: #f4f8ff; color: var(--brand-dark); }
.demo-pill { display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; border-radius: 999px; background: #eef8f4; color: #0f7b5d; font-size: 11px; font-weight: 650; white-space: nowrap; }
.demo-pill i { width: 6px; height: 6px; border-radius: 50%; background: #10b981; box-shadow: 0 0 0 3px rgba(16, 185, 129, .14); }
.top-icon-btn { position: relative; width: 36px; height: 36px; border-radius: 10px; border: 1px solid transparent; background: transparent; color: var(--text-2); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all .16s ease; }
.top-icon-btn:hover { background: #f1f5fb; color: var(--brand); }
.top-icon-btn svg { width: 18px; height: 18px; }
.badge-dot { position: absolute; top: 7px; right: 8px; width: 7px; height: 7px; background: #ef4444; border-radius: 50%; border: 1.5px solid #f9fbff; }
.top-avatar { width: 34px; height: 34px; border-radius: 11px; background: linear-gradient(135deg, #3d7cff, #1d4ed8); color: #fff; font-family: var(--font-num); font-weight: 700; display: flex; align-items: center; justify-content: center; font-size: 14px; box-shadow: 0 4px 10px rgba(37, 99, 235, .24); cursor: default; margin-left: 2px; flex: none; }

.notice-panel { padding: 2px 0; color: var(--text); }
.np-head { display: flex; align-items: baseline; justify-content: space-between; padding: 2px 4px 8px; border-bottom: 1px solid #eef2f7; margin-bottom: 4px; }
.np-head strong { font-size: 14px; font-weight: 750; }
.np-head span { font-size: 11px; color: var(--text-3); }
.np-item { display: flex; align-items: flex-start; gap: 9px; width: 100%; padding: 10px 4px; border: 0; background: transparent; text-align: left; border-radius: 9px; cursor: pointer; }
.np-item:hover { background: #f6f9ff; }
.np-dot { width: 7px; height: 7px; border-radius: 50%; margin-top: 5px; flex: none; }
.np-dot.opportunity { background: #10b981; }
.np-dot.warning { background: #f59e0b; }
.np-dot.info { background: #3b82f6; }
.np-text { display: flex; flex-direction: column; line-height: 1.45; min-width: 0; }
.np-text b { font-size: 12.5px; font-weight: 650; color: var(--text); }
.np-text em { font-style: normal; font-size: 11.5px; color: var(--text-3); margin-top: 2px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.np-foot { border-top: 1px solid #eef2f7; margin-top: 4px; padding-top: 9px; text-align: center; }
.np-foot a { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 650; color: var(--brand); }
.np-foot svg { width: 12px; height: 12px; }

.page-body { flex: 1; padding: 28px 32px 18px; min-width: 0; }
.app-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 16px 32px 22px; font-size: 11px; color: #9aa6b7; }

/* ============ Responsive ============ */
@media (max-width: 1180px) {
  .search-box { width: 190px; }
  .demo-pill { display: none; }
}
@media (max-width: 960px) {
  .sidebar { position: fixed; left: 0; top: 0; bottom: 0; transform: translateX(-102%); box-shadow: 24px 0 60px rgba(5, 14, 30, .28); padding: 22px 14px 16px; }
  .sidebar.mobile-open { transform: translateX(0); }
  .sidebar.collapsed { width: 238px; padding: 22px 14px 16px; }
  .sidebar.collapsed .brand { justify-content: flex-start; gap: 10px; }
  .sidebar.collapsed .brand-logo { opacity: 1; width: 34px; height: 34px; margin: 0; transform: none; visibility: visible; position: static; }
  .sidebar.collapsed .brand-text { width: 96px; opacity: 1; transform: none; }
  .sidebar.collapsed .collapse-btn { margin-left: auto; }
  .sidebar.collapsed .workspace { padding: 9px 10px; margin: 0 2px 20px; justify-content: flex-start; gap: 9px; }
  .sidebar.collapsed .ws-text { display: flex; width: 142px; opacity: 1; }
  .sidebar.collapsed .ws-arrow { display: block; width: 13px; opacity: 1; }
  .sidebar.collapsed .nav-label { opacity: 1; }
  .sidebar.collapsed .nav-item { justify-content: flex-start; padding: 0 12px; gap: 11px; }
  .sidebar.collapsed .nav-text { width: 150px; opacity: 1; }
  .sidebar.collapsed .nav-count { display: inline-block; }
  .sidebar.collapsed .side-tip { opacity: 1; height: auto; padding: 13px 13px 12px; margin: 8px 2px 14px; border: 1px solid rgba(118, 160, 255, .18); pointer-events: auto; }
  .sidebar.collapsed .side-user { justify-content: flex-start; gap: 9px; padding: 10px 5px 0; }
  .sidebar.collapsed .user-text { display: flex; width: 128px; opacity: 1; }
  .sidebar.collapsed .user-more { display: flex; width: 26px; opacity: 1; }
  .mobile-backdrop { position: fixed; inset: 0; z-index: 45; background: rgba(7, 16, 32, .45); backdrop-filter: blur(2px); }
  .mobile-menu-btn { display: inline-flex; }
  .topbar { padding: 0 18px; gap: 12px; }
  .page-body { padding: 22px 18px 14px; }
  .app-footer { padding: 14px 18px 20px; }
}
@media (max-width: 760px) {
  .crumbs span, .crumbs i { display: none; }
  .search-box { width: 38px; padding: 0 11px; cursor: pointer; }
  .search-box input { width: 0; opacity: 0; }
  .search-box:focus-within { position: absolute; left: 14px; right: 14px; top: 15px; width: auto; z-index: 70; padding: 0 12px; }
  .search-box:focus-within input { width: auto; opacity: 1; flex: 1; }
  .search-pop { left: 0; width: calc(100vw - 60px); }
  .topbar-right { gap: 6px; }
  .topbar { position: relative; }
  .search-box:focus-within { position: relative; left: auto; right: auto; top: auto; flex: 1; }
  .search-box:focus-within .search-pop { left: auto; right: -40px; }
}
@media (max-width: 520px) {
  .top-avatar { display: none; }
  .topbar { padding: 0 14px; height: 62px; }
  .page-body { padding: 18px 12px 12px; }
  .app-footer { display: none; }
}
</style>
