import { NextResponse } from 'next/server'
import { getProjectRepository } from '@/lib/server-repository'
import { createProjectSchema } from '@/lib/validators/project'

export async function GET() {
  return NextResponse.json(getProjectRepository().listProjects())
}

export async function POST(request: Request) {
  let body: unknown

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: '请求体必须为 JSON' }, { status: 400 })
  }

  const parsed = createProjectSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? '输入字段不合法' }, { status: 400 })
  }

  const project = getProjectRepository().createProject(parsed.data)
  return NextResponse.json(project, { status: 201 })
}
