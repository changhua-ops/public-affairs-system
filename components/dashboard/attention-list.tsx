import Link from 'next/link'

type AttentionProject = {
  id: number
  name: string
  highRiskCount: number
  overdueTaskCount: number
}

export function AttentionList({ projects }: { projects: AttentionProject[] }) {
  return <section className="section" aria-label="需关注事项">
    <h2>需关注事项</h2>
    {projects.length ? projects.map((project) => <div className="row" key={project.id}>
      <div>
        <Link href={`/projects/${project.id}`} style={{ color: 'inherit', fontWeight: 700 }}>{project.name}</Link>
        <p className="meta">高风险 {project.highRiskCount} 项 · 逾期任务 {project.overdueTaskCount} 项</p>
      </div>
    </div>) : <p className="meta">当前没有高风险或逾期任务。</p>}
  </section>
}
