import { notFound } from 'next/navigation'
import { ProjectDetailClient } from '@/components/projects/project-detail-client'
import { getProjectRepository } from '@/lib/server-repository'

export default async function ProjectDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ addRisk?: string; addTask?: string; addReceipt?: string }> }) {
  const project = getProjectRepository().getProject(Number((await params).id))
  if (!project) notFound()
  const query = await searchParams
  return <main className="container"><ProjectDetailClient project={project} showRiskForm={query.addRisk === '1'} showTaskForm={query.addTask === '1'} showReceiptForm={query.addReceipt === '1'} /></main>
}
