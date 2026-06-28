import { useEffect, useRef, useState } from 'react'
import api from '../api/client'
import { Icon } from './icons'
import { useT } from '../i18n'
import { renderMsg } from '../lib'

export default function NotificationBell() {
  const { t } = useT()
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  async function load() {
    try {
      const { data } = await api.get('/notifications')
      setItems(data)
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    load()
    const id = setInterval(load, 15000) // poll every 15s
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  async function markRead(id) {
    await api.put(`/notifications/${id}/read`)
    setItems((prev) => prev.filter((n) => n.id !== id))
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-md border border-hairline p-2 text-slate hover:bg-bg hover:text-ink"
        aria-label={t('notif.title')}
      >
        <Icon name="bell" size={18} />
        {items.length > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-medium text-white">
            {items.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-lg border border-hairline bg-surface shadow-lg">
          <div className="border-b border-hairline px-4 py-2 text-sm font-semibold text-ink">
            {t('notif.title')}
          </div>
          {items.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-slate">
              {t('notif.empty')}
            </div>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {items.map((n) => (
                <li
                  key={n.id}
                  className="flex items-start justify-between gap-2 border-b border-hairline px-4 py-3 text-sm last:border-0"
                >
                  <span className="text-ink">{renderMsg(t, n.message, n.params)}</span>
                  <button
                    onClick={() => markRead(n.id)}
                    className="shrink-0 text-xs text-accent hover:underline"
                  >
                    {t('notif.markRead')}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
