import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../api/client'
import { useT } from '../i18n'
import { money } from '../lib'
import { Avatar } from '../components/ui'
import { DealCard, ProjectCard } from '../components/cards'

const color = (id) => (id % 2 === 0 ? 'navy' : 'green')

export default function ClientDetail() {
  const { id } = useParams()
  const { t } = useT()
  const [client, setClient] = useState(null)
  const [deals, setDeals] = useState([])
  const [projects, setProjects] = useState([])

  useEffect(() => {
    const cid = Number(id)
    api.get(`/clients/${id}`).then((r) => setClient(r.data))
    api.get('/deals').then((r) => setDeals(r.data.filter((d) => d.client_id === cid)))
    api.get('/projects').then((r) => setProjects(r.data.filter((p) => p.client_id === cid)))
  }, [id])

  if (!client) return <div className="text-slate">{t('common.loading')}</div>

  return (
    <div>
      <Link to="/clients" className="mb-4 inline-flex items-center gap-1 text-sm text-accent hover:underline">
        ← {t('common.back')}
      </Link>

      <div className="mb-6 rounded-xl border border-hairline bg-surface p-5 md:p-6">
        <div className="flex items-center gap-4">
          <Avatar name={client.name} color={color(client.id)} size={56} />
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-ink">{client.name}</h1>
            <div className="mt-0.5 text-sm text-slate">
              {t(`industry.${client.industry}`)} · {client.city}
              {client.email && <> · {client.email}</>}
            </div>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-hairline pt-5 text-center md:max-w-md md:text-left">
          <Stat label={t('col.pipelineValue')} value={money(client.total_value)} />
          <Stat label={t('col.deals')} value={client.deal_count} />
          <Stat label={t('nav.projects')} value={projects.length} />
        </div>
      </div>

      <Section title={t('detail.deals', { n: deals.length })}>
        {deals.length === 0 ? (
          <Empty>{t('detail.noDeals')}</Empty>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {deals.map((d) => <DealCard key={d.id} deal={d} />)}
          </div>
        )}
      </Section>

      <Section title={t('detail.projects', { n: projects.length })}>
        {projects.length === 0 ? (
          <Empty>{t('detail.noProjects')}</Empty>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {projects.map((p) => <ProjectCard key={p.id} project={p} />)}
          </div>
        )}
      </Section>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div>
      <div className="text-xl font-semibold text-ink">{value}</div>
      <div className="text-xs text-slate">{label}</div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div className="mb-6">
      <h2 className="mb-3 text-lg font-semibold text-ink">{title}</h2>
      {children}
    </div>
  )
}

function Empty({ children }) {
  return (
    <div className="rounded-xl border border-hairline bg-surface px-4 py-8 text-center text-sm text-slate">
      {children}
    </div>
  )
}
