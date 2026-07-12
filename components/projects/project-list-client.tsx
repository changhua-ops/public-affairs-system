'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { ProjectSummary } from '@/lib/repositories/project-repository'
import { ProjectCreateDialog } from '@/components/projects/project-create-dialog'
import { stageLabels } from '@/lib/domain/project-rules'
import { StatusBadge, type StatusTone } from '@/components/ui/status-badge'

const stageTones: Record<ProjectSummary['stage'], StatusTone> = {
  APPLICATION: 'warning',
  ESTABLISHED: 'neutral',
  EXECUTION: 'info',
  ACCEPTANCE: 'warning',
  COMPLETED: 'success',
}

export function ProjectListClient({ projects }: { projects: ProjectSummary[] }) {
  const [query, setQuery] = useState('')
  const [stage, setStage] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const filtered = useMemo(() => projects.filter((project) => (!query || `${project.name} ${project.owner} ${project.category}`.includes(query)) && (!stage || project.stage === stage)), [projects, query, stage])

  return <>
    <section className="page-head"><div><h1>项目管理</h1><p>统一查看申报、立项、执行与验收项目。</p></div><button className="button" onClick={() => setIsCreating(true)}>新建项目</button></section>
    <section className="filter-bar" aria-label="项目筛选">
      <div className="form-grid">
        <label className="field"><span>关键词</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="项目名称、负责人或类别" /></label>
        <label className="field"><span>项目阶段</span><select value={stage} onChange={(event) => setStage(event.target.value)}><option value="">全部阶段</option>{Object.entries(stageLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      </div>
      {(query || stage) && <button type="button" className="button button--quiet" onClick={() => { setQuery(''); setStage('') }}>清除筛选</button>}
    </section>
    {filtered.length > 0 && <div className="table-wrap" style={{ marginTop: 16 }}>
      <table className="data-table" aria-label="项目台账">
        <thead><tr><th scope="col">项目名称</th><th scope="col">当前阶段</th><th scope="col">负责人</th><th scope="col">结束时间</th><th scope="col">资金到账</th><th scope="col">待办 / 风险</th></tr></thead>
        <tbody>{filtered.map((project) => <tr key={project.id}>
          <th scope="row"><Link href={`/projects/${project.id}`}>{project.name}</Link><span className="data-table__secondary">{project.category} · {project.entity}</span></th>
          <td><StatusBadge tone={stageTones[project.stage]}>{stageLabels[project.stage]}</StatusBadge></td>
          <td>{project.owner}</td>
          <td>{project.endDate}</td>
          <td>{project.fundReceiptAmount.toFixed(1)} 万元</td>
          <td>待办 {project.openTaskCount} · 风险 {project.openRiskCount}</td>
        </tr>)}</tbody>
      </table>
    </div>}
    {filtered.length === 0 && <p className="empty-state meta" role="status">没有符合筛选条件的项目。</p>}
    {isCreating && <ProjectCreateDialog onClose={() => setIsCreating(false)} />}
  </>
}
