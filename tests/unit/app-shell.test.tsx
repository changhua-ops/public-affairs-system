// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { render, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import RootLayout from '@/app/layout'

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => <a href={href} {...props}>{children}</a>,
}))

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

describe('RootLayout', () => {
  it('provides the OA application shell around page content', () => {
    const appDocument = document.implementation.createHTMLDocument('app-shell')
    render(<RootLayout><p>页面内容</p></RootLayout>, {
      container: appDocument as unknown as HTMLElement,
      baseElement: appDocument.documentElement,
    })
    const app = within(appDocument.documentElement)

    expect(app.getByLabelText('主导航')).toBeTruthy()
    expect(app.getByText('项目协同工作台')).toBeTruthy()
    expect(appDocument.querySelector('.app-shell')).toBeTruthy()
    expect(app.getByText('页面内容')).toBeTruthy()
  })
})
