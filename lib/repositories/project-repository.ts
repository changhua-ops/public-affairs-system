import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { canTransitionStage, type Stage } from '@/lib/domain/project-rules'

export type ProjectSummary = {
  id: number
  name: string
  category: string
  entity: string
  owner: string
  partners: string
  startDate: string
  endDate: string
  stage: Stage
  totalBudget: number
  fiscalBudget: number
  executedAmount: number
  progressNote: string
  fundReceiptAmount: number
  highRiskCount: number
  openRiskCount: number
  openTaskCount: number
  overdueTaskCount: number
}

export type KnowledgeItem = {
  id: number
  projectId: number | null
  projectName: string | null
  title: string
  type: 'PROJECT_DOCUMENT' | 'SOP' | 'TEMPLATE' | 'EXPERIENCE'
  tags: string
  summary: string
  link: string
}

export type PolicyOpportunity = {
  id: number
  title: string
  publisher: string
  deadline: string
  directions: string
  eligibleEntities: string
  owner: string
  status: string
}

export type ProjectDetail = ProjectSummary & {
  tasks: Array<{ id: number; title: string; owner: string; dueDate: string; status: string; priority: string }>
  risks: Array<{ id: number; title: string; level: string; description: string; mitigation: string; closed: number }>
  fundReceipts: Array<{ id: number; receivedAt: string; payer: string; fundingEntity: string; amount: number; evidence: string; registrar: string }>
  contracts: Array<{ id: number; number: string; title: string; buyer: string; seller: string; amount: number; recognizedAmount: number; type: string; summary: string }>
  assets: Array<{ id: number; title: string; type: string; tags: string; summary: string; link: string }>
}

export type CreateProjectInput = {
  name: string
  category: string
  entity: string
  owner: string
  partners: string
  startDate: string
  endDate: string
  totalBudget: number
  fiscalBudget: number
  executedAmount?: number
  progressNote: string
}
export type TaskInput = { title: string; owner: string; dueDate: string; priority: '低' | '中' | '高' }
export type RiskInput = { title: string; level: 'LOW' | 'MEDIUM' | 'HIGH'; description: string; mitigation: string }
export type FundReceiptInput = { receivedAt: string; payer: string; fundingEntity: string; amount: number; evidence: string; registrar: string }

const schema = `
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    entity TEXT NOT NULL,
    owner TEXT NOT NULL,
    partners TEXT NOT NULL DEFAULT '',
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    stage TEXT NOT NULL,
    total_budget REAL NOT NULL DEFAULT 0,
    fiscal_budget REAL NOT NULL DEFAULT 0,
    executed_amount REAL NOT NULL DEFAULT 0,
    progress_note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    owner TEXT NOT NULL,
    due_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'TODO',
    priority TEXT NOT NULL DEFAULT '中'
  );
  CREATE TABLE IF NOT EXISTS risks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    level TEXT NOT NULL,
    description TEXT NOT NULL,
    mitigation TEXT NOT NULL,
    closed INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS fund_receipts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    received_at TEXT NOT NULL,
    payer TEXT NOT NULL,
    funding_entity TEXT NOT NULL,
    amount REAL NOT NULL,
    evidence TEXT NOT NULL DEFAULT '',
    registrar TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS contracts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
    number TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    buyer TEXT NOT NULL,
    seller TEXT NOT NULL,
    amount REAL NOT NULL,
    recognized_amount REAL NOT NULL,
    type TEXT NOT NULL,
    summary TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS document_assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    tags TEXT NOT NULL,
    summary TEXT NOT NULL,
    link TEXT NOT NULL DEFAULT '#'
  );
  CREATE TABLE IF NOT EXISTS policy_opportunities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    publisher TEXT NOT NULL,
    deadline TEXT NOT NULL,
    directions TEXT NOT NULL,
    eligible_entities TEXT NOT NULL,
    owner TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT '待研判'
  );
`

