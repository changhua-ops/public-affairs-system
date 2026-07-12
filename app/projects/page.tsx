import { ProjectListClient } from '@/components/projects/project-list-client'
import { getProjectRepository } from '@/lib/server-repository'

export default function ProjectsPage() {
  return <main className="container"><ProjectListClient projects={getProjectRepository().listProjects()} /></main>
}
