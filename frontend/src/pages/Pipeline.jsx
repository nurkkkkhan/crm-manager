import { useEffect, useMemo, useState } from 'react'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useT } from '../i18n'
import { STAGES, money } from '../lib'
import { DealCard, DealRow } from '../components/cards'
import { Icon } from '../components/icons'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import TeamPicker from '../components/TeamPicker'

const OPEN = ['discovery', 'qualified', 'proposal', 'negotiation']
const HEALTHS = ['on_track', 'at_risk', 'complete']
const EMPTY = { title: '', client_id: '', rfq: '', amount: '', stage: 'discovery', health: 'on_track', progress: 0, team_ids: [] }

export default function Pipeline() {
  const { t } = useT()
  const { user } = useAuth()
  const [deals, setDeals] = useState([])
  const [clients, setClients] = useState([])
  const [filter, setFilter] = useState('all')
  const [showNew, setShowNew] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(EMPTY)

  function load() {
    api.get('/deals').then((r) => setDeals(r.data))
  }
  useEffect(() => {
    load()
    api.get('/clients').then((r) => setClients(r.data))
  }, [])

  function openEdit(d) {
    setForm({
      title: d.title,
      client_id: d.client_id,
      rfq: d.rfq || '',
      amount: d.amount || '',
      stage: d.stage,
      health: d.health || 'on_track',
      progress: d.progress || 0,
      team_ids: (d.team || []).map((m) => m.id),
    })
    setEditId(d.id)
  }

  function close() { setShowNew(false); setEditId(null); setForm(EMPTY) }

  const open = useMemo(() => deals.filter((d) => OPEN.includes(d.stage)), [deals])
  const openValue = open.reduce((s, d) => s + (d.amount || 0), 0)
  const visible = filter === 'all' ? deals : deals.filter((d) => d.stage === filter)
  const countFor = (key) => (key === 'all' ? deals.length : deals.filter((d) => d.stage === key).length)

  async function save(e) {
    e.preventDefault()
    const payload = {
      title: form.title,
      client_id: Number(form.client_id),
      rfq: form.rfq || null,
      amount: Number(form.amount) || 0,
      stage: form.stage,
      health: form.health,
      progress: Number(form.progress) || 0,
      team_ids: form.team_ids,
    }
    if (editId) {
      await api.put(`/deals/${editId}`, payload)
    } else {
      await api.post('/deals', payload)
    }
    close()
    load()
  }

  const editing = deals.find((d) => d.id === editId)
  const canDelete =
    user && editing && (user.role === 'admin' || editing.created_by === user.id)

  async function remove() {
    if (!window.confirm(t('confirm.deleteDeal', { name: editing.title }))) return
    await api.delete(`/deals/${editId}`)
    close()
    load()
  }

  const tabs = [{ key: 'all' }, ...STAGES]

  return (
    <div>
      <PageHeader
        eyebrow={t('pipeline.open', { n: open.length, v: money(openValue) })}
        title={t('pipeline.title')}
        actions={
          <>
            <button className="rounded-md border border-hairline p-2 text-slate hover:bg-bg hover:text-ink" aria-label={t('common.filter')}>
              <Icon name="filter" size={18} />
            </button>
            <button
              onClick={() => setShowNew(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-2 text-sm font-medium text-white hover:bg-accent/90"
            >
              <Icon name="plus" size={16} /> <span className="hidden sm:inline">{t('dash.newDeal')}</span>
            </button>
          </>
        }
      />

      {/* Stage filter tabs */}
      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              filter === tab.key ? 'bg-ink text-white' : 'border border-hairline bg-surface text-slate hover:text-ink'
            }`}
          >
            {(tab.key === 'all' ? t('common.all') : t(`stage.${tab.key}`))} · {countFor(tab.key)}
          </button>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-xl border border-hairline bg-surface md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-bg text-xs uppercase tracking-wide text-slate">
            <tr>
              <th className="px-4 py-3 font-medium">{t('col.projectClient')}</th>
              <th className="px-4 py-3 font-medium">{t('col.stage')}</th>
              <th className="px-4 py-3 font-medium">{t('col.value')}</th>
              <th className="px-4 py-3 font-medium">{t('col.team')}</th>
              <th className="px-4 py-3 font-medium">{t('col.health')}</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((d) => <DealRow key={d.id} deal={d} onClick={() => openEdit(d)} />)}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {visible.map((d) => <DealCard key={d.id} deal={d} onClick={() => openEdit(d)} />)}
      </div>

      {(showNew || editId) && (
        <Modal title={editId ? t('deal.editTitle') : t('deal.newTitle')} onClose={close}>
          <form onSubmit={save} className="space-y-3">
            <Field label={t('deal.title')}>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required className={inputCls} />
            </Field>
            <Field label={t('deal.client')}>
              <select value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })} required className={inputCls}>
                <option value="">{t('common.selectClient')}</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('deal.rfq')}>
                <input value={form.rfq} onChange={(e) => setForm({ ...form, rfq: e.target.value })} placeholder="RFQ-2043" className={inputCls} />
              </Field>
              <Field label={t('deal.amount')}>
                <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={inputCls} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('col.stage')}>
                <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })} className={inputCls}>
                  {STAGES.map((s) => <option key={s.key} value={s.key}>{t(`stage.${s.key}`)}</option>)}
                </select>
              </Field>
              <Field label={t('col.health')}>
                <select value={form.health} onChange={(e) => setForm({ ...form, health: e.target.value })} className={inputCls}>
                  {HEALTHS.map((h) => <option key={h} value={h}>{t(`health.${h}`)}</option>)}
                </select>
              </Field>
            </div>
            <Field label={t('field.progress')}>
              <input type="number" min="0" max="100" value={form.progress}
                onChange={(e) => setForm({ ...form, progress: e.target.value })} className={inputCls} />
            </Field>
            <Field label={t('field.team')}>
              <TeamPicker value={form.team_ids} onChange={(ids) => setForm({ ...form, team_ids: ids })} />
            </Field>
            <FormActions onCancel={close} submit={editId ? t('common.save') : t('common.create')}
              onDelete={canDelete ? remove : undefined} />
          </form>
        </Modal>
      )}
    </div>
  )
}

export const inputCls =
  'w-full rounded-md border border-hairline bg-surface px-3 py-2 text-sm focus:border-accent focus:outline-none'

export function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1 block text-sm text-slate">{label}</label>
      {children}
    </div>
  )
}

export function FormActions({ onCancel, submit, onDelete }) {
  const { t } = useT()
  return (
    <div className="flex items-center gap-2 pt-2">
      {onDelete && (
        <button type="button" onClick={onDelete}
          className="rounded-md border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
          {t('common.delete')}
        </button>
      )}
      <button type="button" onClick={onCancel}
        className="ml-auto rounded-md border border-hairline px-4 py-2 text-sm text-slate hover:bg-bg hover:text-ink">
        {t('common.cancel')}
      </button>
      <button type="submit" className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90">
        {submit}
      </button>
    </div>
  )
}
