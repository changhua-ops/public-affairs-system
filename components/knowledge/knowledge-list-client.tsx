'use client'

import { ArrowUpRight, BookOpenText, ClipboardList, FileText, FolderArchive, Lightbulb, Search } from 'lucide-react'
import { useMemo, useState, type ComponentType } from 'react'
import type { KnowledgeItem } from '@/lib/repositories/project-repository'
import { filterKnowledgeItems } from '@/lib/domain/knowledge'
import { StatusBadge } from '@/components/ui/status-badge'

const typeLabels: Record<KnowledgeItem['type'], string> = { SOP: 'SOP', TEMPLATE: '模板', PROJECT_DOCUMENT: '项目资料', EXPERIENCE: '经验条目' }
const typeIcons: Record<KnowledgeItem['type'], ComponentType<{ size?: number; strokeWidth?: number }>> = { SOP: ClipboardList, TEMPLATE: FileText, PROJECT_DOCUMENT: FolderArchive, EXPERIENCE: Lightbulb }

export function KnowledgeListClient({ items }: { items: KnowledgeItem[] }) {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const filtered = useMemo(() => filterKnowledgeItems(items, query).filter((item) => !type || item.type === type), [items, query, type])
  const counts = useMemo(() => Object.fromEntries(Object.keys(typeLabels).map((itemType) => [itemType, items.filter((item) => item.type === itemType).length])) as Record<KnowledgeItem['type'], number>, [items])

  return <>
    <section className="page-head resource-page-head resource-page-head--knowledge">
      <div><span className="eyebrow"><BookOpenText size={15} />组织知识库</span><h1>知识资产</h1><p>把可复用的方法、资料与经验沉淀为团队可检索的工作资源。</p></div>
      <div className="resource-page-head__aside"><strong>{items.length}</strong><span>项已沉淀资产</span></div>
    </section>

    <section className="knowledge-overview" aria-label="知识资产概览">
      <div className="knowledge-overview__intro"><span>资产概览</span><strong>共 {items.length} 项资产</strong><p>按场景与项目归档，减少重复编写和资料遗漏。</p></div>
      <div className="knowledge-overview__types">
        {Object.entries(typeLabels).map(([value, label]) => {
          const Icon = typeIcons[value as KnowledgeItem['type']]
          return <div className="knowledge-type-stat" key={value}><Icon size={18} /><span>{label} {counts[value as KnowledgeItem['type']]}</span></div>
        })}
      </div>
    </section>

    <section className="filter-bar resource-filter" aria-label="知识资产筛选">
      <label className="field resource-search"><span>检索知识资产</span><span className="input-with-icon"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="标题、标签或摘要" /></span></label>
      <label className="field resource-select"><span>资产类型</span><select value={type} onChange={(event) => setType(event.target.value)}><option value="">全部类型</option>{Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <p className="filter-count" aria-live="polite">当前显示 <strong>{filtered.length}</strong> 项</p>
    </section>

    <section className="knowledge-list" aria-label="知识资产列表">
      {filtered.map((item) => {
        const Icon = typeIcons[item.type]
        return <article className="knowledge-item" key={item.id}>
          <div className="knowledge-item__icon"><Icon size={21} /></div>
          <div className="knowledge-item__content"><div className="knowledge-item__title"><h2>{item.title}</h2><StatusBadge tone="neutral">{typeLabels[item.type]}</StatusBadge></div><p>{item.summary}</p><div className="knowledge-item__meta"><span>标签：{item.tags}</span><span>关联项目：{item.projectName ?? '通用资产'}</span></div></div>
          <a className="knowledge-item__link" href={item.link} aria-label={`查看 ${item.title}`}><span>查看资料</span><ArrowUpRight size={17} /></a>
        </article>
      })}
    </section>
    {filtered.length === 0 && <div className="empty-state" role="status">没有匹配的知识资产。</div>}
  </>
}
