'use client'

import { ArrowRight, CalendarDays, CircleCheck, ClipboardPenLine, Radar, UserRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { PolicyOpportunity } from '@/lib/repositories/project-repository'
import { StatusBadge, type StatusTone } from '@/components/ui/status-badge'

const statusTones: Record<string, StatusTone> = { 待研判: 'info', 跟进中: 'warning', 已转项目: 'success' }

export function PolicyListClient({ items }: { items: PolicyOpportunity[] }) {
  const [statusById, setStatusById] = useState<Record<number, string>>({})
  const [followUpFeedback, setFollowUpFeedback] = useState<{ title: string; status: string } | null>(null)
  const [filter, setFilter] = useState('')
  const allItems = useMemo(() => items.map((item) => ({ ...item, status: statusById[item.id] ?? item.status })), [items, statusById])
  const visibleItems = useMemo(() => allItems.filter((item) => !filter || item.status === filter), [allItems, filter])
  const count = (status: string) => allItems.filter((item) => item.status === status).length

  return <>
    <section className="page-head resource-page-head resource-page-head--policies">
      <div><span className="eyebrow"><Radar size={15} />机会研判工作台</span><h1>政策机会池</h1><p>围绕政策窗口、适配方向与跟进责任，形成可决策的机会清单。</p></div>
      <div className="resource-page-head__aside"><strong>{items.length}</strong><span>项在册机会</span></div>
    </section>

    <section className="policy-overview" aria-label="政策机会概览">
      <div className="policy-stat policy-stat--pending"><ClipboardPenLine size={19} /><div><span>待研判机会</span><strong>{count('待研判')}</strong></div></div>
      <div className="policy-stat policy-stat--tracking"><Radar size={19} /><div><span>跟进中的机会</span><strong>{count('跟进中')}</strong></div></div>
      <div className="policy-stat policy-stat--converted"><CircleCheck size={19} /><div><span>已转项目</span><strong>{count('已转项目')}</strong></div></div>
      <div className="policy-overview__note"><strong>处理建议</strong><span>优先完成待研判机会的适配评估，再明确跟进人和后续动作。</span></div>
    </section>

    <section className="filter-bar policy-filter" aria-label="政策机会筛选">
      <label className="field resource-select"><span>跟进状态</span><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="">全部状态</option><option value="待研判">待研判</option><option value="跟进中">跟进中</option><option value="已转项目">已转项目</option></select></label>
      <p className="filter-count" aria-live="polite">当前显示 <strong>{visibleItems.length}</strong> 项机会</p>
    </section>

    <section className="policy-list" aria-label="政策机会列表">
      <div className="policy-list__header"><span>机会与研判方向</span><span>时效与来源</span><span>适用对象 / 跟进人</span><span>处理状态</span></div>
      {visibleItems.map((item) => <article className="policy-item" key={item.id}>
        <div className="policy-item__main"><h2>{item.title}</h2><p>{item.directions}</p></div>
        <div className="policy-item__deadline"><CalendarDays size={16} /><div><span>申报截止</span><strong>{item.deadline}</strong><small>{item.publisher}</small></div></div>
        <div className="policy-item__owner"><UserRound size={16} /><div><span>{item.eligibleEntities}</span><strong>{item.owner}</strong></div></div>
        <div className="policy-item__action"><StatusBadge tone={statusTones[item.status] ?? 'neutral'}>{item.status}</StatusBadge>{item.status === '待研判' && <button className="button policy-item__follow" onClick={() => { setStatusById((current) => ({ ...current, [item.id]: '跟进中' })); setFollowUpFeedback({ title: item.title, status: '跟进中' }) }}>标记跟进 <ArrowRight size={16} /></button>}</div>
      </article>)}
    </section>
    {visibleItems.length === 0 && <div className="empty-state" role="status">没有匹配的政策机会。</div>}
    {followUpFeedback && <p className="inline-feedback" role="status">{followUpFeedback.title}已标记为{followUpFeedback.status}。Demo 状态已更新，刷新后恢复种子数据。</p>}
  </>
}
