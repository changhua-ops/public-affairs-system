import { expect, test } from '@playwright/test'

test('filters the project ledger and opens an execution project', async ({ page }) => {
  await page.goto('/projects')

  const keyword = page.getByLabel('关键词')
  const stage = page.getByLabel('项目阶段')
  const ledger = page.getByRole('table', { name: '项目台账' })
  const projectRows = ledger.locator('tbody tr')

  await keyword.fill('不存在的项目关键词')
  await expect(page.getByRole('status')).toHaveText('没有符合筛选条件的项目。')

  const clearFilters = page.getByRole('button', { name: '清除筛选' })
  expect(await clearFilters.count()).toBeGreaterThan(0)
  await clearFilters.click()

  expect(await projectRows.count()).toBeGreaterThan(0)

  await stage.selectOption('EXECUTION')
  const executionStageCells = projectRows.getByRole('cell', { name: '执行中', exact: true })
  const executionStageCount = await executionStageCells.count()
  expect(executionStageCount).toBeGreaterThan(0)
  expect(await projectRows.count()).toBe(executionStageCount)

  await keyword.fill('不存在的项目关键词')
  await expect(page.getByRole('status')).toHaveText('没有符合筛选条件的项目。')
  expect(await clearFilters.count()).toBeGreaterThan(0)
  await clearFilters.click()
  await expect(keyword).toHaveValue('')
  await expect(stage).toHaveValue('')
  expect(await projectRows.count()).toBeGreaterThan(executionStageCount)

  const executionProjectLinks = ledger.locator('tbody tr').getByRole('link')
  expect(await executionProjectLinks.count()).toBeGreaterThan(0)
  await executionProjectLinks.first().click()
  await expect(page).toHaveURL(/\/projects\/\d+$/)
})
