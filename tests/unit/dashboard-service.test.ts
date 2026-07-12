import { describe, expect, it } from 'vitest'
import { summarizeDashboard } from '@/lib/services/dashboard-service'

describe('summarizeDashboard', () => {
  it('counts active risks, overdue tasks and fund receipts', () => {
    const result = summarizeDashboard(
      [
        {
          id: 'p1',
          stage: 'EXECUTION',
          totalBudget: 100,
          executedAmount: 50,
          fundReceipts: [{ amount: 20 }],
          risks: [{ closed: false, level: 'HIGH' }],
          tasks: [{ status: 'TODO', dueDate: new Date('2025-01-01') }],
        },
      ],
      new Date('2026-01-01'),
    )

    expect(result).toMatchObject({
      projectCount: 1,
      highRiskCount: 1,
      overdueTaskCount: 1,
      receivedAmount: 20,
      executionRate: 0.5,
    })
  })
})
