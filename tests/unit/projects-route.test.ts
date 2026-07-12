import { afterEach, describe, expect, it } from 'vitest'
import { GET, POST } from '@/app/api/projects/route'
import { setProjectRepositoryForTest } from '@/lib/server-repository'
import { createProjectRepository } from '@/lib/repositories/project-repository'

const repositories: Array<ReturnType<typeof createProjectRepository>> = []

afterEach(() => {
  setProjectRepositoryForTest(null)
  repositories.splice(0).forEach((repository) => repository.close())
})

describe('projects route', () => {
  it('creates a validated project and exposes it in the list', async () => {
    const repository = createProjectRepository(':memory:')
    repositories.push(repository)
    setProjectRepositoryForTest(repository)

    const response = await POST(new Request('http://localhost/api/projects', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'API 创建项目',
        category: '演示项目',
        entity: '演示主体',
        owner: '演示负责人',
        startDate: '2026-01-01',
        endDate: '2026-12-31',
        totalBudget: 100,
        fiscalBudget: 20,
      }),
    }))

    expect(response.status).toBe(201)
    expect(await response.json()).toMatchObject({ name: 'API 创建项目', stage: 'APPLICATION' })

    const list = await GET()
    expect(await list.json()).toEqual([expect.objectContaining({ name: 'API 创建项目' })])
  })
})
