// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { SideNav } from '@/components/layout/side-nav'

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => <a href={href} {...props}>{children}</a>,
}))

vi.mock('next/navigation', () => ({ usePathname: () => '/projects' }))

describe('SideNav', () => {
  it('marks the current project route and exposes all destinations', () => {
    render(<SideNav />)

    expect(screen.getByRole('navigation', { name: '主导航' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '驾驶舱' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: '项目管理' })).toHaveAttribute('href', '/projects')
    expect(screen.getByRole('link', { name: '项目管理' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: '知识资产' })).toHaveAttribute('href', '/knowledge')
    expect(screen.getByRole('link', { name: '政策机会' })).toHaveAttribute('href', '/policies')
    expect(screen.getByRole('link', { name: '新建项目' })).toHaveAttribute('href', '/projects')
  })
})
