import { HEALTH, PROJECT_STATUS, dueLabel, money } from '../lib'
import { AvatarStack, Eyebrow, HealthLabel, ProgressBar, StageBadge, StatusPill } from './ui'
import { Icon } from './icons'
import { useT } from '../i18n'

function DealIcon() {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-bg text-slate">
      <Icon name="bolt" size={18} />
    </span>
  )
}

// Mobile / list card for a pipeline deal.
export function DealCard({ deal, onClick }) {
  const bar = (HEALTH[deal.health] || HEALTH.on_track).bar
  return (
    <div
      onClick={onClick}
      className={`rounded-xl border border-hairline bg-surface p-4 ${
        onClick ? 'cursor-pointer transition-colors hover:border-accent/40 hover:bg-bg/40' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <DealIcon />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="truncate font-semibold text-ink">{deal.title}</div>
            <div className="shrink-0 font-semibold text-ink">{money(deal.amount)}</div>
          </div>
          <div className="mt-0.5 truncate text-xs text-slate">
            {deal.client_name} · {deal.rfq}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <StageBadge stage={deal.stage} />
        <ProgressBar value={deal.progress} color={bar} />
        <span className="w-9 shrink-0 text-right text-xs text-slate">{deal.progress}%</span>
      </div>
    </div>
  )
}

// Desktop table row for a pipeline deal.
export function DealRow({ deal, onClick }) {
  const bar = (HEALTH[deal.health] || HEALTH.on_track).bar
  return (
    <tr
      onClick={onClick}
      className={`border-t border-hairline hover:bg-bg/60 ${onClick ? 'cursor-pointer' : ''}`}
    >
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <DealIcon />
          <div className="min-w-0">
            <div className="truncate font-medium text-ink">{deal.title}</div>
            <div className="truncate text-xs text-slate">{deal.client_name} · {deal.rfq}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3"><StageBadge stage={deal.stage} /></td>
      <td className="px-4 py-3 font-medium text-ink">{money(deal.amount)}</td>
      <td className="px-4 py-3"><AvatarStack team={deal.team} /></td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="w-20 shrink-0"><HealthLabel health={deal.health} /></span>
          <ProgressBar value={deal.progress} color={bar} className="w-24" />
          <span className="w-9 shrink-0 text-right text-xs text-slate">{deal.progress}%</span>
        </div>
      </td>
    </tr>
  )
}

// Card for a delivery project (mobile + desktop grid).
export function ProjectCard({ project, onClick }) {
  const { t, lang } = useT()
  const atRisk = project.status === 'at_risk'
  const bar = atRisk ? PROJECT_STATUS.at_risk.dot : PROJECT_STATUS.on_track.dot
  return (
    <div
      onClick={onClick}
      className={`rounded-xl border border-hairline bg-surface p-4 md:p-5 ${
        onClick ? 'cursor-pointer transition-colors hover:border-accent/40 hover:bg-bg/40' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-semibold text-ink">{project.name}</div>
          <div className="mt-0.5 text-sm text-slate">{project.client_name} · {t(`phase.${project.phase}`)}</div>
        </div>
        <StatusPill status={project.status} />
      </div>
      <div className="mt-4 flex items-center justify-between">
        <Eyebrow>{t('projects.progress')}</Eyebrow>
        <span className="text-sm font-medium text-ink">{project.progress}%</span>
      </div>
      <ProgressBar value={project.progress} color={bar} className="mt-1.5" />
      <div className="mt-3 flex items-center justify-between">
        <AvatarStack team={project.team} />
        <span className="flex items-center gap-1.5 text-xs text-slate">
          <Icon name="calendar" size={14} /> {t('projects.due', { date: dueLabel(project.due_date, lang) })}
        </span>
      </div>
    </div>
  )
}
