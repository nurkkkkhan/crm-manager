import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useT } from '../i18n'
import { Icon } from '../components/icons'

export default function Login() {
  const { login } = useAuth()
  const { t, lang, setLang } = useT()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(email, password)
      navigate('/')
    } catch {
      setError(t('login.error'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-lg border border-hairline bg-surface p-8"
      >
        <div className="mb-6 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-white">
            <Icon name="bolt" size={20} />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-tight text-ink">Engineer Group</div>
            <div className="text-[11px] uppercase tracking-wide text-slate">EPC · CRM</div>
          </div>
        </div>
        <h1 className="mb-1 text-3xl font-semibold tracking-tight text-ink">{t('login.welcome')}</h1>
        <p className="mb-6 text-sm text-slate">{t('login.subtitle')}</p>

        {error && (
          <div className="mb-4 rounded-sm bg-accent-soft px-3 py-2 text-sm text-accent">
            {error}
          </div>
        )}

        <label className="mb-1 block text-sm font-medium text-ink">{t('login.email')}</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mb-4 w-full rounded-sm border border-hairline bg-surface px-3 py-2 text-ink focus:border-accent focus:outline-none"
          required
        />

        <label className="mb-1 block text-sm font-medium text-ink">{t('login.password')}</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-6 w-full rounded-sm border border-hairline bg-surface px-3 py-2 text-ink focus:border-accent focus:outline-none"
          required
        />

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-sm bg-accent py-2 font-medium text-white transition-colors hover:bg-accent/90 disabled:opacity-50"
        >
          {busy ? t('login.signingIn') : t('login.signIn')}
        </button>

        <div className="mt-6 flex justify-center gap-1 text-xs">
          {['en', 'ru'].map((l) => (
            <button key={l} type="button" onClick={() => setLang(l)}
              className={`rounded px-2 py-1 font-medium uppercase ${lang === l ? 'bg-ink text-white' : 'text-slate hover:bg-bg'}`}>
              {l}
            </button>
          ))}
        </div>
      </form>
    </div>
  )
}
