import { KnowledgeListClient } from '@/components/knowledge/knowledge-list-client'
import { getProjectRepository } from '@/lib/server-repository'

export default function KnowledgePage() {
  return <main className="container"><KnowledgeListClient items={getProjectRepository().listKnowledgeItems()} /></main>
}
