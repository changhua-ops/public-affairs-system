'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { StatusBadge, type StatusTone } from '@/components/ui/status-badge'
import { getNextStage, stageLabels } from '@/lib/domain/project-rules'
import type { ProjectDetail } from '@/lib/repositories/project-repository'

type ProjectDetailProps = { project: ProjectDetail; showRiskForm: boolean; showTaskForm: boolean; showReceiptForm: boolean }

const stageTones: Record<ProjectDetail['stage'], StatusTone> = {
  APPLICATION: 'warning',
  ESTABLISHED: 'neutral',
  EXECUTION: 'info',
  ACCEPTANCE: 'warning',
  COMPLETED: 'success',
}

const taskTones: Record<ProjectDetail['tasks'][number]['status'], StatusTone> = {
  TODO: 'neutral',
  IN_PROGRESS: 'info',
  DONE: 'success',
}

const taskStatusLabels: Record<ProjectDetail['tasks'][number]['status'], string> = {
  TODO: '待办',
  IN_PROGRESS: '进行中',
  DONE: '已完成',
}

const riskTones: Record<ProjectDetail['risks'][number]['level'], StatusTone> = {
  HIGH: 'danger',
  MEDIUM: 'warning',
  LOW: 'neutral',
}

const focusableSelector = 'a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
const modalTriggerStorageKey = 'project-detail-modal-trigger'

function getFocusableElements(container: HTMLElement | null) {
  return container ? Array.from(container.querySelectorAll<HTMLElement>(focusableSelector)).filter((element) => !element.hasAttribute('hidden')) : []
}

function rememberModalTrigger(event: MouseEvent<HTMLButtonElement>) {
  if (typeof window === 'undefined' || !event.currentTarget.id) return
  try {
    window.sessionStorage.setItem(modalTriggerStorageKey, event.currentTarget.id)
  } catch {
    // Focus restoration is optional when session storage is unavailable.
  }
}

function FormModal({ children, label, onClose }: { children: ReactNode; label: string; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusInitialControl = window.setTimeout(() => getFocusableElements(dialogRef.current)[0]?.focus(), 0)
    return () => {
      window.clearTimeout(focusInitialControl)
      if (previousFocusRef.current?.isConnected) previousFocusRef.current.focus()
    }
  }, [])

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      return
    }
    if (event.key !== 'Tab') return

    const controls = getFocusableElements(dialogRef.current)
    if (controls.length === 0) {
      event.preventDefault()
      return
    }
    const first = controls[0]
    const last = controls[controls.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={label} onKeyDown={handleKeyDown}><div className="modal" ref={dialogRef}>{children}</div></div>
}

function AsyncProjectForm({ action, projectUrl, children }: { action: string; projectUrl: string; children: (pending: boolean) => ReactNode }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const feedbackId = useId()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError('')

    try {
      const response = await fetch(action, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
      })
      const payload = await response.json().catch(() => null) as { error?: unknown } | null
      if (!response.ok) {
        const serverError = typeof payload?.error === 'string' ? payload.error : '提交失败，请重试。'
        setError(`${serverError} 请检查输入后重试。`)
        return
      }
      window.location.assign(projectUrl)
    } catch {
      setError('提交失败，请重试。 请检查输入后重试。')
    } finally {
      setPending(false)
    }
  }

  return <form action={action} method="post" onSubmit={submit} aria-describedby={error ? feedbackId : undefined}>
    {children(pending)}
    {error && <p id={feedbackId} className="form-feedback" role="alert">{error}</p>}
  </form>
}

