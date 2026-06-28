import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useT } from '../i18n'
import { Avatar } from '../components/ui'
import { Icon } from '../components/icons'
import PageHeader from '../components/PageHeader'

const LINKS = [
  { to: '/staff', key: 'nav.staff', icon: 'staff' },
  { to: '/reports', key: 'nav.reports', icon: 'reports' },
  { to: '/invoices', key: 'nav.invoices', icon: 'invoices' },
]

export default function More() {
  const { user, logout } = useAuth()
  const { t, lang, setLang } = useT()
  return (
    <div>
      <PageHeader title={t('more.title')} />

      <div className="mb-5 flex items-center gap-3 rounded-xl border border-hairline bg-surface p-4">
        <Avatar name={user?.name || 'User'} color="green" size={48} />
        <div className="min-w-0">
          <div className="font-semibold text-ink">{user?.name}</div>
          <div className="text-sm text-slate">
            {user?.role === 'admin' ? t('role.admin') : t('role.manager')}
          </div>
        </div>
      </div>

      <div className="mb-5 overflow-hidden rounded-xl border border-hairline bg-surface">
        {LINKS.map((l) => (
          <Link key={l.to} to={l.to}
            className="flex items-center gap-3 border-b border-hairline px-4 py-3.5 text-ink last:border-0 hover:bg-bg">
            <span className="text-slate"><Icon name={l.icon} size={20} /></span>
            <span className="flex-1 text-sm font-medium">{t(l.key)}</span>
            <span className="text-slate">›</span>
          </Link>
        ))}
      </div>

      {/* Language */}
      <div className="mb-5 flex items-center justify-between rounded-xl border border-hairline bg-surface px-4 py-3.5">
        <span className="text-sm font-medium text-ink">{t('lang.label')}</span>
        <div className="flex overflow-hidden rounded-md border border-hairline text-xs">
          {['en', 'ru'].map((l) => (
            <button key={l} onClick={() => setLang(l)}
              className={`px-3 py-1.5 font-medium uppercase transition-colors ${
                lang === l ? 'bg-ink text-white' : 'text-slate hover:bg-bg'
              }`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      <button onClick={logout}
        className="w-full rounded-xl border border-hairline bg-surface px-4 py-3 text-sm font-medium text-accent hover:bg-accent-soft">
        {t('shell.logout')}
      </button>
    </div>
  )
}
