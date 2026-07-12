// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ProjectCreateDialog } from '@/components/projects/project-create-dialog'

afterEach(() => vi.unstubAllGlobals())

describe('ProjectCreateDialog', () => {
  it('shows recoverable feedback and re-enables saving after a network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network unavailable')))
    render(<ProjectCreateDialog onClose={() => undefined} />)

    fireEvent.submit(screen.getByRole('button', { name: '保存项目' }).closest('form')!)

    expect(await screen.findByRole('alert')).toHaveTextContent('保存失败，请重试。')
    expect(screen.getByRole('button', { name: '保存项目' })).toBeEnabled()
  })
})
