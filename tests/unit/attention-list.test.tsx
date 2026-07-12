// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AttentionList } from '@/components/dashboard/attention-list'

describe('AttentionList', () => {
  it('links each urgent project and spells out its counts', () => {
    render(<AttentionList projects={[{ id: 7, name: '验收项目', highRiskCount: 1, overdueTaskCount: 2 }]} />)

    expect(screen.getByRole('region', { name: '需关注事项' })).toBeTruthy()
    expect(screen.getByRole('link', { name: '验收项目' })).toHaveAttribute('href', '/projects/7')
    expect(screen.getByText('高风险 1 项 · 逾期任务 2 项')).toBeTruthy()
  })
})
