'use client'

import { useMemo, useState } from 'react'
import type { PolicyOpportunity } from '@/lib/repositories/project-repository'
import { StatusBadge, type StatusTone } from '@/components/ui/status-badge'

const statusTones: Record<string, StatusTone> = { 待研判: 'info', 跟进中: 'warning', 已转项目: 'success' }

export function PolicyListClient({ items }: { items: PolicyOpportunity[] }) {
  const [statusById, setStatusById] = useState<Record<number, string>>({})
  const [followUpFeedback, setFollowUpFeedback] = useState<{ title: string; status: string } | null>(null)
  const [filter, setFilter] = useState('')
  const visibleItems = useMemo(() => items.map((item) => ({ ...item, status: statusById[item.id] ?? item.status })).filter((item) => !filter || item.status === filter), [items, statusById, filter])

  return <>
    <section className="page-head">
      <div><h1>政策机会池</h1><p>首期展示人工维护的机会池；后续扩展政策采集、匹配与负责人推送。</p></div>
      <span className="badge">Demo 政策池</span>
    </section>
    <section className="filter-bar">
      <label className="field"><span>跟进状态</span><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="">全部状态</option><option value="待研判">待研判</option><option value="跟进中">跟进中</option><option value="已转项目">已转项目</option></select></label>
    </section>
    <section className="resource-list" aria-label="政策机会列表">
      {visibleItems.map((item) => <article className="resource-item" key={item.id}>
        <header className="resource-item__header"><h2>{item.title}</h2><StatusBadge tone={statusTones[item.status] ?? 'neutral'}>{item.status}</StatusBadge></header>
        <p className="resource-item__meta">发布：{item.publisher} · 截止：{item.deadline}</p>
        <p>{item.directions}</p>
        <p className="resource-item__meta">适用主体：{item.eligibleEntities} · 跟进人：{item.owner}</p>
        {item.status === '待研判' && <button className="resource-item__action button secondary" onClick={() => {
          setStatusById((current) => ({ ...current, [item.id]: '跟进中' }))
          setFollowUpFeedback({ title: item.title, status: '跟进中' })
        }}>标记跟进</button>}
      </article>)}
    </section>
    {visibleItems.length === 0 && <div className="empty-state" role="status">没有匹配的政策机会。</div>}
    {followUpFeedback && <p className="inline-feedback" role="status">{followUpFeedback.title}已标记为{followUpFeedback.status}。Demo 状态已更新，刷新后恢复种子数据。</p>}
  </>
}
