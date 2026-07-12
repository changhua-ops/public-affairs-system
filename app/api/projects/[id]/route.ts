import { NextResponse } from 'next/server'
import { getProjectRepository } from '@/lib/server-repository'
import { stageSchema } from '@/lib/validators/project'

type Context = { params: Promise<{ id: string }> }

async function getProjectId(context: Context) {
  const { id } = await context.params
  const projectId = Number(id)
  return Number.isInteger(projectId) && projectId > 0 ? projectId : null
}

export async function GET(_request: Request, context: Context) {
  const projectId = await getProjectId(context)
  if (!projectId) return NextResponse.json({ error: '项目不存在' }, { status: 404 })

  const project = getProjectRepository().getProject(projectId)
  return project ? NextResponse.json(project) : NextResponse.json({ error: '项目不存在' }, { status: 404 })
}

export async function PATCH(request: Request, context: Context) {
  const projectId = await getProjectId(context)
  if (!projectId) return NextResponse.json({ error: '项目不存在' }, { status: 404 })

  const parsed = stageSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: '输入字段不合法' }, { status: 400 })

  try {
    return NextResponse.json(getProjectRepository().updateProjectStage(projectId, parsed.data.stage))
  } catch (error) {
    if (error instanceof Error && error.message === 'INVALID_STAGE_TRANSITION') {
      return NextResponse.json({ error: '项目阶段只能按生命周期顺序流转' }, { status: 409 })
    }
    return NextResponse.json({ error: '项目不存在' }, { status: 404 })
  }
}
