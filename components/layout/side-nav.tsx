'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpenText, FolderKanban, LayoutDashboard, Lightbulb, Plus } from 'lucide-react'

const items = [
  { href: '/', label: '驾驶舱', icon: LayoutDashboard },
  { href: '/projects', label: '项目管理', icon: FolderKanban },
  { href: '/knowledge', label: '知识资产', icon: BookOpenText },
  { href: '/policies', label: '政策机会', icon: Lightbulb },
]

export function SideNav() {
  const pathname = usePathname()

  return <aside className="side-nav">
    <div className="side-nav__brand"><strong>公共事务工作台</strong><span>知识资产与流程系统</span></div>
    <nav aria-label="主导航">
      {items.map(({ href, label, icon: Icon }) => {
        const active = href === '/' ? pathname === '/' : pathname.startsWith(href)

        return <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={active ? 'side-nav__link is-active' : 'side-nav__link'}>
          <Icon aria-hidden="true" size={18} />
          <span>{label}</span>
        </Link>
      })}
    </nav>
    <div className="side-nav__quick"><span>快捷入口</span><Link href="/projects" className="side-nav__link"><Plus aria-hidden="true" size={18} /><span>新建项目</span></Link></div>
  </aside>
}
