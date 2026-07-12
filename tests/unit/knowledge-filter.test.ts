import { describe, expect, it } from 'vitest'
import { filterKnowledgeItems } from '@/lib/domain/knowledge'

describe('filterKnowledgeItems', () => {
  it('finds title, tags, or summary matches', () => {
    const items = [
      { title: '省级项目启动会 SOP', tags: '会议,项目', summary: '启动会物料清单' },
      { title: '验收材料清单', tags: '验收', summary: '验收资料归档要求' },
    ]

    expect(filterKnowledgeItems(items, '启动会')).toEqual([items[0]])
  })
})
