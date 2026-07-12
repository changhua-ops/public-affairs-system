// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DashboardCards } from '@/components/dashboard/dashboard-cards'

describe('DashboardCards', () => {
  it('shows key dashboard metrics', () => {
    render(<DashboardCards projectCount={3} highRiskCount={1} overdueTaskCount={2} receivedAmount={40} executionRate={0.5} />)

    expect(screen.getByText('项目总数')).toBeTruthy()
    expect(screen.getByText('3')).toBeTruthy()
    expect(screen.getByText('高风险')).toBeTruthy()
    expect(screen.getByText('40.0 万元')).toBeTruthy()
    expect(screen.getByRole('region', { name: '核心指标' })).toBeTruthy()
    expect(screen.getByText('高风险').closest('article')).toHaveClass('metric-card', 'metric-card--danger')
  })
})
