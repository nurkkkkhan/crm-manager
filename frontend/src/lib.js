// ---------- Formatting ----------
// All monetary values are in Kazakhstani tenge (₸).
export function money(n) {
  const v = Number(n) || 0
  if (v >= 1_000_000_000) return `₸${(v / 1_000_000_000).toFixed(2)}B`
  if (v >= 1_000_000) return `₸${(v / 1_000_000).toFixed(1)}M`
  if (v >= 1_000) return `₸${Math.round(v / 1_000)}K`
  return `₸${v}`
}

// Renders an activity/notification stored as an i18n key + JSON params.
// Stage-valued params are themselves translated (e.g. 'negotiation' → 'Negotiation').
export function renderMsg(t, key, paramsJson) {
  let params = {}
  try { params = paramsJson ? JSON.parse(paramsJson) : {} } catch { params = {} }
  const out = { ...params }
  for (const f of ['stage', 'from', 'to']) {
    if (out[f]) out[f] = t(`stage.${out[f]}`)
  }
  return t(key, out)
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

// Backend timestamps are always UTC, but naive ones (from SQLite's now())
// serialize without a timezone designator — JS would parse those as local
// time. Append 'Z' when no offset is present so they're read as UTC.
function parseDate(date) {
  if (typeof date === 'string' && !/(Z|[+-]\d{2}:\d{2})$/.test(date)) {
    return new Date(`${date}Z`)
  }
  return new Date(date)
}

export function dueLabel(date, lang = 'en') {
  if (!date) return '—'
  return parseDate(date).toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', {
    month: 'short',
    day: '2-digit',
  })
}

// Returns structured data so callers can localize via t().
export function relativeDays(date) {
  if (!date) return { kind: 'today' }
  const days = Math.round((parseDate(date) - new Date()) / 86_400_000)
  if (days <= 0) return { kind: 'today' }
  if (days === 1) return { kind: 'tomorrow' }
  return { kind: 'days', n: days }
}

export function timeAgo(date) {
  if (!date) return ''
  const mins = Math.round((new Date() - parseDate(date)) / 60000)
  if (mins < 60) return `${mins}m`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs}h`
  return `${Math.round(hrs / 24)}d`
}

// ---------- Domain maps ----------
// Pipeline stages in board order, with their dot color.
export const STAGES = [
  { key: 'discovery', label: 'Discovery', color: '#9AA0A6' },
  { key: 'qualified', label: 'Qualified', color: '#0E7490' },
  { key: 'proposal', label: 'Proposal', color: '#2563EB' },
  { key: 'negotiation', label: 'Negotiation', color: '#E0A33E' },
  { key: 'won', label: 'Won', color: '#2F6F4F' },
  { key: 'lost', label: 'Lost', color: '#B91C1C' },
]
export const STAGE_MAP = Object.fromEntries(STAGES.map((s) => [s.key, s]))

// Deal health → bar color + label.
export const HEALTH = {
  on_track: { label: 'On track', bar: '#2F6F4F', soft: 'bg-green-soft text-green' },
  at_risk: { label: 'At risk', bar: '#F0531C', soft: 'bg-accent-soft text-accent' },
  complete: { label: 'Complete', bar: '#2F6F4F', soft: 'bg-green-soft text-green' },
}

// Project status → pill styling.
export const PROJECT_STATUS = {
  on_track: { label: 'On track', soft: 'bg-green-soft text-green', dot: '#2F6F4F' },
  at_risk: { label: 'At risk', soft: 'bg-accent-soft text-accent', dot: '#F0531C' },
  closing: { label: 'Closing', soft: 'bg-bg text-slate', dot: '#6A7077' },
}

// Avatar palette keys → background.
export const AVATAR = {
  green: '#2F6F4F',
  navy: '#34434E',
}
