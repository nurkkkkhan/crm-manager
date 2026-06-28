import { useEffect, useState } from 'react'
import api from '../api/client'
import { useT } from '../i18n'
import { Avatar } from './ui'

// Checkbox list of staff used to assign a team to a deal or project.
// `value` is an array of staff ids; `onChange` receives the next array.
export default function TeamPicker({ value = [], onChange }) {
  const { t } = useT()
  const [staff, setStaff] = useState([])

  useEffect(() => { api.get('/staff').then((r) => setStaff(r.data)) }, [])

  function toggle(id) {
    onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id])
  }

  return (
    <div className="max-h-44 space-y-0.5 overflow-y-auto rounded-md border border-hairline p-1.5">
      {staff.map((s) => (
        <label key={s.id}
          className="flex cursor-pointer items-center gap-2.5 rounded px-1.5 py-1.5 hover:bg-bg">
          <input type="checkbox" checked={value.includes(s.id)}
            onChange={() => toggle(s.id)} className="h-4 w-4 accent-accent" />
          <Avatar name={s.name} color={s.avatar} size={26} shape="circle" />
          <span className="text-sm text-ink">{s.name}</span>
          <span className="ml-auto truncate pl-2 text-xs text-slate">{s.title}</span>
        </label>
      ))}
      {staff.length === 0 && (
        <div className="px-1.5 py-2 text-sm text-slate">{t('common.loading')}</div>
      )}
    </div>
  )
}
