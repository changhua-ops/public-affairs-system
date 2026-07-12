// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StatusBadge } from '@/components/ui/status-badge'

describe('StatusBadge', () => {
  it('renders text with the semantic danger tone', () => {
    render(<StatusBadge tone="danger">高风险</StatusBadge>)

    expect(screen.getByText('高风险')).toHaveClass('status-badge', 'status-danger')
  })
})
