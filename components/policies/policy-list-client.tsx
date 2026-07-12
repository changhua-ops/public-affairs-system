'use client'

import { useMemo, useState } from 'react'
import type { PolicyOpportunity } from '@/lib/repositories/project-repository'

export function PolicyListClient({ items }: { items: PolicyOpportunity[] }) {
  const [statusById, setStatusById] = useState<Record<number, string>>({})
  const [filter, setFilter] = useState('')
  const visibleItems = useMemo(() => items.map((item) => ({ ...item, status: statusById[item.id] ?? item.status })).filter((item) => !filter || item.status === filter), [items, statusById, filter])

  return <><section className="page-head"><div><h1>政策机会池</h1><p>首期展示人工维护的机会池；后续扩展政策采集、匹配与负责人推送。</p></div><span className="badge">Demo 政策池</span></section><section className="section" style={{ marginTop: 0 }}><label className="field" style={{ maxWidth: 280 }}><span>跟进状态</span><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="">全部状态</option><option value="待研判">待研判</option><option value="跟进中">跟进中</option><option value="已转项目">已转项目</option></select></label></section><section className="grid" style={{ marginTop: 16 }}>{visibleItems.map((item) => <article className="card" key={item.id}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}><h2>{item.title}</h2><span className="badge">{item.status}</span></div><p className="meta">发布：{item.publisher} · 截止：{item.deadline}</p><p>{item.directions}</p><p className="meta">适用主体：{item.eligibleEntities} · 跟进人：{item.owner}</p><button className="button secondary" onClick={() => setStatusById((current) => ({ ...current, [item.id]: '跟进中' }))}>标记跟进</button></article>)}</section>{Object.keys(statusById).length > 0 && <p className="meta" style={{ marginTop: 16 }}>Demo 状态已更新，刷新后恢复种子数据。</p>}</>
}