function mapProject(row: Record<string, unknown>): ProjectSummary {
  return {
    id: Number(row.id),
    name: String(row.name),
    category: String(row.category),
    entity: String(row.entity),
    owner: String(row.owner),
    partners: String(row.partners),
    startDate: String(row.start_date),
    endDate: String(row.end_date),
    stage: row.stage as Stage,
    totalBudget: Number(row.total_budget),
    fiscalBudget: Number(row.fiscal_budget),
    executedAmount: Number(row.executed_amount),
    progressNote: String(row.progress_note),
    fundReceiptAmount: Number(row.fund_receipt_amount),
    highRiskCount: Number(row.high_risk_count),
    openRiskCount: Number(row.open_risk_count),
    openTaskCount: Number(row.open_task_count),
    overdueTaskCount: Number(row.overdue_task_count),
  }
}

export function createProjectRepository(databasePath: string) {
  if (databasePath !== ':memory:') mkdirSync(dirname(databasePath), { recursive: true })

  const db = new DatabaseSync(databasePath)
  db.exec(schema)

  const projectQuery = `
    SELECT projects.*,
      COALESCE((SELECT SUM(amount) FROM fund_receipts WHERE project_id = projects.id), 0) AS fund_receipt_amount,
      (SELECT COUNT(*) FROM risks WHERE project_id = projects.id AND closed = 0 AND level = 'HIGH') AS high_risk_count,
      (SELECT COUNT(*) FROM risks WHERE project_id = projects.id AND closed = 0) AS open_risk_count,
      (SELECT COUNT(*) FROM tasks WHERE project_id = projects.id AND status != 'DONE') AS open_task_count,
      (SELECT COUNT(*) FROM tasks WHERE project_id = projects.id AND status != 'DONE' AND due_date < date('now')) AS overdue_task_count
    FROM projects
  `

  return {
    close() {
      db.close()
    },
    seedDemoData() {
      const existing = db.prepare('SELECT COUNT(*) AS count FROM projects').get() as { count: number }
      if (existing.count > 0) return

      const insertProject = db.prepare(`
        INSERT INTO projects (name, category, entity, owner, partners, start_date, end_date, stage, total_budget, fiscal_budget, executed_amount, progress_note)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      const executionProject = Number(insertProject.run('高分辨电子显微镜关键技术示范', '省级科技项目', '国仪量子', '王晨', '示范单位 A；高校 B', '2025-01-01', '2027-12-31', 'EXECUTION', 5000, 600, 1820, '中期任务按计划推进，设备交付需持续跟踪。').lastInsertRowid)
      const establishedProject = Number(insertProject.run('量子精密测量产业测试验证平台', '工信部项目', '国仪量子', '李然', '研究院 C；企业 D', '2026-03-01', '2028-02-28', 'ESTABLISHED', 1200, 0, 0, '等待任务书确认并完成启动会准备。').lastInsertRowid)
      const acceptanceProject = Number(insertProject.run('深地资源量子感知应用研究', '联合攻关项目', '国仪无锡', '陈琳', '高校 E；研究所 F', '2024-01-01', '2026-10-31', 'ACCEPTANCE', 850, 150, 715, '验收材料收集与审查中。').lastInsertRowid)

      const insertTask = db.prepare('INSERT INTO tasks (project_id, title, owner, due_date, status, priority) VALUES (?, ?, ?, ?, ?, ?)')
      insertTask.run(executionProject, '完成中期设备交付证明归档', '王晨', '2026-07-08', 'IN_PROGRESS', '高')
      insertTask.run(establishedProject, '发送项目启动会邀请函', '李然', '2026-07-20', 'TODO', '中')
      insertTask.run(acceptanceProject, '汇总绩效自评价材料', '陈琳', '2026-07-05', 'TODO', '高')

      const insertRisk = db.prepare('INSERT INTO risks (project_id, title, level, description, mitigation) VALUES (?, ?, ?, ?, ?)')
      insertRisk.run(executionProject, '财政经费执行进度偏慢', 'HIGH', '当前财政经费执行率低于中期目标。', '按设备、材料和测试费用拆分月度执行计划。')
      insertRisk.run(acceptanceProject, '验收附件待补齐', 'MEDIUM', '部分第三方证明材料尚未归档。', '建立材料责任清单并每日跟催。')

      const insertReceipt = db.prepare('INSERT INTO fund_receipts (project_id, received_at, payer, funding_entity, amount, evidence, registrar) VALUES (?, ?, ?, ?, ?, ?, ?)')
      insertReceipt.run(executionProject, '2026-03-12', '示范科技主管部门', '国仪量子', 300, '到账回单（示例）', '王晨')
      insertReceipt.run(acceptanceProject, '2025-06-18', '示范产业园区', '国仪无锡', 150, '到账回单（示例）', '陈琳')

      const insertContract = db.prepare('INSERT INTO contracts (project_id, number, title, buyer, seller, amount, recognized_amount, type, summary) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      insertContract.run(executionProject, 'DEMO-2026-001', '关键部件测试验证技术服务', '示范研究院', '国仪量子', 240, 180, '技术服务', '完成关键部件性能验证与测试报告。')
      insertContract.run(acceptanceProject, 'DEMO-2025-008', '深地资源场景应用联合开发', '示范企业', '国仪无锡', 120, 96, '委托开发', '完成量子感知场景验证和应用报告。')

      const insertAsset = db.prepare('INSERT INTO document_assets (project_id, title, type, tags, summary, link) VALUES (?, ?, ?, ?, ?, ?)')
      insertAsset.run(establishedProject, '省级项目启动会 SOP', 'SOP', '启动会,会议,SOP', '议程、邀请、材料、签到、专家服务和会后跟进清单。', '#')
      insertAsset.run(null, '项目申报材料清单模板', 'TEMPLATE', '申报,模板,材料', '申报书、预算、证明材料与盖章流程的可复用清单。', '#')
      insertAsset.run(acceptanceProject, '验收自评价报告经验条目', 'EXPERIENCE', '验收,自评价,经验', '围绕任务书指标、经费执行、成果效益和证明材料组织报告。', '#')

      const insertPolicy = db.prepare('INSERT INTO policy_opportunities (title, publisher, deadline, directions, eligible_entities, owner, status) VALUES (?, ?, ?, ?, ?, ?, ?)')
      insertPolicy.run('高端仪器装备应用示范项目征集（演示）', '示范工业主管部门', '2026-08-15', '高端仪器、量子精密测量、应用验证', '科技型企业、联合体', '王晨', '待研判')
      insertPolicy.run('企业科技攻关联合行动计划（演示）', '示范科技主管部门', '2026-09-30', '关键核心技术、产业化应用', '本地企业、高校院所', '李然', '跟进中')
    },
    listProjects() {
      return (db.prepare(`${projectQuery} ORDER BY updated_at DESC`).all() as Record<string, unknown>[]).map(mapProject)
    },
    getProject(id: number): ProjectDetail | null {
      const row = db.prepare(`${projectQuery} WHERE projects.id = ?`).get(id) as Record<string, unknown> | undefined
      if (!row) return null

      return {
        ...mapProject(row),
        tasks: (db.prepare('SELECT id, title, owner, due_date AS dueDate, status, priority FROM tasks WHERE project_id = ? ORDER BY due_date').all(id) as Record<string, unknown>[]).map((task) => ({ id: Number(task.id), title: String(task.title), owner: String(task.owner), dueDate: String(task.dueDate), status: String(task.status), priority: String(task.priority) })),
        risks: (db.prepare('SELECT id, title, level, description, mitigation, closed FROM risks WHERE project_id = ? ORDER BY closed, level DESC').all(id) as Record<string, unknown>[]).map((risk) => ({ id: Number(risk.id), title: String(risk.title), level: String(risk.level), description: String(risk.description), mitigation: String(risk.mitigation), closed: Number(risk.closed) })),
        fundReceipts: (db.prepare('SELECT id, received_at AS receivedAt, payer, funding_entity AS fundingEntity, amount, evidence, registrar FROM fund_receipts WHERE project_id = ? ORDER BY received_at DESC').all(id) as Record<string, unknown>[]).map((receipt) => ({ id: Number(receipt.id), receivedAt: String(receipt.receivedAt), payer: String(receipt.payer), fundingEntity: String(receipt.fundingEntity), amount: Number(receipt.amount), evidence: String(receipt.evidence), registrar: String(receipt.registrar) })),
        contracts: (db.prepare('SELECT id, number, title, buyer, seller, amount, recognized_amount AS recognizedAmount, type, summary FROM contracts WHERE project_id = ? ORDER BY id').all(id) as Record<string, unknown>[]).map((contract) => ({ id: Number(contract.id), number: String(contract.number), title: String(contract.title), buyer: String(contract.buyer), seller: String(contract.seller), amount: Number(contract.amount), recognizedAmount: Number(contract.recognizedAmount), type: String(contract.type), summary: String(contract.summary) })),
        assets: (db.prepare('SELECT id, title, type, tags, summary, link FROM document_assets WHERE project_id = ? ORDER BY id').all(id) as Record<string, unknown>[]).map((asset) => ({ id: Number(asset.id), title: String(asset.title), type: String(asset.type), tags: String(asset.tags), summary: String(asset.summary), link: String(asset.link) })),
      }
    },
    createProject(input: CreateProjectInput) {
      const result = db.prepare(`
        INSERT INTO projects (name, category, entity, owner, partners, start_date, end_date, stage, total_budget, fiscal_budget, executed_amount, progress_note)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'APPLICATION', ?, ?, ?, ?)
      `).run(input.name, input.category, input.entity, input.owner, input.partners, input.startDate, input.endDate, input.totalBudget, input.fiscalBudget, input.executedAmount ?? 0, input.progressNote)
      const project = this.getProject(Number(result.lastInsertRowid))
      if (!project) throw new Error('PROJECT_CREATE_FAILED')
      return project
    },
    updateProjectStage(id: number, stage: Stage) {
      const project = this.getProject(id)
      if (!project) throw new Error('PROJECT_NOT_FOUND')
      if (!canTransitionStage(project.stage, stage)) throw new Error('INVALID_STAGE_TRANSITION')
      db.prepare("UPDATE projects SET stage = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(stage, id)
      return this.getProject(id)
    },
    addTask(projectId: number, input: TaskInput) {
      db.prepare('INSERT INTO tasks (project_id, title, owner, due_date, priority) VALUES (?, ?, ?, ?, ?)').run(projectId, input.title, input.owner, input.dueDate, input.priority)
    },
    addRisk(projectId: number, input: RiskInput) {
      db.prepare('INSERT INTO risks (project_id, title, level, description, mitigation) VALUES (?, ?, ?, ?, ?)').run(projectId, input.title, input.level, input.description, input.mitigation)
    },
    addFundReceipt(projectId: number, input: FundReceiptInput) {
      db.prepare('INSERT INTO fund_receipts (project_id, received_at, payer, funding_entity, amount, evidence, registrar) VALUES (?, ?, ?, ?, ?, ?, ?)').run(projectId, input.receivedAt, input.payer, input.fundingEntity, input.amount, input.evidence, input.registrar)
    },
    listKnowledgeItems(): KnowledgeItem[] {
      return db.prepare(`
        SELECT document_assets.id, document_assets.project_id, projects.name AS project_name, document_assets.title, document_assets.type, document_assets.tags, document_assets.summary, document_assets.link
        FROM document_assets LEFT JOIN projects ON projects.id = document_assets.project_id
        ORDER BY document_assets.id
      `).all().map((row) => {
        const item = row as Record<string, unknown>
        return { id: Number(item.id), projectId: item.project_id === null ? null : Number(item.project_id), projectName: item.project_name === null ? null : String(item.project_name), title: String(item.title), type: item.type as KnowledgeItem['type'], tags: String(item.tags), summary: String(item.summary), link: String(item.link) }
      })
    },
    listPolicyOpportunities(): PolicyOpportunity[] {
      return db.prepare('SELECT * FROM policy_opportunities ORDER BY deadline').all().map((row) => {
        const policy = row as Record<string, unknown>
        return { id: Number(policy.id), title: String(policy.title), publisher: String(policy.publisher), deadline: String(policy.deadline), directions: String(policy.directions), eligibleEntities: String(policy.eligible_entities), owner: String(policy.owner), status: String(policy.status) }
      })
    },
  }
}
