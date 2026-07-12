// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DashboardCards } from '@/components/dashboard/dashboard-cards'

describe('DashboardCards', () => {
  it('shows all key dashboard metrics with their semantic tones', () => {
    render(<DashboardCards projectCount={3} highRiskCount={1} overdueTaskCount={2} receivedAmount={40} executionRate={0.5} />)

    expect(screen.getByRole('region', { name: '核心指标' })).toBeTruthy()

    const metrics = [
      { label: '项目总数', value: '3', tone: 'info' },
      { label: '高风险', value: '1', tone: 'danger' },
      { label: '逾期任务', value: '2', tone: 'warning' },
      { label: '资金到账', value: '40.0 万元', tone: 'success' },
      { label: '经费执行率', value: '50%', tone: 'info' },
    ]

    metrics.forEach(({ label, value, tone }) => {
      const card = screen.getByText(label).closest('article')

      expect(card).toHaveClass('metric-card', `metric-card--${tone}`)
      expect(card?.querySelector('strong')).toHaveTextContent(value)
    })
  })
})
