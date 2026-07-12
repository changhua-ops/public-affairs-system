# 公共事务知识资产与流程系统：首期 Demo

这是一个本机可运行的公共事务工作台 Demo，覆盖项目全生命周期、任务、风险、资金到账、技术合同、项目资料、知识资产与政策机会池。

## 快速启动

```bash
cd '/Users/elia/Documents/Hua/2-AI立项申请/知识资产系统建设/public-affairs-system'
pnpm install
cp .env.example .env
pnpm db:reset
pnpm dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看管理驾驶舱。

## Demo 包含能力

- 管理驾驶舱：项目总数、高风险、逾期任务、资金到账、经费执行率和待关注项目；
- 项目管理：新建项目，查看项目详情，按阶段筛选；
- 生命周期：按 `申报中 → 已立项 → 执行中 → 验收中 → 已验收` 顺序推进；
- 过程记录：新增任务、风险和资金到账；
- 项目关联：展示项目技术合同与资料；
- 知识资产：浏览和关键词/类型筛选 SOP、模板、经验条目；
- 政策机会：按跟进状态查看政策机会并标记跟进。

## 本地数据与重置

首次访问会生成 `data/public-affairs.db`，其中仅包含脱敏演示数据。重置后会恢复 3 个示例项目、关联任务/风险/到账/合同/资料和 2 条政策机会：

```bash
pnpm db:reset
```

## 验证命令

先在一个终端运行 `pnpm dev`，再在另一个终端运行：

```bash
pnpm test
pnpm exec playwright test --reporter=line
pnpm lint
pnpm build
```

Playwright 使用本机 Google Chrome；若没有安装 Chrome，可安装 Chromium 后将 `playwright.config.ts` 中的 `channel` 改为对应浏览器。

## 当前边界与下一步

Demo 使用 Node.js 内置 `node:sqlite` 保存数据，以避开当前运行环境中 Prisma schema engine 的 CLI 兼容性问题；仓储接口保持独立，后续可迁移至 PostgreSQL。未纳入本期的能力包括登录和权限、真实文件上传、OA/钉钉/财务接口、政策自动抓取、智能匹配和 AI 问答。

检索、文档解析与 AI 问答的后续技术路线见 [知识资产检索与智能问答技术路线](docs/architecture/knowledge-retrieval-roadmap.md)。该文档仅描述规划和实施准入条件，不表示相关能力已在 Demo 中上线。

系统设计与架构图见上级目录中的 [设计说明](../01-公共事务知识资产与流程系统-设计说明.md)、[Mermaid 架构图](../01-公共事务知识资产与流程系统-架构图.mmd) 和 [实施计划](../02-公共事务知识资产与流程系统-首期Demo实施计划.md)。
