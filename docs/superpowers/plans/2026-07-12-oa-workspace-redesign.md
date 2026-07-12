# 公共事务 OA 工作台重构 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将所有现有业务页面重构为统一、响应式、可访问的政务蓝 OA 项目管理工作台，同时保持数据模型和业务流程不变。

**Architecture:** 新增客户端侧栏导航作为应用壳的唯一导航来源，并通过全局语义化样式建立卡片、标签、筛选、表格和表单的视觉语言。各页面继续由现有仓储读取数据；服务器端页面只调整数据编排和语义结构，客户端页面只保留既有筛选和表单交互。

**Tech Stack:** Next.js 15 App Router、React 19、TypeScript、Tailwind CSS 4（全局 CSS）、Lucide React、Vitest、Testing Library、Playwright。

---

## File structure

- Create: `components/layout/side-nav.tsx` — 根据当前路径渲染一级导航和快捷入口。
- Create: `components/ui/status-badge.tsx` — 显示语义状态的可访问标签。
- Create: `components/dashboard/attention-list.tsx` — 驾驶舱的重点项目和需关注事项。
- Modify: `app/layout.tsx` — 使用应用壳及导航替换旧顶栏。
- Modify: `app/globals.css` — 定义全局设计令牌、布局、表格、表单、动效和移动端样式。
- Modify: `app/page.tsx`、`components/dashboard/dashboard-cards.tsx` — 重组驾驶舱信息层级。
- Modify: `components/projects/project-list-client.tsx`、`components/projects/project-detail-client.tsx`、`components/projects/project-create-dialog.tsx` — 重构项目浏览、详情和表单体验。
- Modify: `components/knowledge/knowledge-list-client.tsx`、`components/policies/policy-list-client.tsx` — 重构资源与机会池界面。
- Create: `tests/unit/side-nav.test.tsx`、`tests/unit/status-badge.test.tsx`。
- Create: `tests/unit/app-shell.test.tsx` — 验证应用壳保留导航、工作栏和内容槽。
- Modify: `tests/unit/dashboard-cards.test.tsx`、`tests/e2e/project-lifecycle.spec.ts` — 覆盖语义化 UI 与窄屏适配。
- Create: `tests/unit/attention-list.test.tsx` — 覆盖关注事项的链接与可读风险摘要。

### Task 1: 建立导航与状态标签的可测试契约

**Files:**
- Create: `tests/unit/side-nav.test.tsx`
- Create: `tests/unit/status-badge.test.tsx`
- Create: `components/layout/side-nav.tsx`
- Create: `components/ui/status-badge.tsx`

- [ ] **Step 1: 写出失败的导航和状态标签测试**

```tsx
// tests/unit/side-nav.test.tsx
// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { vi, describe, expect, it } from 'vitest'
import { SideNav } from '@/components/layout/side-nav'

vi.mock('next/navigation', () => ({ usePathname: () => '/projects' }))

describe('SideNav', () => {
  it('marks the current project route and exposes all top-level destinations', () => {
    render(<SideNav />)
    expect(screen.getByRole('link', { name: '项目管理' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: '驾驶舱' })).toBeTruthy()
    expect(screen.getByRole('link', { name: '知识资产' })).toBeTruthy()
    expect(screen.getByRole('link', { name: '政策机会' })).toBeTruthy()
  })
})
```

```tsx
// tests/unit/status-badge.test.tsx
// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StatusBadge } from '@/components/ui/status-badge'

describe('StatusBadge', () => {
  it('renders text and semantic tone', () => {
    render(<StatusBadge tone="danger">高风险</StatusBadge>)
    expect(screen.getByText('高风险')).toHaveClass('status-danger')
  })
})
```

- [ ] **Step 2: 运行测试并确认失败**

Run: `pnpm vitest run tests/unit/side-nav.test.tsx tests/unit/status-badge.test.tsx`

Expected: FAIL，因为两个组件尚未存在。

- [ ] **Step 3: 实现最小可用导航和状态标签**

```tsx
// components/ui/status-badge.tsx
import type { PropsWithChildren } from 'react'

export type StatusTone = 'info' | 'warning' | 'danger' | 'success' | 'neutral'

export function StatusBadge({ children, tone = 'info' }: PropsWithChildren<{ tone?: StatusTone }>) {
  return <span className={`status-badge status-${tone}`}>{children}</span>
}
```

