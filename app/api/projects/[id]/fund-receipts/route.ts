import { NextResponse } from 'next/server'
import { getProjectRepository } from '@/lib/server-repository'
import { fundReceiptSchema } from '@/lib/validators/project'

type Context = { params: Promise<{ id: string }> }

export async function POST(request: Request, context: Context) {
  const projectId = Number((await context.params).id)
  const repository = getProjectRepository()
  if (!Number.isInteger(projectId) || !repository.getProject(projectId)) return NextResponse.json({ error: '项目不存在' }, { status: 404 })
  const isFormRequest = request.headers.get('content-type')?.includes('application/x-www-form-urlencoded') ?? false
  const body = isFormRequest ? Object.fromEntries(await request.formData()) : await request.json().catch(() => null)
  const parsed = fundReceiptSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? '输入字段不合法' }, { status: 400 })
  repository.addFundReceipt(projectId, parsed.data)
  if (isFormRequest) return NextResponse.redirect(new URL(`/projects/${projectId}`, request.url), { status: 303 })
  return NextResponse.json(repository.getProject(projectId), { status: 201 })
}
