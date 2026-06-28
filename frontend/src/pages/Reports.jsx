import { useEffect, useState } from 'react'
import api from '../api/client'
import { useT } from '../i18n'
import { STAGES, money } from '../lib'
import PageHeader from '../components/PageHeader'

export default function Reports() {
  const { t } = useT()
  const [deals, setDeals] = useState([])
  useEffect(() => { api.get('/deals').then((r) => setDeals(r.data)) }, [])

  const byStage = STAGES.map((s) => {
    const rows = deals.filter((d) => d.stage === s.key)
    return { ...s, count: rows.length, value: rows.reduce((a, d) => a + (d.amount || 0), 0) }
  })
  const maxCount = Math.max(1, ...byStage.map((s) => s.count))
  const won = deals.filter((d) => d.stage === 'won').length
  const lost = deals.filter((d) => d.stage === 'lost').length
  const winRate = won + lost ? Math.round((won / (won + lost)) * 100) : 0
  const totalValue = deals.filter((d) => !['won', 'lost'].includes(d.stage))
    .reduce((a, d) => a + (d.amount || 0), 0)

  return (
    <div>
      <PageHeader eyebrow={t('reports.performance')} title={t('reports.title')} />

      <div className="mb-6 grid grid-cols-2 gap-3 md:max-w-2xl md:grid-cols-4">
        <Mini label={t('reports.openPipeline')} value={money(totalValue)} />
        <Mini label={t('reports.winRate')} value={`${winRate}%`} />
        <Mini label={t('reports.won')} value={won} />
        <Mini label={t('reports.lost')} value={lost} />
      </div>

      <div className="rounded-xl border border-hairline bg-surface p-5 md:p-6 lg:max-w-3xl">
        <h2 className="mb-5 text-lg font-semibold text-ink">{t('reports.dealsByStage')}</h2>
        <div className="space-y-4">
          {byStage.map((s) => (
            <div key={s.key} className="flex items-center gap-4">
              <div className="flex w-28 shrink-0 items-center gap-2 text-sm text-slate">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                {t(`stage.${s.key}`)}
              </div>
              <div className="flex-1">
                <div className="h-6 rounded-md" style={{
                  width: `${(s.count / maxCount) * 100}%`, minWidth: s.count ? 24 : 0,
                  backgroundColor: s.color,
                }} />
              </div>
              <div className="w-10 text-right text-sm font-medium text-ink">{s.count}</div>
              <div className="hidden w-20 text-right text-sm text-slate sm:block">{money(s.value)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Mini({ label, value }) {
  return (
    <div className="rounded-xl border border-hairline bg-surface p-4">
      <div className="text-xs uppercase tracking-wide text-slate">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-ink">{value}</div>
    </div>
  )
}