```tsx
// components/layout/side-nav.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpenText, LayoutDashboard, Lightbulb, Plus, FolderKanban } from 'lucide-react'

const items = [
  { href: '/', label: '驾驶舱', icon: LayoutDashboard },
  { href: '/projects', label: '项目管理', icon: FolderKanban },
  { href: '/knowledge', label: '知识资产', icon: BookOpenText },
  { href: '/policies', label: '政策机会', icon: Lightbulb },
]

export function SideNav() {
  const pathname = usePathname()
  return <aside className="side-nav"><div className="side-nav__brand"><strong>公共事务工作台</strong><span>知识资产与流程系统</span></div><nav aria-label="主导航">{items.map(({ href, label, icon: Icon }) => {
    const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
    return <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={active ? 'side-nav__link is-active' : 'side-nav__link'}><Icon aria-hidden="true" size={18} /><span>{label}</span></Link>
  })}</nav><div className="side-nav__quick"><span>快捷入口</span><Link href="/projects" className="side-nav__link"><Plus aria-hidden="true" size={18} /><span>新建项目</span></Link></div></aside>
}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `pnpm vitest run tests/unit/side-nav.test.tsx tests/unit/status-badge.test.tsx`

Expected: PASS，输出 2 个通过测试。

- [ ] **Step 5: 记录提交不可用**

当前目录没有 `.git`，不执行 Git 提交；在交付说明中记录该限制。

### Task 2: 应用壳与全局 OA 视觉令牌

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Create: `tests/unit/app-shell.test.tsx`

- [ ] **Step 1: 写出失败的应用壳测试**

创建 `tests/unit/app-shell.test.tsx`：

```tsx
// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import RootLayout from '@/app/layout'

