'use client'

import { useMemo, useState } from 'react'
import type { KnowledgeItem } from '@/lib/repositories/project-repository'
import { filterKnowledgeItems } from '@/lib/domain/knowledge'
import { StatusBadge } from '@/components/ui/status-badge'

const typeLabels: Record<KnowledgeItem['type'], string> = { SOP: 'SOP', TEMPLATE: '模板', PROJECT_DOCUMENT: '项目资料', EXPERIENCE: '经验条目' }

export function KnowledgeListClient({ items }: { items: KnowledgeItem[] }) {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const filtered = useMemo(() => filterKnowledgeItems(items, query).filter((item) => !type || item.type === type), [items, query, type])

  return <>
    <section className="page-head">
      <div><h1>知识资产</h1><p>沉淀项目资料、SOP、模板与验收经验，并按项目关联复用。</p></div>
      <span className="badge">Demo 资料库</span>
    </section>
    <section className="filter-bar">
      <div className="form-grid">
        <label className="field"><span>检索知识资产</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="标题、标签或摘要" /></label>
        <label className="field"><span>资产类型</span><select value={type} onChange={(event) => setType(event.target.value)}><option value="">全部类型</option>{Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      </div>
    </section>
    <section className="resource-list" aria-label="知识资产列表">
      {filtered.map((item) => <article className="resource-item" key={item.id}>
        <header className="resource-item__header"><h2>{item.title}</h2><StatusBadge tone="neutral">{typeLabels[item.type]}</StatusBadge></header>
        <p className="resource-item__meta">标签：{item.tags}</p>
        <p>{item.summary}</p>
        <p className="resource-item__meta">关联项目：{item.projectName ?? '通用资产'}</p>
      </article>)}
    </section>
    {filtered.length === 0 && <div className="empty-state" role="status">没有匹配的知识资产。</div>}
  </>
}