export function ProjectDetailClient({ project, showRiskForm, showTaskForm, showReceiptForm }: ProjectDetailProps) {
  const projectUrl = `/projects/${project.id}`
  const nextStage = getNextStage(project.stage)
  const router = useRouter()
  const hasOpenModal = showTaskForm || showRiskForm || showReceiptForm
  const navigateToProject = () => router.push(projectUrl)

  useEffect(() => {
    if (hasOpenModal || typeof window === 'undefined') return
    let triggerId = ''
    try {
      triggerId = window.sessionStorage.getItem(modalTriggerStorageKey) ?? ''
    } catch {
      return
    }
    if (!triggerId) return

    const restoreFocus = window.setTimeout(() => {
      document.getElementById(triggerId)?.focus()
      try {
        window.sessionStorage.removeItem(modalTriggerStorageKey)
      } catch {
        // Nothing else is required when session storage becomes unavailable.
      }
    }, 0)
    return () => window.clearTimeout(restoreFocus)
  }, [hasOpenModal])

  return <>
    <Link href="/projects" className="meta" style={{ textDecoration: 'none' }}>← 返回项目列表</Link>

    <section className="page-head project-titlebar" style={{ marginTop: 14 }}>
      <div>
        <h1>{project.name}</h1>
        <p>{project.category} · {project.entity} · 负责人：{project.owner}</p>
      </div>
      <StatusBadge tone={stageTones[project.stage]}>{stageLabels[project.stage]}</StatusBadge>
    </section>

    <section className="project-summary" aria-label="项目概览">
      <div className="grid">
        <article className="card"><p className="meta">项目经费</p><h2>{project.totalBudget.toFixed(1)} 万元</h2><p className="meta">财政 {project.fiscalBudget.toFixed(1)} · 已执行 {project.executedAmount.toFixed(1)} · 已到账 {project.fundReceiptAmount.toFixed(1)}</p></article>
        <article className="card"><p className="meta">执行状态</p><h2>待办 {project.openTaskCount} 项</h2><p className="meta">未关闭风险 {project.openRiskCount} 项，其中高风险 {project.highRiskCount} 项</p></article>
        <article className="card"><p className="meta">起止日期</p><h2>{project.startDate}</h2><p className="meta">至 {project.endDate}</p></article>
      </div>
    </section>

    <section className="lifecycle-panel" aria-label="生命周期推进">
      <div className="lifecycle-panel__header">
        <div>
          <h2 id="project-lifecycle-heading">生命周期推进</h2>
          <p>当前阶段：{stageLabels[project.stage]}，{nextStage ? '确认交付物后可推进至下一阶段。' : '项目已完成，生命周期无需继续推进。'}</p>
        </div>
        {nextStage && <AsyncProjectForm action={`/api/projects/${project.id}/stage`} projectUrl={projectUrl}>{(pending) => <><input type="hidden" name="stage" value={nextStage} /><button className="button" disabled={pending} aria-busy={pending}>{pending ? '提交中…' : `推进至${stageLabels[nextStage]}`}</button></>}</AsyncProjectForm>}
      </div>
      <div className="lifecycle-timeline" aria-labelledby="project-lifecycle-heading">
        <span className="lifecycle-timeline__label">当前阶段：{stageLabels[project.stage]}</span>
        {nextStage ? <span className="meta">下一阶段：{stageLabels[nextStage]}</span> : <span className="meta">已完成</span>}
      </div>
    </section>

    <section className="detail-panel" aria-labelledby="project-progress-heading">
      <div className="detail-panel__heading"><h2 id="project-progress-heading">重要进展</h2></div>
      <p>{project.progressNote || '暂无进展说明。'}</p>
    </section>

    <section className="detail-panel" aria-labelledby="project-tasks-heading">
      <div className="detail-panel__heading"><div><div className="status-heading"><h2 id="project-tasks-heading">任务与节点</h2>{project.overdueTaskCount > 0 && <StatusBadge tone="danger">逾期 {project.overdueTaskCount} 项</StatusBadge>}</div><p>按阶段追踪责任人和截止时间。</p></div><form action={projectUrl} method="get"><button id="add-task-trigger" className="button" name="addTask" value="1" onClick={rememberModalTrigger}>新增任务</button></form></div>
      {project.tasks.length ? project.tasks.map((task) => <div className="row" key={task.id}><div><strong>{task.title}</strong><p className="meta">负责人：{task.owner} · 截止：{task.dueDate}</p></div><StatusBadge tone={taskTones[task.status]}>{task.priority}优先级 · {taskStatusLabels[task.status]}</StatusBadge></div>) : <p className="meta">暂无任务记录。</p>}
    </section>

    <section className="detail-panel" aria-labelledby="project-risks-heading">
      <div className="detail-panel__heading"><div><h2 id="project-risks-heading">风险管理</h2><p>识别关键风险并跟踪应对措施。</p></div><form action={projectUrl} method="get"><button id="add-risk-trigger" className="button" name="addRisk" value="1" onClick={rememberModalTrigger}>新增风险</button></form></div>
      {project.risks.length ? project.risks.map((risk) => <div className="row" key={risk.id}><div><strong>{risk.title}</strong><p className="meta">{risk.description} · 应对：{risk.mitigation}</p></div><StatusBadge tone={risk.closed ? 'success' : riskTones[risk.level]}>{risk.closed ? '已关闭' : risk.level === 'HIGH' ? '高风险' : risk.level === 'MEDIUM' ? '中风险' : '低风险'}</StatusBadge></div>) : <p className="meta">暂无风险记录。</p>}
    </section>

    <section className="detail-panel" aria-labelledby="project-funds-heading">
      <div className="detail-panel__heading"><div><h2 id="project-funds-heading">资金到账</h2><p>记录项目到账、付款单位和佐证资料。</p></div><form action={projectUrl} method="get"><button id="add-receipt-trigger" className="button" name="addReceipt" value="1" onClick={rememberModalTrigger}>新增到账</button></form></div>
      {project.fundReceipts.length ? project.fundReceipts.map((receipt) => <div className="row" key={receipt.id}><div><strong>{receipt.payer}</strong><p className="meta">{receipt.receivedAt} · {receipt.fundingEntity} · 登记人：{receipt.registrar}{receipt.evidence ? ` · 证明资料：${receipt.evidence}` : ''}</p></div><StatusBadge tone="success">{receipt.amount.toFixed(1)} 万元</StatusBadge></div>) : <p className="meta">暂无到账记录。</p>}
    </section>

    <section className="detail-panel" aria-labelledby="project-materials-heading">
      <div className="detail-panel__heading"><h2 id="project-materials-heading">技术合同与项目资料</h2></div>
      {project.contracts.map((contract) => <div className="row" key={contract.id}><div><strong>{contract.title}</strong><p className="meta">{contract.number} · {contract.type} · 技术交易额 {contract.recognizedAmount.toFixed(1)} 万元</p></div><StatusBadge>{contract.amount.toFixed(1)} 万元</StatusBadge></div>)}
      {project.assets.map((asset) => <div className="row" key={asset.id}><div><strong>{asset.title}</strong><p className="meta">{asset.tags} · {asset.summary}</p></div><StatusBadge tone="neutral">{asset.type}</StatusBadge></div>)}
      {project.contracts.length === 0 && project.assets.length === 0 && <p className="meta">暂无合同或项目资料。</p>}
    </section>

    {showTaskForm && <FormModal label="新增任务" onClose={navigateToProject}><AsyncProjectForm action={`/api/projects/${project.id}/tasks`} projectUrl={projectUrl}>{(pending) => <><input type="hidden" name="redirectTo" value={projectUrl} /><h2 style={{ marginTop: 0 }}>新增任务</h2><div className="form-grid"><label className="field full"><span>任务标题</span><input name="title" aria-label="任务标题" required /></label><label className="field"><span>任务负责人</span><input name="owner" aria-label="任务负责人" required /></label><label className="field"><span>任务截止日期</span><input type="date" name="dueDate" aria-label="任务截止日期" required /></label><label className="field"><span>任务优先级</span><select name="priority" aria-label="任务优先级" defaultValue="中"><option value="高">高</option><option value="中">中</option><option value="低">低</option></select></label></div><div className="actions"><Link className="button secondary" href={projectUrl}>取消</Link><button className="button" disabled={pending} aria-busy={pending}>{pending ? '提交中…' : '保存任务'}</button></div></>}</AsyncProjectForm></FormModal>}
    {showRiskForm && <FormModal label="新增风险" onClose={navigateToProject}><AsyncProjectForm action={`/api/projects/${project.id}/risks`} projectUrl={projectUrl}>{(pending) => <><input type="hidden" name="redirectTo" value={projectUrl} /><h2 style={{ marginTop: 0 }}>新增风险</h2><div className="form-grid"><label className="field full"><span>风险标题</span><input name="title" aria-label="风险标题" required /></label><label className="field"><span>风险等级</span><select name="level" aria-label="风险等级" defaultValue="HIGH"><option value="HIGH">高风险</option><option value="MEDIUM">中风险</option><option value="LOW">低风险</option></select></label><label className="field"><span>应对措施</span><input name="mitigation" aria-label="应对措施" required /></label><label className="field full"><span>风险描述</span><textarea name="description" aria-label="风险描述" rows={3} required /></label></div><div className="actions"><Link className="button secondary" href={projectUrl}>取消</Link><button className="button" disabled={pending} aria-busy={pending}>{pending ? '提交中…' : '保存风险'}</button></div></>}</AsyncProjectForm></FormModal>}
    {showReceiptForm && <FormModal label="新增到账" onClose={navigateToProject}><AsyncProjectForm action={`/api/projects/${project.id}/fund-receipts`} projectUrl={projectUrl}>{(pending) => <><input type="hidden" name="redirectTo" value={projectUrl} /><h2 style={{ marginTop: 0 }}>新增到账</h2><div className="form-grid"><label className="field"><span>到账时间</span><input type="date" name="receivedAt" aria-label="到账时间" required /></label><label className="field"><span>到账金额（万元）</span><input type="number" step="0.01" min="0.01" name="amount" aria-label="到账金额（万元）" required /></label><label className="field"><span>付款单位</span><input name="payer" aria-label="付款单位" required /></label><label className="field"><span>资金主体</span><input name="fundingEntity" aria-label="资金主体" required /></label><label className="field"><span>登记人</span><input name="registrar" aria-label="登记人" required /></label><label className="field"><span>证明资料</span><input name="evidence" aria-label="证明资料" /></label></div><div className="actions"><Link className="button secondary" href={projectUrl}>取消</Link><button className="button" disabled={pending} aria-busy={pending}>{pending ? '提交中…' : '保存到账'}</button></div></>}</AsyncProjectForm></FormModal>}
  </>
}
