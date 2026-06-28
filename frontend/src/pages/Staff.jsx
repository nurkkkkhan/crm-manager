import { useEffect, useState } from 'react'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useT } from '../i18n'
import { Avatar, ProgressBar } from '../components/ui'
import { Icon } from '../components/icons'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import { Field, FormActions, inputCls } from './Pipeline'

const EMPTY = { name: '', email: '', password: '', role: 'manager', title: '', utilization: 70, avatar: 'green' }

function StaffCard({ s, t, onClick }) {
  const over = s.utilization >= 90
  const projects = s.project_count === 1
    ? t('staff.project', { n: 1 })
    : t('staff.projects', { n: s.project_count })
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-4 rounded-xl border border-hairline bg-surface p-4 ${
        onClick ? 'cursor-pointer transition-colors hover:border-accent/40 hover:bg-bg/40' : ''
      }`}
    >
      <Avatar name={s.name} color={s.avatar} size={52} />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-semibold text-ink">{s.name}</span>
          {s.role === 'admin' && (
            <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent">
              {t('staff.admin')}
            </span>
          )}
        </div>
        <div className="truncate text-sm text-slate">{s.title || s.email} · {projects}</div>
      </div>
      <div className="w-20 shrink-0 text-right sm:w-40">
        <div className="text-sm font-semibold text-ink">{s.utilization}%</div>
        <ProgressBar value={s.utilization} color={over ? '#F0531C' : '#2F6F4F'} className="mt-1.5" />
      </div>
    </div>
  )
}

export default function Staff() {
  const { user } = useAuth()
  const { t } = useT()
  const isAdmin = user?.role === 'admin'
  const [staff, setStaff] = useState([])
  const [showNew, setShowNew] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')

  function load() { api.get('/staff').then((r) => setStaff(r.data)) }
  useEffect(() => { load() }, [])

  const avgUtil = staff.length
    ? Math.round(staff.reduce((s, m) => s + m.utilization, 0) / staff.length)
    : 0

  function openEdit(s) {
    if (!isAdmin) return
    setForm({ name: s.name, email: s.email, password: '', role: s.role,
      title: s.title || '', utilization: s.utilization, avatar: s.avatar })
    setError('')
    setEditId(s.id)
  }

  function close() { setShowNew(false); setEditId(null); setForm(EMPTY); setError('') }

  async function save(e) {
    e.preventDefault()
    setError('')
    const payload = {
      name: form.name, email: form.email, role: form.role,
      title: form.title, utilization: Number(form.utilization), avatar: form.avatar,
    }
    try {
      if (editId) {
        if (form.password) payload.password = form.password
        await api.put(`/staff/${editId}`, payload)
      } else {
        await api.post('/staff', { ...payload, password: form.password })
      }
      close(); load()
    } catch (err) {
      setError(err?.response?.data?.detail || 'Error')
    }
  }

  async function remove() {
    if (!editId) return
    await api.delete(`/staff/${editId}`)
    close(); load()
  }

  return (
    <div>
      <PageHeader
        eyebrow={t('staff.onStaff', { n: staff.length, u: avgUtil })}
        title={t('staff.title')}
        actions={
          isAdmin ? (
            <button onClick={() => { setForm(EMPTY); setError(''); setShowNew(true) }}
              className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-2 text-sm font-medium text-white hover:bg-accent/90">
              <Icon name="plus" size={16} /> <span className="hidden sm:inline">{t('staff.new')}</span>
            </button>
          ) : (
            <button className="rounded-md border border-hairline p-2 text-slate hover:bg-bg hover:text-ink" aria-label={t('common.filter')}>
              <Icon name="filter" size={18} />
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        {staff.map((s) => (
          <StaffCard key={s.id} s={s} t={t} onClick={isAdmin ? () => openEdit(s) : undefined} />
        ))}
      </div>

      {(showNew || editId) && (
        <Modal title={editId ? t('staff.edit') : t('staff.new')} onClose={close}>
          <form onSubmit={save} className="space-y-3">
            <Field label={t('field.name')}>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className={inputCls} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('field.email')}>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className={inputCls} />
              </Field>
              <Field label={t('field.role')}>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputCls}>
                  <option value="manager">{t('staff.manager')}</option>
                  <option value="admin">{t('staff.admin')}</option>
                </select>
              </Field>
            </div>
            <Field label={t('field.password')}>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                required={!editId} placeholder={editId ? t('staff.passwordHint') : ''} className={inputCls} />
            </Field>
            <Field label={t('field.title')}>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Electrical Lead" className={inputCls} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('field.utilization')}>
                <input type="number" min="0" max="100" value={form.utilization}
                  onChange={(e) => setForm({ ...form, utilization: e.target.value })} className={inputCls} />
              </Field>
              <Field label={t('field.avatar')}>
                <select value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} className={inputCls}>
                  <option value="green">{t('avatar.green')}</option>
                  <option value="navy">{t('avatar.navy')}</option>
                </select>
              </Field>
            </div>
            {error && <p className="text-sm text-accent">{error}</p>}
            <div className="flex items-center justify-between pt-2">
              {editId ? (
                <button type="button" onClick={remove}
                  className="rounded-md px-3 py-2 text-sm font-medium text-accent hover:bg-accent-soft">
                  {t('common.delete')}
                </button>
              ) : <span />}
              <FormActions onCancel={close} submit={editId ? t('common.save') : t('common.create')} />
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
