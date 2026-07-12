import { NextResponse } from 'next/server'
import { getProjectRepository } from '@/lib/server-repository'
import { stageSchema } from '@/lib/validators/project'

type Context = { params: Promise<{ id: string }> }

export async function POST(request: Request, context: Context) {
  const projectId = Number((await context.params).id)
  const repository = getProjectRepository()
  if (!Number.isInteger(projectId) || !repository.getProject(projectId)) return NextResponse.json({ error: '项目不存在' }, { status: 404 })
  const isFormRequest = request.headers.get('content-type')?.includes('application/x-www-form-urlencoded') ?? false
  const body = isFormRequest ? Object.fromEntries(await request.formData()) : await request.json().catch(() => null)
  const parsed = stageSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: '输入字段不合法' }, { status: 400 })

  try {
    repository.updateProjectStage(projectId, parsed.data.stage)
  } catch (error) {
    if (error instanceof Error && error.message === 'INVALID_STAGE_TRANSITION') return NextResponse.json({ error: '项目阶段只能按生命周期顺序流转' }, { status: 409 })
    return NextResponse.json({ error: '项目不存在' }, { status: 404 })
  }

  if (isFormRequest) return NextResponse.redirect(new URL(`/projects/${projectId}`, request.url), { status: 303 })
  return NextResponse.json(repository.getProject(projectId))
}
