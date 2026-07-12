import { expect, test } from '@playwright/test'

test('creates a project and records a risk', async ({ page }) => {
  const projectName = `Demo 生命周期项目 ${Date.now()}`
  await page.goto('/projects')
  await expect(page.getByRole('table', { name: '项目台账' })).toBeVisible()
  await expect(page.getByRole('columnheader', { name: '项目名称' })).toBeVisible()
  await page.getByRole('button', { name: '新建项目' }).click()
  await page.getByLabel('项目名称').fill(projectName)
  await page.getByLabel('项目类别').fill('测试项目')
  await page.getByLabel('承担主体').fill('演示主体')
  await page.getByLabel('项目负责人').fill('演示负责人')
  await page.getByLabel('起始日期').fill('2026-01-01')
  await page.getByLabel('结束日期').fill('2026-12-31')
  await page.getByLabel('项目总经费（万元）').fill('100')
  await page.getByLabel('财政经费（万元）').fill('20')
  await page.getByRole('button', { name: '保存项目' }).click()

  await expect(page.getByRole('heading', { name: projectName })).toBeVisible()
  await page.getByRole('button', { name: '新增风险' }).click()
  await page.getByLabel('风险标题').fill('资料待补齐')
  await page.getByLabel('风险描述').fill('验收证明材料尚未归档')
  await page.getByLabel('应对措施').fill('本周收集并上传资料')
  await page.getByRole('button', { name: '保存风险' }).click()

  await expect(page.getByText('资料待补齐')).toBeVisible()
})

test('records a task and a fund receipt', async ({ page }) => {
  const create = await page.request.post('/api/projects', {
    data: { name: `项目详情操作 ${Date.now()}`, category: '测试项目', entity: '演示主体', owner: '演示负责人', startDate: '2026-01-01', endDate: '2026-12-31', totalBudget: 100, fiscalBudget: 20 },
  })
  const project = await create.json()

  await page.goto(`/projects/${project.id}`)
  await expect(page.getByRole('region', { name: '项目概览' })).toBeVisible()
  await expect(page.getByRole('region', { name: '生命周期推进' })).toBeVisible()
  await page.getByRole('button', { name: '新增任务' }).click()
  await page.getByLabel('任务标题').fill('完成项目启动材料')
  await page.getByLabel('任务负责人').fill('演示负责人')
  await page.getByLabel('任务截止日期').fill('2026-08-01')
  await page.getByRole('button', { name: '保存任务' }).click()
  await expect(page.getByText('完成项目启动材料')).toBeVisible()

  await page.getByRole('button', { name: '新增到账' }).click()
  await page.getByLabel('到账时间').fill('2026-07-12')
  await page.getByLabel('付款单位').fill('示范付款单位')
  await page.getByLabel('资金主体').fill('演示主体')
  await page.getByLabel('到账金额（万元）').fill('10')
  await page.getByLabel('登记人').fill('演示负责人')
  await page.getByRole('button', { name: '保存到账' }).click()
  await expect(page.getByText('示范付款单位')).toBeVisible()
})

test('restores the task trigger after closing a routed modal', async ({ page }) => {
  const create = await page.request.post('/api/projects', {
    data: { name: `弹窗焦点项目 ${Date.now()}`, category: '测试项目', entity: '演示主体', owner: '演示负责人', startDate: '2026-01-01', endDate: '2026-12-31', totalBudget: 100, fiscalBudget: 20 },
  })
  const project = await create.json()

  await page.goto(`/projects/${project.id}`)
  await page.getByRole('button', { name: '新增任务' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: '新增任务' })).toBeVisible()
  await expect(page.getByLabel('任务标题')).toBeFocused()
  await page.keyboard.press('Escape')
  await page.waitForURL(`**/projects/${project.id}`)
  await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('add-task-trigger')
})

test('progresses a project to its next lifecycle stage', async ({ page }) => {
  const create = await page.request.post('/api/projects', {
    data: { name: `阶段流转项目 ${Date.now()}`, category: '测试项目', entity: '演示主体', owner: '演示负责人', startDate: '2026-01-01', endDate: '2026-12-31', totalBudget: 100, fiscalBudget: 20 },
  })
  const project = await create.json()

  await page.goto(`/projects/${project.id}`)
  await page.getByRole('button', { name: '推进至已立项' }).click()
  await expect(page.getByText('已立项', { exact: true })).toBeVisible()
})

test('keeps the completed lifecycle region and removes the advance action', async ({ page }) => {
  const create = await page.request.post('/api/projects', {
    data: { name: `完成项目 ${Date.now()}`, category: '测试项目', entity: '演示主体', owner: '演示负责人', startDate: '2026-01-01', endDate: '2026-12-31', totalBudget: 100, fiscalBudget: 20 },
  })
  const project = await create.json()

  for (const stage of ['ESTABLISHED', 'EXECUTION', 'ACCEPTANCE', 'COMPLETED']) {
    const advance = await page.request.post(`/api/projects/${project.id}/stage`, { data: { stage } })
    expect(advance.ok()).toBeTruthy()
  }

  await page.goto(`/projects/${project.id}`)
  await expect(page.getByRole('region', { name: '生命周期推进' })).toContainText('已完成')
  await expect(page.getByRole('button', { name: /^推进至/ })).toHaveCount(0)
})

test('shows the overdue task count in the task heading', async ({ page }) => {
  const create = await page.request.post('/api/projects', {
    data: { name: `逾期任务项目 ${Date.now()}`, category: '测试项目', entity: '演示主体', owner: '演示负责人', startDate: '2026-01-01', endDate: '2026-12-31', totalBudget: 100, fiscalBudget: 20 },
  })
  const project = await create.json()
  const addTask = await page.request.post(`/api/projects/${project.id}/tasks`, {
    data: { title: '历史逾期任务', owner: '演示负责人', dueDate: '2020-01-01', priority: '高' },
  })
  expect(addTask.ok()).toBeTruthy()

  await page.goto(`/projects/${project.id}`)
  await expect(page.getByText('逾期 1 项', { exact: true })).toBeVisible()
})

test('keeps the project ledger usable without page-level horizontal overflow', async ({ page }) => {
  for (const viewport of [{ width: 375, height: 812 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport)
    await page.goto('/projects')
    await expect(page.getByLabel('主导航')).toBeVisible()
    await expect(page.getByRole('table', { name: '项目台账' })).toBeVisible()
    await expect(page.getByRole('button', { name: '新建项目' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBeTruthy()
  }
})
