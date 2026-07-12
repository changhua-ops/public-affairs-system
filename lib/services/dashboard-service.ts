import type { Stage } from '@/lib/domain/project-rules'

type DashboardProject = {
  id: string
  stage: Stage
  totalBudget: number
  executedAmount: number
  fundReceipts: Array<{ amount: number }>
  risks: Array<{ closed: boolean; level: string }>
  tasks: Array<{ status: string; dueDate: Date }>
}

export function summarizeDashboard(projects: DashboardProject[], now = new Date()) {
  const totalBudget = projects.reduce((sum, project) => sum + project.totalBudget, 0)
  const executedAmount = projects.reduce((sum, project) => sum + project.executedAmount, 0)
  const receivedAmount = projects.flatMap((project) => project.fundReceipts).reduce((sum, receipt) => sum + receipt.amount, 0)
  const highRiskCount = projects.flatMap((project) => project.risks).filter((risk) => !risk.closed && risk.level === 'HIGH').length
  const overdueTaskCount = projects
    .flatMap((project) => project.tasks)
    .filter((task) => task.status !== 'DONE' && task.dueDate < now).length

  return {
    projectCount: projects.length,
    stageCounts: projects.reduce<Record<Stage, number>>(
      (counts, project) => ({ ...counts, [project.stage]: counts[project.stage] + 1 }),
      { APPLICATION: 0, ESTABLISHED: 0, EXECUTION: 0, ACCEPTANCE: 0, COMPLETED: 0 },
    ),
    totalBudget,
    executedAmount,
    receivedAmount,
    executionRate: totalBudget === 0 ? 0 : executedAmount / totalBudget,
    highRiskCount,
    overdueTaskCount,
  }
}
