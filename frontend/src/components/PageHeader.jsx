import { Eyebrow } from './ui'

// Consistent page header for desktop + mobile: eyebrow, big title, right-aligned actions.
export default function PageHeader({ eyebrow, title, actions }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4 md:mb-6">
      <div>
        {eyebrow && <Eyebrow className="mb-1">{eyebrow}</Eyebrow>}
        <h1 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">{title}</h1>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}
