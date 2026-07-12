// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PolicyListClient } from '@/components/policies/policy-list-client'

describe('PolicyListClient', () => {
  afterEach(cleanup)
  it('summarizes opportunities by their current decision status', () => {
    render(<PolicyListClient items={[
      { id: 1, title: '研发补助', status: '待研判', publisher: '市科技局', deadline: '2026-12-01', directions: '支持研发投入', eligibleEntities: '企业', owner: '王敏' },
      { id: 2, title: '成果转化', status: '已转项目', publisher: '市工信局', deadline: '2026-12-31', directions: '支持成果转化', eligibleEntities: '企业', owner: '李明' },
      { id: 3, title: '设备升级', status: '跟进中', publisher: '市发改委', deadline: '2027-01-15', directions: '支持设备升级', eligibleEntities: '企业', owner: '赵强' },
    ]} />)

    expect(screen.getByText('待研判机会')).toBeInTheDocument()
    expect(screen.getByText('跟进中的机会')).toBeInTheDocument()
    expect(screen.getAllByText('已转项目').length).toBeGreaterThan(0)
    expect(screen.getAllByText('1')).toHaveLength(3)
  })

  it('follows only pending policies and filters the updated item', () => {
    render(<PolicyListClient items={[
      { id: 1, title: '研发补助', status: '待研判', publisher: '市科技局', deadline: '2026-12-01', directions: '支持研发投入', eligibleEntities: '企业', owner: '王敏' },
      { id: 2, title: '成果转化', status: '已转项目', publisher: '市工信局', deadline: '2026-12-31', directions: '支持成果转化', eligibleEntities: '企业', owner: '李明' },
      { id: 3, title: '设备升级', status: '跟进中', publisher: '市发改委', deadline: '2027-01-15', directions: '支持设备升级', eligibleEntities: '企业', owner: '赵强' },
    ]} />)

    const pendingItem = screen.getByRole('heading', { name: '研发补助' }).closest('article')
    const transferredItem = screen.getByRole('heading', { name: '成果转化' }).closest('article')
    const inProgressItem = screen.getByRole('heading', { name: '设备升级' }).closest('article')

    expect(within(pendingItem!).getByRole('button', { name: '标记跟进' })).toBeInTheDocument()
    expect(within(transferredItem!).queryByRole('button', { name: '标记跟进' })).not.toBeInTheDocument()
    expect(within(inProgressItem!).queryByRole('button', { name: '标记跟进' })).not.toBeInTheDocument()

    fireEvent.click(within(pendingItem!).getByRole('button', { name: '标记跟进' }))

    expect(within(pendingItem!).getByText('跟进中')).toHaveClass('status-badge', 'status-warning')
    expect(screen.getByRole('status')).toHaveTextContent('研发补助')
    expect(screen.getByRole('status')).toHaveTextContent('跟进中')
    expect(screen.getByRole('status')).toHaveTextContent('Demo 状态已更新，刷新后恢复种子数据。')

    fireEvent.change(screen.getByRole('combobox', { name: '跟进状态' }), { target: { value: '跟进中' } })

    expect(screen.getByRole('heading', { name: '研发补助' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '成果转化' })).not.toBeInTheDocument()
  })
})
