import { z } from 'zod'

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '日期格式应为 YYYY-MM-DD')

export const createProjectSchema = z.object({
  name: z.string().trim().min(2, '项目名称至少需要 2 个字符'),
  category: z.string().trim().min(2, '项目类别至少需要 2 个字符'),
  entity: z.string().trim().min(2, '承担主体至少需要 2 个字符'),
  owner: z.string().trim().min(2, '项目负责人至少需要 2 个字符'),
  partners: z.string().trim().default(''),
  startDate: dateString,
  endDate: dateString,
  totalBudget: z.coerce.number().nonnegative('项目总经费不能为负数'),
  fiscalBudget: z.coerce.number().nonnegative('财政经费不能为负数'),
  progressNote: z.string().trim().default(''),
})

export const stageSchema = z.object({
  stage: z.enum(['APPLICATION', 'ESTABLISHED', 'EXECUTION', 'ACCEPTANCE', 'COMPLETED']),
})

export const taskSchema = z.object({
  title: z.string().trim().min(2, '任务标题至少需要 2 个字符'),
  owner: z.string().trim().min(2, '任务负责人至少需要 2 个字符'),
  dueDate: dateString,
  priority: z.enum(['低', '中', '高']).default('中'),
})

export const riskSchema = z.object({
  title: z.string().trim().min(2, '风险标题至少需要 2 个字符'),
  level: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  description: z.string().trim().min(2, '风险描述至少需要 2 个字符'),
  mitigation: z.string().trim().min(2, '应对措施至少需要 2 个字符'),
})

export const fundReceiptSchema = z.object({
  receivedAt: dateString,
  payer: z.string().trim().min(2, '付款单位至少需要 2 个字符'),
  fundingEntity: z.string().trim().min(2, '资金主体至少需要 2 个字符'),
  amount: z.coerce.number().positive('到账金额必须大于 0'),
  evidence: z.string().trim().default(''),
  registrar: z.string().trim().min(2, '登记人至少需要 2 个字符'),
})
