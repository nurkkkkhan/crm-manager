import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useT } from '../i18n'
import { Avatar } from './ui'
import { Icon } from './icons'
import NotificationBell from './NotificationBell'
import SearchBox from './SearchBox'

const WORKSPACE = [
  { to: '/', key: 'nav.dashboard', icon: 'dashboard', end: true },
  { to: '/pipeline', key: 'nav.pipeline', icon: 'pipeline', count: 'pipeline' },
  { to: '/clients', key: 'nav.clients', icon: 'clients' },
  { to: '/projects', key: 'nav.projects', icon: 'projects', count: 'projects' },
  { to: '/staff', key: 'nav.staff', icon: 'staff' },
]
const INSIGHTS = [
  { to: '/reports', key: 'nav.reports', icon: 'reports' },
  { to: '/invoices', key: 'nav.invoices', icon: 'invoices', count: 'invoices' },
]
const TABS = [
  { to: '/', key: 'nav.dashboard', icon: 'dashboard', end: true },
  { to: '/pipeline', key: 'nav.pipeline', icon: 'pipeline' },
  { to: '/clients', key: 'nav.clients', icon: 'clients' },
  { to: '/projects', key: 'nav.projects', icon: 'projects' },
  { to: '/more', key: 'nav.more', icon: 'more' },
]

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-white">
        <Icon name="bolt" size={20} />
      </span>
      <div className="leading-tight">
        <div className="text-sm font-semibold tracking-tight text-ink">Engineer Group</div>
        <div className="text-[11px] uppercase tracking-wide text-slate">EPC · CRM</div>
      </div>
    </div>
  )
}

function SideLink({ item, counts, t }) {
  const count = item.count ? counts[item.count] : null
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
          isActive ? 'bg-accent-soft font-medium text-accent' : 'text-slate hover:bg-bg hover:text-ink'
        }`
      }
    >
      <Icon name={item.icon} size={18} />
      <span className="flex-1">{t(item.key)}</span>
      {count != null && <span className="rounded-full bg-bg px-1.5 text-xs text-slate">{count}</span>}
      {item.dot && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
    </NavLink>
  )
}

function LangSwitch() {
  const { lang, setLang } = useT()
  return (
    <div className="flex w-full overflow-hidden rounded-md border border-hairline text-xs">
      {['en', 'ru'].map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className={`flex-1 px-2 py-1 font-medium uppercase transition-colors ${
            lang === l ? 'bg-ink text-white' : 'text-slate hover:bg-bg'
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  )
}

export default function Layout() {
  const { user, logout } = useAuth()
  const { t } = useT()
  const [counts, setCounts] = useState({})

  useEffect(() => {
    api.get('/dashboard/counts').then((r) => setCounts(r.data)).catch(() => {})
  }, [])

  const roleLabel = user?.role === 'admin' ? t('role.admin') : t('role.manager')

  return (
    <div className="flex h-screen overflow-hidden bg-bg">
      {/* Desktop sidebar — fixed full height, does not scroll with content */}
      <aside className="hidden h-screen w-60 shrink-0 flex-col border-r border-hairline bg-sidebar lg:flex">
        <div className="px-5 py-5">
          <Brand />
        </div>
        <nav className="flex-1 space-y-6 px-3">
          <div>
            <div className="px-3 pb-2 text-[11px] font-medium uppercase tracking-wide text-slate/70">
              {t('nav.workspace')}
            </div>
            <div className="space-y-0.5">
              {WORKSPACE.map((i) => <SideLink key={i.to} item={i} counts={counts} t={t} />)}
            </div>
          </div>
          <div>
            <div className="px-3 pb-2 text-[11px] font-medium uppercase tracking-wide text-slate/70">
              {t('nav.insights')}
            </div>
            <div className="space-y-0.5">
              {INSIGHTS.map((i) => <SideLink key={i.to} item={i} counts={counts} t={t} />)}
            </div>
          </div>
        </nav>
        <div className="space-y-3 border-t border-hairline px-4 py-3">
          <div className="flex items-center gap-3">
            <Avatar name={user?.name || 'User'} color="green" size={36} />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate text-sm font-medium text-ink">{user?.name}</div>
              <div className="text-xs text-slate">{roleLabel}</div>
            </div>
            <button onClick={logout} className="text-slate hover:text-accent" aria-label={t('shell.logout')} title={t('shell.logout')}>
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M8 5V4a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 4v12a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 8 16v-1" strokeLinecap="round" />
                <path d="M3 10h9M9.5 7l3 3-3 3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <LangSwitch />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Desktop topbar */}
        <header className="hidden items-center gap-4 border-b border-hairline bg-surface px-6 py-3 lg:flex">
          <SearchBox />
          <div className="ml-auto flex items-center gap-3">
            <NotificationBell />
            <div className="flex items-center gap-2 rounded-md border border-hairline py-1 pl-1 pr-3">
              <Avatar name={user?.name || 'User'} color="green" size={28} />
              <span className="text-sm text-ink">{user?.name?.split(' ')[0]}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 pb-24 md:p-8 lg:pb-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-hairline bg-surface lg:hidden">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] ${
                isActive ? 'text-accent' : 'text-slate'
              }`
            }
          >
            <Icon name={tab.icon} size={20} />
            {t(tab.key)}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
