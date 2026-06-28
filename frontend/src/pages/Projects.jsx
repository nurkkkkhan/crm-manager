import { useEffect, useState } from 'react'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useT } from '../i18n'
import { ProjectCard } from '../components/cards'
import { Icon } from '../components/icons'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import TeamPicker from '../components/TeamPicker'
import { Field, FormActions, inputCls } from './Pipeline'

const PHASES = ['Detailed Design', 'Procurement', 'Construction', 'Commissioning']
const EMPTY = { name: '', client_id: '', phase: 'Detailed Design', status: 'on_track', progress: 0, due_date: '', team_ids: [] }

const STATS = [
  { key: 'on_track', cls: 'text-green' },
  { key: 'at_risk', cls: 'text-accent' },
  { key: 'closing', cls: 'text-ink' },
]

export default function Projects() {
  const { t } = useT()
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [clients, setClients] = useState([])
  const [showNew, setShowNew] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(EMPTY)

  function load() { api.get('/projects').then((r) => setProjects(r.data)) }
  useEffect(() => {
    load()
    api.get('/clients').then((r) => setClients(r.data))
  }, [])

  const countBy = (k) => projects.filter((p) => p.status === k).length

  function openEdit(p) {
    setForm({
      name: p.name,
      client_id: p.client_id,
      phase: p.phase,
      status: p.status,
      progress: p.progress,
      due_date: p.due_date ? p.due_date.slice(0, 10) : '',
      team_ids: (p.team || []).map((m) => m.id),
    })
    setEditId(p.id)
  }

  function close() { setShowNew(false); setEditId(null); setForm(EMPTY) }

  async function save(e) {
    e.preventDefault()
    const payload = {
      name: form.name,
      client_id: Number(form.client_id),
      phase: form.phase,
      status: form.status,
      progress: Number(form.progress) || 0,
      due_date: form.due_date ? new Date(form.due_date).toISOString() : null,
      team_ids: form.team_ids,
    }
    if (editId) {
      await api.put(`/projects/${editId}`, payload)
    } else {
      await api.post('/projects', payload)
    }
    close(); load()
  }

  const editing = projects.find((p) => p.id === editId)
  const canDelete =
    user && editing && (user.role === 'admin' || editing.created_by === user.id)

  async function remove() {
    if (!window.confirm(t('confirm.deleteProject', { name: editing.name }))) return
    await api.delete(`/projects/${editId}`)
    close(); load()
  }

  return (
    <div>
      <PageHeader
        eyebrow={t('projects.inDelivery', { n: projects.length })}
        title={t('projects.title')}
        actions={
          <button onClick={() => setShowNew(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-2 text-sm font-medium text-white hover:bg-accent/90">
            <Icon name="plus" size={16} /> <span className="hidden sm:inline">{t('projects.new')}</span>
          </button>
        }
      />

      <div className="mb-5 grid grid-cols-3 gap-3 md:max-w-xl">
        {STATS.map((s) => (
          <div key={s.key} className="rounded-xl border border-hairline bg-surface p-4">
            <div className={`text-2xl font-semibold ${s.cls}`}>{countBy(s.key)}</div>
            <div className="mt-0.5 text-sm text-slate">{t(`pstatus.${s.key}`)}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
        {projects.map((p) => <ProjectCard key={p.id} project={p} onClick={() => openEdit(p)} />)}
      </div>

      {(showNew || editId) && (
        <Modal title={editId ? t('projects.edit') : t('projects.new')} onClose={close}>
          <form onSubmit={save} className="space-y-3">
            <Field label={t('field.name')}>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className={inputCls} />
            </Field>
            <Field label={t('deal.client')}>
              <select value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })} required className={inputCls}>
                <option value="">{t('common.selectClient')}</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('field.phase')}>
                <select value={form.phase} onChange={(e) => setForm({ ...form, phase: e.target.value })} className={inputCls}>
                  {PHASES.map((p) => <option key={p} value={p}>{t(`phase.${p}`)}</option>)}
                </select>
              </Field>
              <Field label={t('field.status')}>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputCls}>
                  <option value="on_track">{t('pstatus.on_track')}</option>
                  <option value="at_risk">{t('pstatus.at_risk')}</option>
                  <option value="closing">{t('pstatus.closing')}</option>
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('field.progress')}>
                <input type="number" min="0" max="100" value={form.progress}
                  onChange={(e) => setForm({ ...form, progress: e.target.value })} className={inputCls} />
              </Field>
              <Field label={t('field.dueDate')}>
                <input type="date" value={form.due_date}
                  onChange={(e) => setForm({ ...form, due_date: e.target.value })} className={inputCls} />
              </Field>
            </div>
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
