import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useT } from '../i18n'
import { money, relativeDays, renderMsg, timeAgo } from '../lib'
import { Avatar, Kpi } from '../components/ui'
import { DealCard, DealRow } from '../components/cards'
import { Icon } from '../components/icons'
import NotificationBell from '../components/NotificationBell'
import PageHeader from '../components/PageHeader'

const ACTIVITY_ICON = {
  move: 'pipeline', rfq: 'invoices', proposal: 'reports', won: 'projects', site: 'clients', note: 'bell',
}

function rel(t, r) {
  return r.kind === 'days' ? t('time.inDays', { n: r.n }) : t(`time.${r.kind}`)
}

function ActivityRail({ activities, upcoming }) {
  const { t } = useT()
  return (
    <aside className="space-y-6">
      <div className="rounded-xl border border-hairline bg-surface p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-ink">{t('dash.activity')}</h2>
          <span className="flex items-center gap-1.5 text-xs text-green">
            <span className="h-1.5 w-1.5 rounded-full bg-green" /> {t('dash.live')}
          </span>
        </div>
        <ul className="max-h-80 space-y-4 overflow-y-auto pr-1">
          {activities.map((a) => (
            <li key={a.id} className="flex gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bg text-slate">
                <Icon name={ACTIVITY_ICON[a.kind] || 'bell'} size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-snug text-ink">{renderMsg(t, a.message, a.params)}</p>
                <p className="mt-0.5 text-xs text-slate">{t('time.ago', { v: timeAgo(a.created_at) })}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-hairline bg-surface p-5">
        <h2 className="mb-4 font-semibold text-ink">{t('dash.upcoming')}</h2>
        <ul className="space-y-3">
          {upcoming.map((u) => (
            <li key={u.id} className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <Icon name="calendar" size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{u.title}</p>
                <p className="text-xs text-slate">{u.subtitle} · {rel(t, relativeDays(u.due_date))}</p>
              </div>
            </li>
          ))}
          {upcoming.length === 0 && <li className="text-sm text-slate">{t('dash.nothingScheduled')}</li>}
        </ul>
      </div>
    </aside>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const { t, lang } = useT()
  const [data, setData] = useState(null)
  const [activities, setActivities] = useState([])

  useEffect(() => {
    function load() {
      api.get('/dashboard').then((r) => setData(r.data))
      api.get('/activities').then((r) => setActivities(r.data))
    }
    load()
    const id = setInterval(load, 15000) // keep the live feed and KPIs fresh
    return () => clearInterval(id)
  }, [])

  if (!data) return <div className="text-slate">{t('common.loading')}</div>

  const locale = lang === 'ru' ? 'ru-RU' : 'en-US'
  const now = new Date()
  const full = now.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const short = now.toLocaleDateString(locale, { weekday: 'short', day: '2-digit', month: 'short' }).toUpperCase()
  const k = data.kpis
  const d = data.deltas

  // Build the trend line under each KPI from real period-over-period data.
  // A null delta means there's no prior period to compare against — hide it.
  const pctDelta = (v) =>
    v == null ? null : { delta: t('delta.lastQuarter', { v: `${Math.abs(v)}%` }), dir: v < 0 ? 'down' : 'up' }
  const ptsDelta = (v) =>
    v == null ? null : { delta: t('delta.ptsLastQuarter', { v: Math.abs(v) }), dir: v < 0 ? 'down' : 'up' }
  const countDelta = (v) =>
    !v ? null : { delta: t('delta.newThisMonth', { v }), dir: 'up' }

  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-6">
      <div>
        <PageHeader
          eyebrow={<><span className="lg:hidden">{short}</span><span className="hidden lg:inline">{full}</span></>}
          title={t('dash.title')}
          actions={
            <>
              <div className="flex items-center gap-2 lg:hidden">
                <NotificationBell />
                <Avatar name={user?.name || 'User'} color="green" size={36} />
              </div>
              <button className="hidden items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90 lg:inline-flex">
                <Icon name="plus" size={16} /> {t('dash.newDeal')}
              </button>
            </>
          }
        />

        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          <Kpi label={t('kpi.pipelineValue')} value={money(k.pipeline_value)} {...pctDelta(d.pipeline_value)} />
          <Kpi label={t('kpi.activeProjects')} value={k.active_projects} {...countDelta(d.active_projects)} />
          <Kpi label={t('kpi.winRate')} value={`${k.win_rate}%`} {...ptsDelta(d.win_rate)} />
          <Kpi label={t('kpi.avgDealSize')} value={money(k.avg_deal_size)} {...pctDelta(d.avg_deal_size)} />
        </div>

        <div className="mt-6">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <h2 className="text-lg font-semibold text-ink">{t('dash.activePipeline')}</h2>
              <p className="hidden text-sm text-slate md:block">
                {t('dash.dealsAcrossStages', { n: data.open_count })}
              </p>
            </div>
            <Link to="/pipeline" className="text-sm font-medium text-accent hover:underline">
              {t('common.seeAll')}
            </Link>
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
                {data.active_pipeline.map((d) => <DealRow key={d.id} deal={d} />)}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {data.active_pipeline.map((d) => <DealCard key={d.id} deal={d} />)}
          </div>
        </div>
      </div>

      <div className="mt-6 hidden md:block xl:mt-0">
        <ActivityRail activities={activities} upcoming={data.upcoming} />
      </div>
    </div>
  )
}
