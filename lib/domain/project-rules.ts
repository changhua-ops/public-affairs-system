export type Stage =
  | 'APPLICATION'
  | 'ESTABLISHED'
  | 'EXECUTION'
  | 'ACCEPTANCE'
  | 'COMPLETED'

const nextStages: Record<Stage, Stage[]> = {
  APPLICATION: ['ESTABLISHED'],
  ESTABLISHED: ['EXECUTION'],
  EXECUTION: ['ACCEPTANCE'],
  ACCEPTANCE: ['COMPLETED'],
  COMPLETED: [],
}

export function canTransitionStage(from: Stage, to: Stage) {
  return nextStages[from].includes(to)
}

export function getNextStage(from: Stage) {
  return nextStages[from][0] ?? null
}

export const stageLabels: Record<Stage, string> = {
  APPLICATION: '申报中',
  ESTABLISHED: '已立项',
  EXECUTION: '执行中',
  ACCEPTANCE: '验收中',
  COMPLETED: '已验收',
}
