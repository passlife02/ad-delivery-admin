<template>
  <div class="page not-found">
    <div class="nf-card">
      <div class="nf-visual" aria-hidden="true">
        <svg viewBox="0 0 320 210" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="20" y="26" width="280" height="166" rx="18" fill="#F4F7FD" stroke="#E2E9F5" />
          <rect x="20" y="26" width="280" height="34" rx="18" fill="#EAF0FC" />
          <circle cx="40" cy="43" r="3.5" fill="#B9C9E6" /><circle cx="52" cy="43" r="3.5" fill="#B9C9E6" /><circle cx="64" cy="43" r="3.5" fill="#B9C9E6" />
          <rect x="42" y="80" width="62" height="86" rx="10" fill="#fff" stroke="#DCE6F5" />
          <rect x="53" y="94" width="40" height="26" rx="5" fill="#DCE9FF" /><rect x="53" y="128" width="28" height="5" rx="2.5" fill="#B9C9E6" /><rect x="53" y="140" width="36" height="5" rx="2.5" fill="#D6E0EF" />
          <rect x="116" y="80" width="62" height="86" rx="10" fill="#fff" stroke="#DCE6F5" />
          <rect x="127" y="94" width="40" height="26" rx="5" fill="#E7E1FF" /><rect x="127" y="128" width="28" height="5" rx="2.5" fill="#B9C9E6" /><rect x="127" y="140" width="36" height="5" rx="2.5" fill="#D6E0EF" />
          <text x="224" y="144" font-family="Arial, sans-serif" font-weight="900" font-size="62" fill="#D8E2F5" letter-spacing="1">404</text>
          <circle cx="222" cy="70" r="14" fill="#E8F8F2" /><path d="M216.5 70.5l4 4 7-8" stroke="#0DA37C" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M168 172c22-18 44-21 66-13" stroke="#C9D9F5" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="2 7" />
        </svg>
      </div>
      <div class="nf-code">ERROR · 404</div>
      <h1>这个投放位好像没有内容</h1>
      <p>你访问的页面不存在，可能已下线，或者链接地址有误。<br />回到总览，继续管理你的广告计划吧。</p>
      <div class="nf-actions">
        <router-link to="/dashboard" class="btn btn-primary"><component :is="ICONS.DataBoard" /> 返回投放总览</router-link>
        <router-link to="/campaigns" class="btn btn-ghost"><component :is="ICONS.Promotion" /> 查看全部计划</router-link>
      </div>
      <div class="nf-quick">
        <span>快捷入口</span>
        <router-link to="/campaigns/new">新建广告计划</router-link>
        <router-link to="/insights">数据洞察</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ICONS } from '@/utils/icons'
</script>

<style scoped lang="scss">
.not-found { min-height: calc(100vh - 80px); display: flex; align-items: center; justify-content: center; padding: 30px 20px 60px; }
.nf-card { width: min(100%, 660px); background: #fff; border: 1px solid #e9eef7; border-radius: 22px; box-shadow: 0 18px 48px -28px rgba(25, 45, 90, .2); padding: 30px 34px 26px; text-align: center; }
.nf-visual { margin: 0 auto 4px; max-width: 330px; }
.nf-visual svg { display: block; width: 100%; height: auto; }
.nf-code { font-family: var(--font-num); font-size: 11.5px; font-weight: 700; letter-spacing: 2px; color: var(--brand); margin-bottom: 8px; }
.nf-card h1 { font-size: 24px; font-weight: 800; letter-spacing: -.4px; color: var(--text); margin: 0 0 10px; }
.nf-card p { font-size: 13px; line-height: 1.85; color: var(--text-3); margin: 0 0 22px; }
.nf-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
.nf-actions .btn { height: 40px; padding: 0 18px; }
.nf-quick { display: flex; gap: 16px; justify-content: center; align-items: center; flex-wrap: wrap; margin-top: 24px; padding-top: 16px; border-top: 1px solid #eef2f7; font-size: 11.5px; color: var(--text-3); }
.nf-quick a { color: var(--brand); font-weight: 650; }
.nf-quick a:hover { text-decoration: underline; }
@media (max-width: 520px) { .nf-card { padding: 22px 18px 20px; } .nf-card h1 { font-size: 20px; } }
</style>
