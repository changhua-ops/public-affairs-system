import { afterEach, describe, expect, it } from 'vitest'
import { createProjectRepository } from '@/lib/repositories/project-repository'

const repositories: Array<ReturnType<typeof createProjectRepository>> = []

afterEach(() => {
  repositories.splice(0).forEach((repository) => repository.close())
})

describe('project repository', () => {
  it('seeds linked project management demo data', () => {
    const repository = createProjectRepository(':memory:')
    repositories.push(repository)

    repository.seedDemoData()

    const projects = repository.listProjects()
    const executionProject = projects.find((project) => project.stage === 'EXECUTION')

    expect(projects).toHaveLength(3)
    expect(executionProject).toMatchObject({
      name: '高分辨电子显微镜关键技术示范',
      fundReceiptAmount: 300,
      highRiskCount: 1,
    })
    expect(repository.listKnowledgeItems()).toContainEqual(
      expect.objectContaining({ title: '省级项目启动会 SOP', type: 'SOP' }),
    )
    expect(repository.listPolicyOpportunities()).toHaveLength(2)
  })

  it('creates a project and aggregates task, risk and fund records', () => {
    const repository = createProjectRepository(':memory:')
    repositories.push(repository)

    const project = repository.createProject({
      name: '可操作演示项目',
      category: '测试项目',
      entity: '演示主体',
      owner: '演示负责人',
      partners: '',
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      totalBudget: 100,
      fiscalBudget: 20,
      progressNote: '用于验证完整操作路径。',
    })

    repository.updateProjectStage(project.id, 'ESTABLISHED')
    repository.addTask(project.id, { title: '准备启动会', owner: '演示负责人', dueDate: '2026-07-30', priority: '中' })
    repository.addRisk(project.id, { title: '材料待补齐', level: 'HIGH', description: '项目材料尚未归档。', mitigation: '本周完成归档。' })
    repository.addFundReceipt(project.id, { receivedAt: '2026-07-12', payer: '示范单位', fundingEntity: '演示主体', amount: 10, evidence: '回单', registrar: '演示负责人' })

    expect(repository.getProject(project.id)).toMatchObject({
      id: project.id,
      stage: 'ESTABLISHED',
      fundReceiptAmount: 10,
      highRiskCount: 1,
      openTaskCount: 1,
    })
  })
})
