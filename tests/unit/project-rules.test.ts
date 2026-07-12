import { describe, expect, it } from 'vitest'
import { canTransitionStage } from '@/lib/domain/project-rules'

describe('canTransitionStage', () => {
  it('permits adjacent lifecycle transitions', () => {
    expect(canTransitionStage('APPLICATION', 'ESTABLISHED')).toBe(true)
    expect(canTransitionStage('ESTABLISHED', 'EXECUTION')).toBe(true)
    expect(canTransitionStage('EXECUTION', 'ACCEPTANCE')).toBe(true)
  })

  it('rejects skipping from application straight to completed', () => {
    expect(canTransitionStage('APPLICATION', 'COMPLETED')).toBe(false)
  })
})
