import type { Metadata } from 'next'
import { SideNav } from '@/components/layout/side-nav'
import './globals.css'

export const metadata: Metadata = { title: '公共事务知识资产与流程系统', description: '公共事务项目管理首期 Demo' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body><div className="app-shell"><SideNav /><div className="app-shell__content"><header className="workspace-bar"><span>公共事务知识资产与流程系统</span><span className="workspace-bar__user">项目协同工作台</span></header>{children}</div></div></body></html>
}
