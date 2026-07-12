import { describe, expect, it } from 'vitest'
import { createProjectSchema } from '@/lib/validators/project'

describe('createProjectSchema', () => {
  it('rejects a negative budget', () => {
    const result = createProjectSchema.safeParse({
      name: '测试项目',
      category: '省级',
      entity: '示例主体',
      owner: '张三',
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      totalBudget: -1,
      fiscalBudget: 0,
    })

    expect(result.success).toBe(false)
  })
})
