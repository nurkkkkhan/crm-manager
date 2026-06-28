import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useT } from '../i18n'
import { money } from '../lib'
import { Avatar } from '../components/ui'
import { Icon } from '../components/icons'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import { Field, FormActions, inputCls } from './Pipeline'

const INDUSTRIES = ['Energy', 'Construction', 'Renewables', 'Infrastructure', 'Utilities', 'Oil & Gas']
const EMPTY = { name: '', industry: 'Energy', city: '', email: '', phone: '', status: 'active' }
const color = (c) => (c.id % 2 === 0 ? 'navy' : 'green')

export default function Clients() {
  const { user } = useAuth()
  const { t } = useT()
  const navigate = useNavigate()
  const [clients, setClients] = useState([])
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)

  function load() {
    api.get('/clients').then((r) => setClients(r.data))
  }
  useEffect(() => { load() }, [])

  function openNew() { setForm(EMPTY); setEditing({}) }
  function openEdit(c) {
    setForm({ name: c.name, industry: c.industry || 'Energy', city: c.city || '',
      email: c.email || '', phone: c.phone || '', status: c.status })
    setEditing(c)
  }
  async function save(e) {
    e.preventDefault()
    if (editing.id) await api.put(`/clients/${editing.id}`, form)
    else await api.post('/clients', form)
    setEditing(null); load()
  }
  async function remove(c) {
    if (!confirm(t('confirm.deleteAccount', { name: c.name }))) return
    await api.delete(`/clients/${c.id}`); load()
  }

  const q = search.toLowerCase()
  const filtered = clients.filter((c) =>
    [c.name, c.industry, c.city].some((v) => v?.toLowerCase().includes(q)))
  const active = clients.filter((c) => c.status === 'active').length

  return (
    <div>
      <PageHeader
        eyebrow={t('clients.activeAccounts', { n: active })}
        title={t('clients.title')}
        actions={
          <button onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-2 text-sm font-medium text-white hover:bg-accent/90">
            <Icon name="plus" size={16} /> <span className="hidden sm:inline">{t('clients.new')}</span>
          </button>
        }
      />

      <label className="mb-5 flex w-full max-w-md items-center gap-2 rounded-md border border-hairline bg-surface px-3 py-2.5 text-slate focus-within:border-accent">
        <Icon name="search" size={16} />
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder={t('clients.search')}
          className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-slate" />
      </label>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border border-hairline bg-surface md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-bg text-xs uppercase tracking-wide text-slate">
            <tr>
              <th className="px-4 py-3 font-medium">{t('col.account')}</th>
              <th className="px-4 py-3 font-medium">{t('col.industry')}</th>
              <th className="px-4 py-3 font-medium">{t('col.city')}</th>
              <th className="px-4 py-3 font-medium">{t('col.pipelineValue')}</th>
              <th className="px-4 py-3 font-medium">{t('col.deals')}</th>
              <th className="px-4 py-3 text-right font-medium">{t('col.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-t border-hairline hover:bg-bg/60">
                <td className="px-4 py-3">
                  <button onClick={() => navigate(`/clients/${c.id}`)} className="flex items-center gap-3 text-left">
                    <Avatar name={c.name} color={color(c)} size={34} />
                    <span className="font-medium text-ink">{c.name}</span>
                  </button>
                </td>
                <td className="px-4 py-3 text-slate">{t(`industry.${c.industry}`)}</td>
                <td className="px-4 py-3 text-slate">{c.city}</td>
                <td className="px-4 py-3 font-medium text-ink">{money(c.total_value)}</td>
                <td className="px-4 py-3 text-slate">{c.deal_count}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => openEdit(c)} className="mr-3 text-slate hover:text-ink">{t('common.edit')}</button>
                  {user?.role === 'admin' && (
                    <button onClick={() => remove(c)} className="text-slate hover:text-accent">{t('common.delete')}</button>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate">{t('clients.none')}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {filtered.map((c) => (
          <button key={c.id} onClick={() => navigate(`/clients/${c.id}`)}
            className="flex w-full items-center gap-3 rounded-xl border border-hairline bg-surface p-3.5 text-left">
            <Avatar name={c.name} color={color(c)} size={48} />
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold text-ink">{c.name}</div>
              <div className="truncate text-sm text-slate">{t(`industry.${c.industry}`)} · {c.city}</div>
            </div>
            <div className="shrink-0 text-right">
              <div className="font-semibold text-ink">{money(c.total_value)}</div>
              <div className="text-xs text-slate">
                {c.deal_count === 1 ? t('clients.deal', { n: 1 }) : t('clients.deals', { n: c.deal_count })}
              </div>
            </div>
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="rounded-xl border border-hairline bg-surface px-4 py-8 text-center text-slate">
            {t('clients.none')}
          </div>
        )}
      </div>

      {editing && (
        <Modal title={editing.id ? t('clients.edit') : t('clients.new')} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-3">
            <Field label={t('field.name')}>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className={inputCls} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('col.industry')}>
                <select value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className={inputCls}>
                  {INDUSTRIES.map((i) => <option key={i} value={i}>{t(`industry.${i}`)}</option>)}
                </select>
              </Field>
              <Field label={t('col.city')}>
                <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputCls} />
              </Field>
            </div>
            <Field label={t('field.email')}>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
            </Field>
            <Field label={t('field.phone')}>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
            </Field>
            <Field label={t('field.status')}>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputCls}>
                <option value="active">{t('status.active')}</option>
                <option value="inactive">{t('status.inactive')}</option>
              </select>
            </Field>
            <FormActions onCancel={() => setEditing(null)} submit={t('common.save')} />
          </form>
        </Modal>
      )}
    </div>
  )
}