describe('RootLayout', () => {
  it('provides the OA application shell around page content', () => {
    render(<RootLayout><p>页面内容</p></RootLayout>)
    expect(screen.getByLabelText('主导航')).toBeTruthy()
    expect(screen.getByText('项目协同工作台')).toBeTruthy()
    expect(document.querySelector('.app-shell')).toBeTruthy()
    expect(screen.getByText('页面内容')).toBeTruthy()
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `pnpm vitest run tests/unit/app-shell.test.tsx`

Expected: FAIL，因为当前根布局没有 `.app-shell`、工作栏或新侧栏。

- [ ] **Step 3: 接入应用壳并定义令牌**

在 `app/layout.tsx` 顶部加入 `import { SideNav } from '@/components/layout/side-nav'`，并用以下结构替换 body 内容：

```tsx
<body>
  <div className="app-shell">
    <SideNav />
    <div className="app-shell__content">
      <header className="workspace-bar"><span>公共事务知识资产与流程系统</span><span className="workspace-bar__user">项目协同工作台</span></header>
      {children}
    </div>
  </div>
</body>
```

在 `app/globals.css` 将根令牌设置为：

```css
:root { --navy-950:#0f2747; --blue-700:#1764c0; --blue-50:#e8f0fc; --surface:#ffffff; --canvas:#f4f7fb; --text:#172b4d; --muted:#6b7a8f; --line:#dfe7f1; --danger:#c63e3e; --warning:#a95009; --success:#16855b; }
body { margin:0; background:var(--canvas); color:var(--text); font-family:"PingFang SC","Microsoft YaHei",Inter,system-ui,sans-serif; }
.app-shell { min-height:100dvh; display:grid; grid-template-columns:240px minmax(0,1fr); }
.side-nav { background:var(--navy-950); color:#d5e5f8; padding:20px 14px; }
.side-nav__link { min-height:44px; display:flex; align-items:center; gap:10px; border-radius:8px; padding:0 12px; color:inherit; text-decoration:none; }
.side-nav__link.is-active,.side-nav__link:hover { background:rgba(255,255,255,.13); color:#fff; }
.workspace-bar { min-height:56px; display:flex; align-items:center; justify-content:space-between; padding:0 32px; background:#fff; border-bottom:1px solid var(--line); color:var(--muted); font-size:13px; }
@media (max-width:899px) { .app-shell { display:block; } .side-nav { padding:0 12px; } .side-nav nav { display:flex; overflow:auto; } .side-nav__brand,.side-nav__quick { display:none; } .side-nav__link { flex:0 0 auto; } .workspace-bar { padding:0 16px; } }
```

保留并重写现有 `.container`、`.page-head`、`.button`、`.section`、`.field`、`.modal` 和 `.row` 规则，使其引用上述令牌；为 `:focus-visible`、`prefers-reduced-motion`、禁用按钮和 `@media (max-width: 640px)` 提供明确样式。

- [ ] **Step 4: 运行 lint、应用壳与导航测试**

Run: `pnpm lint && pnpm vitest run tests/unit/app-shell.test.tsx tests/unit/side-nav.test.tsx tests/unit/status-badge.test.tsx`

Expected: 两个命令均通过，无 ESLint 错误。

- [ ] **Step 5: 记录提交不可用**

当前目录没有 `.git`，不执行 Git 提交。

- [ ] **Step 6: 对齐政策跟进动作与状态反馈**

扩展 `tests/unit/policy-list-client.test.tsx`，使用一条“待研判”和一条“已转项目”机会，断言只有待研判机会显示“标记跟进”。点击后断言该条目的标签变为“跟进中”，切换“跟进中”筛选后仅显示已更新的条目。先运行并确认旧实现失败，因为它会给所有状态显示动作。

随后在 `PolicyListClient` 中只为 `status === '待研判'` 的条目渲染“标记跟进”，并让 live feedback 包含被更新机会的标题和结果状态。保留原有 demo 刷新说明。

Run: `pnpm vitest run tests/unit/policy-list-client.test.tsx && pnpm lint`

Expected: PASS；已转项目不会显示误导性的跟进动作。

### Task 3: 重组管理驾驶舱

**Files:**
- Create: `components/dashboard/attention-list.tsx`
- Modify: `components/dashboard/dashboard-cards.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Modify: `tests/unit/dashboard-cards.test.tsx`
- Create: `tests/unit/attention-list.test.tsx`

- [ ] **Step 1: 先扩展失败的驾驶舱测试**

在 `tests/unit/dashboard-cards.test.tsx` 的断言后增加：

```tsx
expect(screen.getByRole('region', { name: '核心指标' })).toBeTruthy()
expect(screen.getByText('项目总数').closest('article')).toHaveClass('metric-card')
```

- [ ] **Step 2: 运行测试确认失败**

Run: `pnpm vitest run tests/unit/dashboard-cards.test.tsx`

Expected: FAIL，因为现有指标区没有命名 region 或 `metric-card`。

- [ ] **Step 2a: 为新增关注清单写出失败的测试**

```tsx
// tests/unit/attention-list.test.tsx
// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AttentionList } from '@/components/dashboard/attention-list'

describe('AttentionList', () => {
  it('links an urgent project and spells out risk and overdue counts', () => {
    render(<AttentionList projects={[{ id: 7, name: '验收项目', highRiskCount: 1, overdueTaskCount: 2 }]} />)
    expect(screen.getByRole('region', { name: '需关注事项' })).toBeTruthy()
    expect(screen.getByRole('link', { name: '验收项目' })).toHaveAttribute('href', '/projects/7')
    expect(screen.getByText('高风险 1 项 · 逾期任务 2 项')).toBeTruthy()
  })
})
```

Run: `pnpm vitest run tests/unit/attention-list.test.tsx`

Expected: FAIL，因为 `AttentionList` 尚未存在。

- [ ] **Step 3: 实现语义指标卡和关注清单**

将 `DashboardCards` 的返回值替换为：

```tsx
return <section className="metric-grid" aria-label="核心指标">{cards.map(([label, value, tone]) => <article key={label as string} className={`metric-card metric-card--${tone}`}><p>{label}</p><strong>{value}</strong><span>{label === '高风险' ? '需要及时处置' : label === '逾期任务' ? '请关注截止节点' : '项目协同概览'}</span></article>)}</section>
```

将 `cards` 改为包含 tone 的三元组：`['高风险', props.highRiskCount, 'danger']`、`['逾期任务', props.overdueTaskCount, 'warning']`，其余使用 `info` 或 `success`。

新增 `AttentionList`，接收 `{ name, id, highRiskCount, overdueTaskCount }[]`，输出具有 `aria-label="需关注事项"` 的 section；每行以 `Link` 指向 `/projects/${id}`，同时展示“高风险 N 项”和“逾期任务 N 项”的完整文字。

在 `app/page.tsx` 中保留现有聚合逻辑，使用 `page-head page-head--dashboard`、`DashboardCards`、包含“重点项目”的 `.data-panel` 和 `AttentionList`。原“进入项目管理”次级化为按钮链接，新增项目仍只在项目页出现。

- [ ] **Step 4: 运行驾驶舱测试**

Run: `pnpm vitest run tests/unit/dashboard-cards.test.tsx`

Expected: PASS。

- [ ] **Step 5: 记录提交不可用**

当前目录没有 `.git`，不执行 Git 提交。

- [ ] **Step 6: 补齐驾驶舱动态数据、表格空状态与视觉集成**

先在 `tests/unit/dashboard-cards.test.tsx` 中为五种指标和色调添加断言，并新建 `tests/unit/dashboard-page-config.test.ts`：

```ts
import { describe, expect, it } from 'vitest'
import { dynamic } from '@/app/page'

describe('Dashboard page configuration', () => {
  it('renders dynamically so aggregated project data is current', () => {
    expect(dynamic).toBe('force-dynamic')
  })
})
```

Run: `pnpm vitest run tests/unit/dashboard-cards.test.tsx tests/unit/dashboard-page-config.test.ts`

Expected: FAIL，因为 `dynamic` 尚未导出。

随后在 `app/page.tsx` 顶部增加 `export const dynamic = 'force-dynamic'`。重点项目表格必须放入 `<div className="table-wrap">`，具有 `aria-label="重点项目"`，并在 `projects.length === 0` 时显示 `<td colSpan={5}>暂无重点项目。</td>`。在 `app/globals.css` 增加 `.metric-grid`、`.metric-card`、`.metric-card--info`、`.metric-card--warning`、`.metric-card--danger`、`.metric-card--success`、`.table-wrap`、`.data-table` 及其表头/行规则；使用既有令牌、tabular 数字、响应式列数和窄屏最小表宽，不得引入渐变或硬编码的非语义状态颜色。

Run: `pnpm vitest run tests/unit/dashboard-cards.test.tsx tests/unit/dashboard-page-config.test.ts && pnpm lint`

Expected: PASS。

### Task 4: 将项目列表改为可筛选项目台账

**Files:**
- Modify: `components/projects/project-list-client.tsx`
- Modify: `app/globals.css`
- Modify: `tests/e2e/project-lifecycle.spec.ts`
- Create: `tests/e2e/project-ledger.spec.ts`
- Modify: `playwright.config.ts`

- [ ] **Step 1: 添加失败的项目列表端到端断言**

在第一个测试创建项目前加入：

```tsx
await expect(page.getByRole('table', { name: '项目台账' })).toBeVisible()
await expect(page.getByRole('columnheader', { name: '项目名称' })).toBeVisible()
```

- [ ] **Step 2: 运行测试确认失败**

Run: `pnpm exec playwright test tests/e2e/project-lifecycle.spec.ts --grep 'creates a project' --reporter=line`

Expected: FAIL，因为列表尚未使用语义表格。

- [ ] **Step 3: 实现筛选工具栏和项目台账**

保留 `query`、`stage`、`filtered` 和 `ProjectCreateDialog` 状态。把筛选 section 改为 `<section className="filter-bar" aria-label="项目筛选">`，并在查询存在时增加以下按钮：

```tsx
{(query || stage) && <button type="button" className="button button--quiet" onClick={() => { setQuery(''); setStage('') }}>清除筛选</button>}
```

用以下可访问表格替代项目卡片 grid：

```tsx
<div className="table-wrap"><table className="data-table" aria-label="项目台账"><thead><tr><th>项目名称</th><th>当前阶段</th><th>负责人</th><th>结束时间</th><th>资金到账</th><th>待办 / 风险</th></tr></thead><tbody>{filtered.map((project) => <tr key={project.id}><th scope="row"><Link href={`/projects/${project.id}`}>{project.name}</Link><span>{project.category} · {project.entity}</span></th><td><StatusBadge tone={project.stage === 'EXECUTION' ? 'info' : 'warning'}>{stageLabels[project.stage]}</StatusBadge></td><td>{project.owner}</td><td>{project.endDate}</td><td>{project.fundReceiptAmount.toFixed(1)} 万元</td><td>待办 {project.openTaskCount} · 风险 {project.openRiskCount}</td></tr>)}</tbody></table></div>
```

为窄屏添加 `.data-table` 最小宽度和 `.table-wrap { overflow-x:auto; }`，不移除任何原有字段。空状态使用 `.empty-state`，仍包含“没有符合筛选条件的项目。”。

- [ ] **Step 4: 运行目标 Playwright 测试**

Run: `pnpm exec playwright test tests/e2e/project-lifecycle.spec.ts --grep 'creates a project' --reporter=line`

Expected: PASS，仍能新建项目并进入详情页。

- [ ] **Step 5: 记录提交不可用**

当前目录没有 `.git`，不执行 Git 提交。

- [ ] **Step 6: 补齐项目台账的可访问颜色与自包含端到端验证**

先新增 `tests/e2e/project-ledger.spec.ts`，使用现有种子项目验证：键入一个不存在的关键词时显示 `role="status"` 的空状态；点击“清除筛选”后台账恢复；选择“执行中”阶段后表格保留执行中项目及项目详情链接。该测试运行在新的 3001 端口，不依赖人工启动的 3000 开发服务器。

在 `playwright.config.ts` 增加：

```ts
webServer: { command: 'pnpm dev -- --port 3001', url: 'http://127.0.0.1:3001', reuseExistingServer: !process.env.CI },
use: { baseURL: 'http://127.0.0.1:3001', channel: 'chrome', ...devices['Desktop Chrome'] },
```

随后将 `.status-success` 文字色改为与 `#eaf8f2` 达到至少 4.5:1 对比度的深绿，例如 `#0f6e4b`。保留现有 success 背景和其它色调。

Run: `pnpm exec playwright test tests/e2e/project-ledger.spec.ts --reporter=line`

Expected: PASS，测试自行启动并关闭 3001 开发服务器；无端口 3000 依赖。

### Task 5: 重构项目详情与既有操作区

**Files:**
- Modify: `components/projects/project-detail-client.tsx`
- Modify: `components/projects/project-create-dialog.tsx`
- Modify: `app/globals.css`
- Modify: `tests/e2e/project-lifecycle.spec.ts`
- Create: `tests/unit/project-create-dialog.test.tsx`

- [ ] **Step 1: 为详情页增加失败的可访问性断言**

在 `records a task and a fund receipt` 测试的 `page.goto` 之后加入：

```tsx
await expect(page.getByRole('region', { name: '项目概览' })).toBeVisible()
await expect(page.getByRole('region', { name: '生命周期推进' })).toBeVisible()
```

- [ ] **Step 2: 运行测试确认失败**

Run: `pnpm exec playwright test tests/e2e/project-lifecycle.spec.ts --grep 'records a task' --reporter=line`

Expected: FAIL，因为详情区没有命名 region。

- [ ] **Step 3: 实现摘要、生命周期和分区**

用 `<section className="project-summary" aria-label="项目概览">` 包住三个现有摘要卡，将项目名称、承担主体、负责人和阶段置于标题区。生命周期 section 使用：

```tsx
<section className="lifecycle-panel" aria-label="生命周期推进">
  <div><h2>生命周期推进</h2><p>当前阶段：{stageLabels[project.stage]}，确认交付物后可推进至下一阶段。</p></div>
  {nextStage && <form action={`/api/projects/${project.id}/stage`} method="post"><input type="hidden" name="stage" value={nextStage} /><button className="button">推进至{stageLabels[nextStage]}</button></form>}
</section>
```

任务、风险、到账、合同资料四个区域使用 `<section className="detail-panel" aria-labelledby="...">` 和现有表单 action；风险标签按 HIGH/MEDIUM/LOW 映射为 `danger`/`warning`/`neutral`。不改变 `addTask`、`addRisk`、`addReceipt` 查询参数、表单标签、`aria-label` 或 action URL。

在 `ProjectCreateDialog` 中让保存按钮使用 `disabled={saving}`、`aria-busy={saving}`，保留当前“保存中…”文本与错误提示。错误存在时渲染 `<p id="project-create-error" className="error" role="alert">{error}</p>`，并让 form 使用 `aria-describedby={error ? 'project-create-error' : undefined}`。

- [ ] **Step 4: 运行全部既有生命周期测试**

Run: `pnpm exec playwright test tests/e2e/project-lifecycle.spec.ts --reporter=line`

Expected: 3 个场景全部通过，新增任务、风险、到账和阶段推进不回归。

- [ ] **Step 5: 记录提交不可用**

当前目录没有 `.git`，不执行 Git 提交。

- [ ] **Step 6: 补齐详情操作反馈、逾期可见性、弹窗键盘行为与回归覆盖**

新增 `tests/unit/project-create-dialog.test.tsx`，mock `fetch` 拒绝并验证：错误以 `role="alert"` 显示“保存失败，请重试。”，保存按钮回到可用状态。先运行该测试，确认旧实现因未捕获异常失败，再在 `ProjectCreateDialog` 的提交逻辑中使用 `try/catch/finally`，仅在成功时跳转。

将项目详情客户端化：任务区标题旁显示 `project.overdueTaskCount > 0` 时的 `StatusBadge tone="danger"` 文本“逾期 N 项”；风险显示已关闭时用 success 标签“已关闭”；到账项目的 secondary text 包含 `receipt.evidence`（存在时）。项目阶段推进、任务、风险和到账表单以 JSON `fetch` 提交：提交期间禁用保存/推进按钮并显示“提交中…”，失败时在表单内显示 `role="alert"` 以及“请检查输入后重试。”，成功时回到 `projectUrl`。不得变更端点或字段名。

`FormModal` 与新建项目弹窗需要在打开时聚焦第一个可聚焦控件、处理 Escape 关闭、在 Tab/Shift+Tab 时保持焦点在对话框内，并在关闭时尽力恢复此前焦点。保持 `role="dialog"` 与 `aria-modal="true"`。

把 `.button` 最小高度调至 44px；新增或调整必要的 `.form-feedback`、`.detail-panel__heading` 状态区域样式，继续使用现有设计令牌。

在 `project-lifecycle.spec.ts` 新增：

1. 一个通过 API 创建项目并连续推进到 COMPLETED 的场景，断言“生命周期推进”区域说明已完成且不再有推进按钮；
2. 一个通过 API 创建带逾期任务的项目，断言任务区展示“逾期 1 项”；
3. 在 375px 和 1440px 访问 `/projects`，断言主导航、台账和新建按钮可见，且 `document.documentElement.scrollWidth <= document.documentElement.clientWidth`。

Run: `pnpm vitest run tests/unit/project-create-dialog.test.tsx && pnpm exec playwright test tests/e2e/project-lifecycle.spec.ts --reporter=line && pnpm lint`

Expected: PASS；失败提交不会出现未处理异常或 raw JSON 页面。

- [ ] **Step 7: 为路由式详情弹窗恢复触发焦点**

在生命周期 E2E 测试中加入：加载项目详情、聚焦“新增任务”、使用键盘打开弹窗、按 Escape 回到基础详情 URL，然后断言 `document.activeElement.id === 'add-task-trigger'`。先运行该测试并确认旧实现失败。

详情页为新增任务、风险、到账触发器分配稳定 id，并在触发导航前把目标 id 写入 `sessionStorage`。当没有任何弹窗查询参数时，客户端 effect 读取该 id、聚焦对应元素并删除存储项。取消、Escape 和异步成功回到基础详情 URL 时均保留该存储值。该机制不应影响新建项目弹窗的同文档焦点恢复。

同时把 `.button--quiet` 的最小高度设为 44px。

Run: `pnpm exec playwright test tests/e2e/project-lifecycle.spec.ts --grep 'restores the task trigger' --reporter=line && pnpm lint`

Expected: PASS；焦点恢复断言在全页导航后成立。

### Task 6: 统一知识资产与政策机会池

**Files:**
- Modify: `components/knowledge/knowledge-list-client.tsx`
- Modify: `components/policies/policy-list-client.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: 写出失败的状态反馈断言**

新建 `tests/unit/policy-list-client.test.tsx`：

```tsx
// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PolicyListClient } from '@/components/policies/policy-list-client'

describe('PolicyListClient', () => {
  it('announces the demo follow-up update', () => {
    render(<PolicyListClient items={[{ id: 1, title: '研发补助', status: '待研判', publisher: '市科技局', deadline: '2026-12-01', directions: '支持研发投入', eligibleEntities: '企业', owner: '王敏' }]} />)
    fireEvent.click(screen.getByRole('button', { name: '标记跟进' }))
    expect(screen.getByRole('status')).toHaveTextContent('Demo 状态已更新')
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `pnpm vitest run tests/unit/policy-list-client.test.tsx`

Expected: FAIL，因为当前反馈文本没有 `role="status"`。

- [ ] **Step 3: 实现资源清单和机会池反馈**

将两页的 filter section 统一改为 `.filter-bar`，列表容器改为 `.resource-list`。保留所有现有查询、类型、状态和 `statusById` 状态。知识资产的每个条目使用 `article.resource-item`，并以 `<StatusBadge tone="neutral">` 展示类型；政策机会以 `info`、`warning`、`success` 映射“待研判”“跟进中”“已转项目”。

将政策更新提示替换为：

```tsx
{Object.keys(statusById).length > 0 && <p className="inline-feedback" role="status">Demo 状态已更新，刷新后恢复种子数据。</p>}
```

筛选为空时使用 `<div className="empty-state" role="status">`，保留现有中文空提示文本。

- [ ] **Step 4: 运行政策组件测试**

Run: `pnpm vitest run tests/unit/policy-list-client.test.tsx`

Expected: PASS。

- [ ] **Step 5: 记录提交不可用**

当前目录没有 `.git`，不执行 Git 提交。

### Task 7: 端到端布局验证与完整回归

**Files:**
- Modify: `tests/e2e/project-lifecycle.spec.ts`
- Modify: `playwright.config.ts`（仅在需要新增 `projects` 时）

- [ ] **Step 1: 添加失败的窄屏导航断言**

在 `tests/e2e/project-lifecycle.spec.ts` 新增：

```tsx
test('keeps primary navigation and project ledger usable on a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/projects')
  await expect(page.getByRole('navigation', { name: '主导航' })).toBeVisible()
  await expect(page.getByRole('table', { name: '项目台账' })).toBeVisible()
  await expect(page.getByRole('button', { name: '新建项目' })).toBeVisible()
})
```

- [ ] **Step 2: 运行窄屏测试确认失败或捕捉布局回归**

Run: `pnpm exec playwright test tests/e2e/project-lifecycle.spec.ts --grep 'narrow viewport' --reporter=line`

Expected: 在 Task 2–4 未完成前失败；完成后通过。

- [ ] **Step 3: 最小化修复响应式样式**

只在 `app/globals.css` 增加缺失规则：移动端不隐藏导航文本、筛选项变为单列、标题区换行、`table-wrap` 保持横向滚动、模态框宽度为 `min(720px, calc(100vw - 32px))`。不得通过固定视口宽度、隐藏主操作或删除表格列来规避测试。

- [ ] **Step 4: 运行全部验证**

Run: `pnpm test && pnpm lint && pnpm build && pnpm exec playwright test --reporter=line`

Expected: 所有单元测试、lint、生产构建和 Playwright 场景均通过。

- [ ] **Step 5: 手动视觉核查**

在 `pnpm dev` 下检查 `/`、`/projects`、任一 `/projects/:id`、`/knowledge`、`/policies`：

1. 1440px：侧栏、指标、表格和分区边界清晰，颜色与状态文字同时可读。
2. 375px：导航与主操作可达，筛选和表单没有横向溢出，表格可横向滑动。
3. 键盘：Tab 可见焦点，模态框的字段仍有明确标签。

- [ ] **Step 6: 记录提交不可用**

当前目录没有 `.git`，不执行 Git 提交。

- [ ] **Step 7: 隔离端到端测试数据库并补齐驾驶舱关注细节**

为 Playwright 添加 `tests/e2e/global-setup.ts` 和 `tests/e2e/global-teardown.ts`，在测试前删除独立的 `data/public-affairs-e2e.db`，在测试结束后删除它。`playwright.config.ts` 的 `webServer.command` 必须将绝对 `PUBLIC_AFFAIRS_DB_PATH` 指向该独立文件，而不再使用默认演示库。运行 E2E 前记录 `data/public-affairs.db` 的项目数；完整 E2E 后确认该数量不变，并确认临时数据库已删除。

扩展 `tests/unit/attention-list.test.tsx`，令测试项目包含负责人和截止日期，并断言关注项可读显示“负责人：…”与“截止：…”。先运行并确认旧组件失败。随后扩展 `AttentionList` 的输入类型和展示，使每一行除了风险/逾期数还展示 owner、endDate 与语义状态标签；`app/page.tsx` 继续传递真实项目摘要，不引入新查询。

Run: `pnpm vitest run tests/unit/attention-list.test.tsx && CI=1 pnpm exec playwright test --reporter=line && pnpm lint`

Expected: PASS；端到端测试不会写入或保留演示数据库，驾驶舱关注项可直接定位责任人和截止节点。
