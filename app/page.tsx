import Link from 'next/link'
import { AttentionList } from '@/components/dashboard/attention-list'
import { DashboardCards } from '@/components/dashboard/dashboard-cards'
import { stageLabels } from '@/lib/domain/project-rules'
import { getProjectRepository } from '@/lib/server-repository'

export const dynamic = 'force-dynamic'

export default function DashboardPage() {
  const projects = getProjectRepository().listProjects()
  const totalBudget = projects.reduce((sum, project) => sum + project.totalBudget, 0)
  const executedAmount = projects.reduce((sum, project) => sum + project.executedAmount, 0)
  const receivedAmount = projects.reduce((sum, project) => sum + project.fundReceiptAmount, 0)
  const highRiskCount = projects.reduce((sum, project) => sum + project.highRiskCount, 0)
  const overdueTaskCount = projects.reduce((sum, project) => sum + project.overdueTaskCount, 0)
  const urgentProjects = projects.filter((project) => project.highRiskCount > 0 || project.overdueTaskCount > 0)

  return <main className="container">
    <header className="page-head">
      <div><h1>管理驾驶舱</h1><p>实时聚合公共事务项目进展、资金与风险。</p></div>
      <Link className="button secondary" href="/projects">进入项目管理</Link>
    </header>
    <DashboardCards projectCount={projects.length} highRiskCount={highRiskCount} overdueTaskCount={overdueTaskCount} receivedAmount={receivedAmount} executionRate={totalBudget === 0 ? 0 : executedAmount / totalBudget} />
    <section className="section" aria-labelledby="key-projects-heading">
      <h2 id="key-projects-heading">重点项目进展</h2>
      <div className="table-wrap">
        <table className="data-table" aria-label="重点项目">
          <thead><tr><th scope="col">项目名称</th><th scope="col">项目阶段</th><th scope="col">负责人</th><th scope="col">结束时间</th><th scope="col">资金到账</th></tr></thead>
          <tbody>{projects.length ? projects.map((project) => <tr key={project.id}>
            <th scope="row"><Link href={`/projects/${project.id}`}>{project.name}</Link></th>
            <td>{stageLabels[project.stage]}</td>
            <td>{project.owner}</td>
            <td>{project.endDate}</td>
            <td>{project.fundReceiptAmount.toFixed(1)} 万元</td>
          </tr>) : <tr><td colSpan={5}>暂无重点项目。</td></tr>}</tbody>
        </table>
      </div>
    </section>
    <AttentionList projects={urgentProjects} />
  </main>
}
