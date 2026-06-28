// Minimal 20px line-icon set used across nav and headers.
const PATHS = {
  dashboard: <><rect x="3" y="3" width="6.5" height="6.5" rx="1.4" /><rect x="10.5" y="3" width="6.5" height="6.5" rx="1.4" /><rect x="3" y="10.5" width="6.5" height="6.5" rx="1.4" /><rect x="10.5" y="10.5" width="6.5" height="6.5" rx="1.4" /></>,
  pipeline: <><path d="M4 15V9M10 15V5M16 15v-3" strokeLinecap="round" /></>,
  clients: <><circle cx="7" cy="7" r="2.6" /><path d="M3 16c0-2.4 1.9-4 4-4s4 1.6 4 4" strokeLinecap="round" /><path d="M13 5.2a2.6 2.6 0 0 1 0 4.6M14.5 16c0-2-1-3.3-2.5-3.8" strokeLinecap="round" /></>,
  projects: <><path d="M10 2.5l6.5 3.5v8L10 17.5 3.5 14V6L10 2.5z" strokeLinejoin="round" /><path d="M3.6 6.2L10 9.7l6.4-3.5M10 9.7v7.8" /></>,
  staff: <><circle cx="6.5" cy="7" r="2.4" /><circle cx="13.5" cy="7" r="2.4" /><path d="M2.5 16c0-2.2 1.8-3.6 4-3.6s4 1.4 4 3.6M11.5 12.6c1.9.1 3.5 1.5 3.5 3.4" strokeLinecap="round" /></>,
  reports: <><path d="M5 3.5h7L16 7v9.5H5z" strokeLinejoin="round" /><path d="M12 3.5V7h3.8M7.5 11h5M7.5 13.5h5" strokeLinecap="round" /></>,
  invoices: <><path d="M5 3h10v14l-2-1.3-1.7 1.3L9.5 16 7.7 17.3 6 16 5 17z" strokeLinejoin="round" /><path d="M7.5 7h5M7.5 10h5" strokeLinecap="round" /></>,
  more: <><circle cx="4.5" cy="10" r="1.3" /><circle cx="10" cy="10" r="1.3" /><circle cx="15.5" cy="10" r="1.3" /></>,
  bell: <><path d="M6 8a4 4 0 1 1 8 0c0 4 1.5 5 1.5 5h-11S6 12 6 8z" strokeLinejoin="round" /><path d="M8.5 16a1.6 1.6 0 0 0 3 0" strokeLinecap="round" /></>,
  search: <><circle cx="9" cy="9" r="5" /><path d="M16 16l-3-3" strokeLinecap="round" /></>,
  filter: <><path d="M3 5h14M6 10h8M9 15h2" strokeLinecap="round" /></>,
  plus: <><path d="M10 4v12M4 10h12" strokeLinecap="round" /></>,
  calendar: <><rect x="3.5" y="4.5" width="13" height="12" rx="1.6" /><path d="M3.5 8h13M7 3v3M13 3v3" strokeLinecap="round" /></>,
  bolt: <><path d="M11 2.5L4.5 11H9l-1 6.5L15.5 9H11l1-6.5z" strokeLinejoin="round" /></>,
}

export function Icon({ name, size = 20, className = '', strokeWidth = 1.6 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      className={className}
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  )
}
