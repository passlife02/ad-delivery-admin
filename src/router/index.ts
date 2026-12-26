import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/dashboard' },
  { path: '/dashboard', name: 'dashboard', component: () => import('@/views/DashboardView.vue'), meta: { title: '投放总览' } },
  { path: '/campaigns', name: 'campaigns', component: () => import('@/views/CampaignsView.vue'), meta: { title: '广告计划' } },
  { path: '/campaigns/new', name: 'campaign-new', component: () => import('@/views/CampaignFormView.vue'), meta: { title: '新建广告计划' } },
  { path: '/campaigns/:id/edit', name: 'campaign-edit', component: () => import('@/views/CampaignFormView.vue'), meta: { title: '编辑广告计划' } },
  { path: '/insights', name: 'insights', component: () => import('@/views/InsightsView.vue'), meta: { title: '数据洞察' } },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue'), meta: { title: '页面未找到' } }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() { return { top: 0 } }
})
router.afterEach((to) => { document.title = `${String(to.meta.title || '投放总览')} · AdPilot 投放台` })
export default router
