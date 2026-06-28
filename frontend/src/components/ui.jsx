import { AVATAR, HEALTH, PROJECT_STATUS, STAGE_MAP, initials } from '../lib'
import { useT } from '../i18n'

// Initials avatar. shape: 'square' (logos/people) | 'circle' (team stacks).
export function Avatar({ name, color = 'green', size = 40, shape = 'square', ring = false }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center font-semibold text-white ${
        shape === 'circle' ? 'rounded-full' : 'rounded-lg'
      } ${ring ? 'ring-2 ring-surface' : ''}`}
      style={{
        width: size,
        height: size,
        backgroundColor: AVATAR[color] || AVATAR.green,
        fontSize: size <= 28 ? 10 : size <= 36 ? 12 : 15,
      }}
    >
      {initials(name)}
    </div>
  )
}

// Overlapping circular avatars with a +N overflow chip.
export function AvatarStack({ team = [], max = 3, size = 28 }) {
  const shown = team.slice(0, max)
  const extra = team.length - shown.length
  return (
    <div className="flex items-center">
      <div className="flex -space-x-2">
        {shown.map((m, i) => (
          <Avatar key={i} name={m.name} color={m.avatar} size={size} shape="circle" ring />
        ))}
      </div>
      {extra > 0 && (
        <span
          className="ml-1 flex items-center justify-center rounded-full bg-bg font-medium text-slate"
          style={{ height: size, minWidth: size, fontSize: 11, padding: '0 6px' }}
        >
          +{extra}
        </span>
      )}
    </div>
  )
}

export function ProgressBar({ value = 0, color = '#2F6F4F', className = '' }) {
  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-hairline ${className}`}>
      <div
        className="h-full rounded-full"
        style={{ width: `${Math.max(0, Math.min(100, value))}%`, backgroundColor: color }}
      />
    </div>
  )
}

export function StageBadge({ stage }) {
  const { t } = useT()
  const s = STAGE_MAP[stage] || { color: '#9AA0A6' }
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-bg px-2.5 py-1 text-xs font-medium text-ink">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
      {t(`stage.${stage}`)}
    </span>
  )
}

export function HealthLabel({ health }) {
  const { t } = useT()
  const h = HEALTH[health] || HEALTH.on_track
  return <span style={{ color: h.bar }} className="whitespace-nowrap text-xs font-medium">{t(`health.${health}`)}</span>
}

export function StatusPill({ status }) {
  const { t } = useT()
  const s = PROJECT_STATUS[status] || PROJECT_STATUS.on_track
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${s.soft}`}>
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: s.dot }} />
      {t(`pstatus.${status}`)}
    </span>
  )
}

export function Eyebrow({ children, className = '' }) {
  return (
    <div className={`text-xs font-medium uppercase tracking-wide text-slate ${className}`}>
      {children}
    </div>
  )
}

// KPI card. delta like "+12.4%"; dir 'up' | 'down' colors it.
export function Kpi({ label, value, delta, dir = 'up' }) {
  return (
    <div className="rounded-xl border border-hairline bg-surface p-5">
      <div className="flex items-start justify-between">
        <Eyebrow>{label}</Eyebrow>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-bg text-slate">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 11l4-4 3 3 4-5" stroke="currentColor" strokeWidth="1.6"
              strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
      <div className="mt-3 text-3xl font-semibold tracking-tight text-ink">{value}</div>
      {delta && (
        <div className={`mt-1 text-sm font-medium ${dir === 'down' ? 'text-accent' : 'text-green'}`}>
          {dir === 'down' ? '↓' : '↑'} {delta}
        </div>
      )}
    </div>
  )
}
