import { describe, expect, it } from 'vitest'
import { dynamic } from '@/app/page'

describe('DashboardPage configuration', () => {
  it('forces dynamic rendering for the current project data', () => {
    expect(dynamic).toBe('force-dynamic')
  })
})
