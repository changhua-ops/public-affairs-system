import { expect, test } from '@playwright/test'

test('creates a project and records a risk', async ({ page }) => {
  const projectName = `Demo 生命周期项目 ${Date.now()}`
  await page.goto('/projects')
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

test('progresses a project to its next lifecycle stage', async ({ page }) => {
  const create = await page.request.post('/api/projects', {
    data: { name: `阶段流转项目 ${Date.now()}`, category: '测试项目', entity: '演示主体', owner: '演示负责人', startDate: '2026-01-01', endDate: '2026-12-31', totalBudget: 100, fiscalBudget: 20 },
  })
  const project = await create.json()

  await page.goto(`/projects/${project.id}`)
  await page.getByRole('button', { name: '推进至已立项' }).click()
  await expect(page.getByText('已立项', { exact: true })).toBeVisible()
})
