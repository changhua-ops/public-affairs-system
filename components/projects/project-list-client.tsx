'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { ProjectSummary } from '@/lib/repositories/project-repository'
import { ProjectCreateDialog } from '@/components/projects/project-create-dialog'
import { stageLabels } from '@/lib/domain/project-rules'

export function ProjectListClient({ projects }: { projects: ProjectSummary[] }) {
  const [query, setQuery] = useState('')
  const [stage, setStage] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const filtered = useMemo(() => projects.filter((project) => (!query || `${project.name} ${project.owner} ${project.category}`.includes(query)) && (!stage || project.stage === stage)), [projects, query, stage])

  return <>
    <section className="page-head"><div><h1>项目管理</h1><p>统一查看申报、立项、执行与验收项目。</p></div><button className="button" onClick={() => setIsCreating(true)}>新建项目</button></section>
    <section className="section" style={{ marginTop: 0 }}><div className="form-grid"><label className="field"><span>关键词</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="项目名称、负责人或类别" /></label><label className="field"><span>项目阶段</span><select value={stage} onChange={(event) => setStage(event.target.value)}><option value="">全部阶段</option>{Object.entries(stageLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div></section>
    <section className="grid" style={{ marginTop: 16 }}>{filtered.map((project) => <Link key={project.id} href={`/projects/${project.id}`} className="card"><div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><h2>{project.name}</h2><span className="badge">{stageLabels[project.stage]}</span></div><p className="meta">{project.category} · {project.entity}</p><p className="meta">负责人：{project.owner}　结束：{project.endDate}</p><p style={{ marginBottom: 0, fontSize: 14 }}>已到账 {project.fundReceiptAmount.toFixed(1)} 万元 · 未关闭风险 {project.openRiskCount} · 待办 {project.openTaskCount}</p></Link>)}</section>
    {filtered.length === 0 && <p className="meta" style={{ marginTop: 24 }}>没有符合筛选条件的项目。</p>}
    {isCreating && <ProjectCreateDialog onClose={() => setIsCreating(false)} />}
  </>
}
