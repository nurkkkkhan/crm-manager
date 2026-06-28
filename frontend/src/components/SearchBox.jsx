import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import { useT } from '../i18n'
import { Icon } from './icons'

// Global search across clients, deals (RFQ) and projects.
export default function SearchBox() {
  const { t } = useT()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [res, setRes] = useState(null)
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (q.trim().length < 2) { setRes(null); setOpen(false); return }
    const id = setTimeout(() => {
      api.get('/search', { params: { q } })
        .then((r) => { setRes(r.data); setOpen(true) })
        .catch(() => {})
    }, 250) // debounce
    return () => clearTimeout(id)
  }, [q])

  useEffect(() => {
    function onClick(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  function go(path) { setOpen(false); setQ(''); setRes(null); navigate(path) }

  const empty = res && !res.clients.length && !res.deals.length && !res.projects.length

  return (
    <div className="relative w-full max-w-md" ref={ref}>
      <label className="flex items-center gap-2 rounded-md border border-hairline bg-bg px-3 py-2 text-slate focus-within:border-accent">
        <Icon name="search" size={16} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => res && setOpen(true)}
          placeholder={t('shell.search')}
          className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-slate"
        />
      </label>

      {open && res && (
        <div className="absolute left-0 right-0 z-50 mt-2 max-h-96 overflow-y-auto rounded-lg border border-hairline bg-surface py-1.5 shadow-lg">
          {empty && <div className="px-4 py-3 text-sm text-slate">{t('search.none')}</div>}

          <Group title={t('nav.clients')} show={res.clients.length > 0}>
            {res.clients.map((c) => (
              <Result key={`c${c.id}`} onClick={() => go(`/clients/${c.id}`)}
                title={c.name} subtitle={c.city} />
            ))}
          </Group>

          <Group title={t('nav.pipeline')} show={res.deals.length > 0}>
            {res.deals.map((d) => (
              <Result key={`d${d.id}`} onClick={() => go('/pipeline')}
                title={d.title} subtitle={[d.client_name, d.rfq].filter(Boolean).join(' · ')} />
            ))}
          </Group>

          <Group title={t('nav.projects')} show={res.projects.length > 0}>
            {res.projects.map((p) => (
              <Result key={`p${p.id}`} onClick={() => go('/projects')}
                title={p.name} subtitle={p.client_name} />
            ))}
          </Group>
        </div>
      )}
    </div>
  )
}

function Group({ title, show, children }) {
  if (!show) return null
  return (
    <div className="py-1">
      <div className="px-4 pb-1 text-[11px] font-medium uppercase tracking-wide text-slate/70">{title}</div>
      {children}
    </div>
  )
}

function Result({ title, subtitle, onClick }) {
  return (
    <button onClick={onClick}
      className="block w-full px-4 py-2 text-left hover:bg-bg">
      <div className="truncate text-sm font-medium text-ink">{title}</div>
      {subtitle && <div className="truncate text-xs text-slate">{subtitle}</div>}
    </button>
  )
}
