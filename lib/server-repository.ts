import { join } from 'node:path'
import { createProjectRepository } from '@/lib/repositories/project-repository'

type Repository = ReturnType<typeof createProjectRepository>

const globalForRepository = globalThis as unknown as { projectRepository?: Repository }

export function getProjectRepository() {
  if (!globalForRepository.projectRepository) {
    const databasePath = process.env.PUBLIC_AFFAIRS_DB_PATH ?? join(process.cwd(), 'data', 'public-affairs.db')
    const repository = createProjectRepository(databasePath)
    repository.seedDemoData()
    globalForRepository.projectRepository = repository
  }

  return globalForRepository.projectRepository
}

export function setProjectRepositoryForTest(repository: Repository | null) {
  globalForRepository.projectRepository = repository ?? undefined
}
