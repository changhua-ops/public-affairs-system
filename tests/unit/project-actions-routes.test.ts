import { afterEach, describe, expect, it } from 'vitest'
import { PATCH } from '@/app/api/projects/[id]/route'
import { POST as postRisk } from '@/app/api/projects/[id]/risks/route'
import { POST as postTask } from '@/app/api/projects/[id]/tasks/route'
import { POST as postFundReceipt } from '@/app/api/projects/[id]/fund-receipts/route'
import { createProjectRepository } from '@/lib/repositories/project-repository'
import { setProjectRepositoryForTest } from '@/lib/server-repository'

const repositories: Array<ReturnType<typeof createProjectRepository>> = []

afterEach(() => {
  setProjectRepositoryForTest(null)
  repositories.splice(0).forEach((repository) => repository.close())
})

describe('project action routes', () => {
  it('changes stage and records task, risk and fund receipt', async () => {
    const repository = createProjectRepository(':memory:')
    repositories.push(repository)
    setProjectRepositoryForTest(repository)
    const project = repository.createProject({ name: '路由项目', category: '测试', entity: '演示主体', owner: '演示负责人', partners: '', startDate: '2026-01-01', endDate: '2026-12-31', totalBudget: 100, fiscalBudget: 20, progressNote: '' })
    const context = { params: Promise.resolve({ id: String(project.id) }) }

    expect((await PATCH(new Request('http://localhost', { method: 'PATCH', body: JSON.stringify({ stage: 'ESTABLISHED' }), headers: { 'content-type': 'application/json' } }), context)).status).toBe(200)
    expect((await postTask(new Request('http://localhost', { method: 'POST', body: JSON.stringify({ title: '准备启动会', owner: '演示负责人', dueDate: '2026-07-31', priority: '中' }), headers: { 'content-type': 'application/json' } }), context)).status).toBe(201)
    expect((await postRisk(new Request('http://localhost', { method: 'POST', body: JSON.stringify({ title: '资料待补齐', level: 'HIGH', description: '尚未归档。', mitigation: '本周归档。' }), headers: { 'content-type': 'application/json' } }), context)).status).toBe(201)
    expect((await postFundReceipt(new Request('http://localhost', { method: 'POST', body: JSON.stringify({ receivedAt: '2026-07-12', payer: '示范单位', fundingEntity: '演示主体', amount: 10, evidence: '回单', registrar: '演示负责人' }), headers: { 'content-type': 'application/json' } }), context)).status).toBe(201)

    expect(repository.getProject(project.id)).toMatchObject({ stage: 'ESTABLISHED', openTaskCount: 1, highRiskCount: 1, fundReceiptAmount: 10 })
  })
})
