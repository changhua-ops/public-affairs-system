import { rmSync } from 'node:fs'
import { join } from 'node:path'
import { createProjectRepository } from '../lib/repositories/project-repository'

const databasePath = join(process.cwd(), 'data', 'public-affairs.db')
rmSync(databasePath, { force: true })

const repository = createProjectRepository(databasePath)
repository.seedDemoData()
repository.close()

console.log(`已重置演示数据库：${databasePath}`)
