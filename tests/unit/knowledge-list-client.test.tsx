// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { KnowledgeListClient } from '@/components/knowledge/knowledge-list-client'

describe('KnowledgeListClient', () => {
  it('shows an asset overview and distinct type counts', () => {
    render(<KnowledgeListClient items={[
      { id: 1, title: '验收清单', type: 'SOP', tags: '验收', summary: '验收流程', projectId: null, projectName: null, link: '#' },
      { id: 2, title: '立项模板', type: 'TEMPLATE', tags: '立项', summary: '立项材料', projectId: 1, projectName: '示例项目', link: '#' },
    ]} />)

    expect(screen.getByText('共 2 项资产')).toBeInTheDocument()
    expect(screen.getByText('SOP 1')).toBeInTheDocument()
    expect(screen.getByText('模板 1')).toBeInTheDocument()
    expect(screen.getByText('项目资料 0')).toBeInTheDocument()
  })
})
