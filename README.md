# AdPilot 投放台 · 国际化广告投放后台

一个面向 **国际化广告投放 / 跨境电商增长团队** 的前端后台示例：用 Vue 3、TypeScript、Element Plus、Pinia 与 Webpack 5 实现，从参考项目 [un-pany/v3-admin](https://github.com/un-pany/v3-admin)（MIT）的构建脚手架出发，重新设计并实现了完整的广告投放业务。

全部数据为浏览器内置的演示数据，无需后端与数据库，克隆后即可运行。数据保存在浏览器 `localStorage`，修改、删除、导出都不会上传到任何服务器。

![投放总览](docs/screenshots/dashboard.png)

## 功能地图

| 模块 | 能力 |
| --- | --- |
| **投放总览 `/dashboard`** | 7 / 14 / 28 / 60 天统计周期；总消耗、归因收入、平均 ROAS、转化次数四个核心指标（环比、迷你趋势）；消耗与收入趋势图（悬停 / 触摸查看每日明细）；渠道表现、区域分布；今日投放建议；活跃计划 Top 5；一键打开计划详情抽屉 |
| **广告计划 `/campaigns`** | 18 个预置计划；按状态统计；关键词 + 渠道 + 目标组合筛选；五种排序；表格 / 卡片视图切换；分页；预算进度、消耗、ROAS、转化；行内查看、编辑、复制为草稿、暂停 / 恢复 / 发布、删除；CSV 导出 |
| **新建 / 编辑计划 `/campaigns/new`、`/campaigns/:id/edit`** | 基本信息、预算与排期、受众定向、创意素材四大分区；渠道卡片切换；市场与兴趣 chips；年龄、性别、设备、版位；表单校验；实时广告预览；预算排期健康提示；保存草稿 / 保存并发布 |
| **数据洞察 `/insights`** | 周期切换与环比；7 项微观指标（展示、点击、CTR、CPC、CPA、CPM、CVR）；趋势图；展示 → 点击 → 转化漏斗；渠道效率对比（点击下钻到对应计划列表）；区域消耗与 ROAS；高消耗计划排行；规则化可行动洞察；渠道 CSV 报表 |
| **全局框架** | 可折叠侧栏（移动端为抽屉）、全局计划搜索、今日建议、消息提醒、演示数据重置、面包屑、页面标题、404 页面、移动端响应式布局 |

### 页面预览

| 广告计划 | 数据洞察 |
| --- | --- |
| ![广告计划](docs/screenshots/campaigns.png) | ![数据洞察](docs/screenshots/insights.png) |

| 新建计划（实时预览） | 计划详情抽屉 |
| --- | --- |
| ![新建计划](docs/screenshots/campaign-form.png) | ![计划详情](docs/screenshots/drawer.png) |

移动端适配（390px）：概览、洞察、表单通过媒体查询重排，数据表格在窄屏保持横向可滚动。

## 快速开始

要求：Node.js 18+（推荐 20 或 22 LTS）与 npm。

```bash
npm install
npm run dev        # http://localhost:8080
```

生产构建与本地预览：

```bash
npm run build      # 输出到 dist/
npm run preview    # 启动零依赖静态预览 http://127.0.0.1:4173
```

预览服务也可通过环境变量修改端口：`PORT=8080 npm run preview`。

> 说明：开发依赖锁定为 Vue CLI 5 生态（Vue 3.2、TypeScript 5.4、Webpack 5、Element Plus 2.1）。项目已经从参考脚手架中剥离多余的路由、状态与工具，只保留本应用需要的源码；不再使用的 mock API 脚本已移除。

## 技术栈与实现要点

- **Vue 3 `<script setup>` + TypeScript strict**：页面、组件、store、工具函数全量类型化。
- **Pinia 组合式 store**：`src/store/campaign.ts` 管理计划生命周期，自动持久化到 `localStorage`（带版本号与演示数据恢复）；刷新后草稿 / 发布 / 暂停等修改仍在。
- **Vue Router 4（hash 模式）**：路由级懒加载；`publicPath: './'`，`dist/` 部署在任意子路径都可运行。
- **Element Plus 2**：表格、分页、表单、输入数字、日期选择、下拉、抽屉、弹窗、消息提示；在 `main.ts` 全量注册图标，业务中通过 `ICONS` 映射使用。
- **Webpack 5（Vue CLI 5）**：Element Plus、框架、其余 vendor 与业务页面分 chunk；生产环境关闭 prefetch 与 source map。
- **自研可视化**：`TrendChart.vue` 为纯 SVG 折线 / 面积图，没有引入 ECharts 等重图表库；支持平滑曲线、渐变面积、刻度、鼠标悬停与触摸提示。
- **数据分析层**：`src/utils/analytics.ts`、`format.ts` 负责周期、聚合、环比、渠道 / 区域汇总、漏斗、排行与规则化建议，页面只负责展示。
- **演示数据**：`src/data/seed.ts` 在固定种子下生成 18 个广告计划、4 个渠道、6 个区域、17 个海外市场、近 60 天的每日消耗 / 曝光 / 点击 / 转化数据（`DEMO_TODAY = 2026-12-25`）。新增计划后，模拟数据会从草稿 / 发布时刻向后生成。
- **CSV 导出**：含 UTF-8 BOM、表头、公式注入防护（以 `= + - @` 开头的值加前缀）。
- **响应式与可访问性**：语义化按钮与 `aria-label`、键盘可达的筛选与表单、移动端抽屉菜单；390px 宽度下核心页面无页面级横向溢出。

## 目录结构

```text
ad-delivery-admin/
├─ public/                   # HTML 模板、favicon
├─ docs/screenshots/         # 实际运行截图（桌面 + 移动端）
├─ scripts/preview.mjs       # 零依赖 dist 静态预览服务
├─ src/
│  ├─ main.ts                # 应用入口：Pinia、Router、Element Plus、图标、全局样式
│  ├─ App.vue                # 根组件（AppShell 内含 router-view）
│  ├─ layout/AppShell.vue    # 侧栏、顶栏、全局搜索、提醒、演示数据重置
│  ├─ router/index.ts        # 路由与标题
│  ├─ store/campaign.ts      # 计划 CRUD、状态流转、持久化、重置
│  ├─ types/index.ts         # 领域类型
│  ├─ data/
│  │  ├─ catalog.ts          # 渠道、目标、市场、语言、兴趣、版位等枚举与标签
│  │  └─ seed.ts             # 确定性演示数据生成（18 个计划 × 60 天）
│  ├─ utils/
│  │  ├─ format.ts           # 金额 / 百分比 / 日期 / 周期切片 / 汇总
│  │  ├─ analytics.ts        # 洞察、漏斗、区域、建议
│  │  ├─ csv.ts              # CSV 序列化、下载
│  │  └─ icons.ts            # 图标映射
│  ├─ components/            # MetricCard、TrendChart、ChannelBreakdown、
│  │                         # RegionBreakdown、StatusPill、ChannelIcon、CampaignDrawer
│  ├─ views/                 # Dashboard / Campaigns / CampaignForm / Insights / NotFound
│  └─ styles/index.scss      # 设计 Token、按钮、卡片、表格、分页、响应式基础样式
├─ vue.config.js             # publicPath、分包、标题、关闭 prefetch
├─ package.json / tsconfig.json / babel.config.js / .browserslistrc
└─ LICENSE                   # MIT
```

## 业务模型速览

| 概念 | 说明 |
| --- | --- |
| Campaign（广告计划） | 包含名称、投放目标、渠道、预算与排期、出价策略、定向受众、创意素材与状态（草稿 / 投放中 / 暂停 / 已结束） |
| 投放目标 | 应用推广（app_install）、转化量（conversions）、品牌认知（brand_awareness）、流量（traffic）等 |
| 渠道 | 短视频信息流（video）、社交互动广告（social）、搜索推广（search）、展示广告网络（display），每个渠道有独立配色与图标 |
| 状态流转 | 草稿可发布、复制；投放中可暂停、编辑、复制、删除；暂停可恢复；已结束可复制、删除 |
| 指标口径 | 展示 → 点击 → 转化；ROAS = 归因收入 / 消耗；CTR = 点击 / 展示；CVR = 转化 / 点击；CPA = 消耗 / 转化；CPM = 消耗 / 展示 × 1000 |
| 区域 | 欧洲、北美、东亚、中东、东南亚、拉美；按计划投放市场归属汇总，区域数据为计划级数据的归因分摊 |

## 数据与隐私

- 首次打开时自动写入 18 个演示计划；后续修改保存在本机浏览器 `localStorage`。
- 可在左下角账号菜单中 **重置演示数据** 恢复初始状态。
- 页面中所有品牌、指标、广告文案均为演示用途，不代表任何真实广告主或字节跳动的业务数据。
- 本项目不包含登录、支付、真实投放接口或后端服务；适合作为前端实习作品集 / 课程设计 / 二次开发起点。

## 来源与许可

- 构建脚手架与部分工程约定参考自 [un-pany/v3-admin](https://github.com/un-pany/v3-admin)（MIT License，Copyright © 2021 UNPany）。
- 本仓库的业务页面、设计系统、演示数据、分析逻辑与启动器脚本均为原创实现；详见 [LICENSE](LICENSE)。

## 常见问题

**Q：为什么刷新后新建的计划还在？**
A：数据保存在浏览器本机 `localStorage`。换浏览器或清除站点数据会回到初始演示数据。

**Q：`npm run preview` 端口被占用？**
A：用 `PORT=8080 npm run preview`（Windows PowerShell：`$env:PORT="8080"; npm run preview`）。

**Q：为什么没有真实接口请求？**
A：这是纯前端演示，所有数据在 `src/data/seed.ts` 内确定性生成，便于离线展示与面试演示。接入真实后端时，可将 `useCampaignStore` 的读写替换为 API 调用，分析层与页面无需改动。
