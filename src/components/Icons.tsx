import React from 'react'

/**
 * DOOREED icon set. Drawn on a 32px grid, 1.6px ink line, round caps, with one
 * Mondrian colour accent per icon (the filled dot or shape). Decorative by default.
 */
type P = { size?: number; className?: string; title?: string; accent?: string }

const ACCENT = {
  red: 'var(--c-red, #ff4800)',
  yellow: 'var(--c-yellow, #f2c42e)',
  blue: 'var(--c-blue, #2f3fae)',
  pink: 'var(--c-pink, #f2c6c4)',
}

function Svg({ size = 32, className = '', title, children }: P & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={`icon ${className}`}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <g fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  )
}

/* ---------- Social ---------- */
export const LinkedInIcon = (p: P) => (
  <Svg {...p}>
    <rect x="4" y="4" width="24" height="24" rx="7" />
    <circle cx="11" cy="11" r="1.9" fill={p.accent || ACCENT.blue} stroke="none" />
    <path d="M11 15v8" />
    <path d="M16 23v-8M16 18.6c0-2.2 1.6-3.6 3.5-3.6S23 16.3 23 18.6V23" />
  </Svg>
)

export const InstagramIcon = (p: P) => (
  <Svg {...p}>
    <rect x="4" y="4" width="24" height="24" rx="8" />
    <circle cx="16" cy="16" r="5.2" />
    <circle cx="22.4" cy="9.6" r="1.7" fill={p.accent || ACCENT.red} stroke="none" />
  </Svg>
)

export const FacebookIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="16" cy="16" r="12" />
    <path d="M17.6 28V15.2c0-2.1 1.1-3.2 3.1-3.2h1.5M14 18h7" />
    <circle cx="23.6" cy="23.6" r="1.7" fill={p.accent || ACCENT.yellow} stroke="none" />
  </Svg>
)

export const MediumIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="10.5" cy="16" r="6.5" />
    <ellipse cx="21" cy="16" rx="3" ry="6.2" />
    <path d="M27 10.4v11.2" />
    <circle cx="10.5" cy="16" r="1.8" fill={p.accent || ACCENT.pink} stroke="none" />
  </Svg>
)

/* ---------- Contact ---------- */
export const MailIcon = (p: P) => (
  <Svg {...p}>
    <rect x="4" y="8" width="24" height="17" rx="3" />
    <path d="M5 10l11 8 11-8" />
    <circle cx="26" cy="8" r="3" fill={p.accent || ACCENT.red} stroke="none" />
  </Svg>
)
export const PhoneIcon = (p: P) => (
  <Svg {...p}>
    <rect x="9" y="3.5" width="14" height="25" rx="3.5" />
    <path d="M14 24.5h4" />
    <circle cx="16" cy="8" r="1.6" fill={p.accent || ACCENT.yellow} stroke="none" />
  </Svg>
)
export const PinIcon = (p: P) => (
  <Svg {...p}>
    <path d="M16 28s-8.5-8.2-8.5-14.3a8.5 8.5 0 0 1 17 0C24.5 19.8 16 28 16 28Z" />
    <circle cx="16" cy="13.6" r="3" fill={p.accent || ACCENT.blue} stroke="none" />
  </Svg>
)
export const ClockIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="16" cy="16" r="11.5" />
    <path d="M16 9.5V16l4.2 2.8" />
    <circle cx="16" cy="16" r="1.6" fill={p.accent || ACCENT.red} stroke="none" />
  </Svg>
)
export const CalendarIcon = (p: P) => (
  <Svg {...p}>
    <rect x="4.5" y="6.5" width="23" height="21" rx="3.5" />
    <path d="M4.5 12.5h23M11 4v5M21 4v5" />
    <rect x="17.5" y="17" width="5" height="5" rx="1" fill={p.accent || ACCENT.yellow} stroke="none" />
  </Svg>
)

/* ---------- Practice areas ---------- */
export const TrademarkIcon = (p: P) => (
  <Svg {...p}>
    <path d="M5 9h22l-3 7 3 7H5z" />
    <path d="M10 13.5h5M12.5 13.5v6M17.5 19.5v-6l2 3.2 2-3.2v6" />
    <circle cx="27" cy="9" r="2.6" fill={p.accent || ACCENT.red} stroke="none" />
  </Svg>
)
export const SearchIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="13.5" cy="13.5" r="8.5" />
    <path d="M19.8 19.8L27 27" />
    <circle cx="13.5" cy="13.5" r="3.2" fill={p.accent || ACCENT.yellow} stroke="none" />
  </Svg>
)
export const PatentIcon = (p: P) => (
  <Svg {...p}>
    <path d="M12 23.5h8M13 27h6" />
    <path d="M11.5 20c-2-1.7-3.5-4.2-3.5-7a8 8 0 0 1 16 0c0 2.8-1.5 5.3-3.5 7" />
    <path d="M14 20v-4.5l2 1.5 2-1.5V20" />
    <circle cx="16" cy="11" r="2.2" fill={p.accent || ACCENT.blue} stroke="none" />
  </Svg>
)
export const UtilityIcon = (p: P) => (
  <Svg {...p}>
    <path d="M16 4.5l2 2.6 3.2-.7.7 3.2 3 1.4-1 3.1 1.9 2.6-2.6 1.9.3 3.3-3.3.3-1.4 3-3.1-1-2.6 1.9-1.9-2.6-3.3.3-.3-3.3-3-1.4 1-3.1L4.5 16l2.6-1.9-.3-3.3 3.3-.3 1.4-3 3.1 1z" />
    <circle cx="16" cy="16" r="4" fill={p.accent || ACCENT.pink} stroke="currentColor" />
  </Svg>
)
export const DesignIcon = (p: P) => (
  <Svg {...p}>
    <rect x="4.5" y="4.5" width="13" height="13" rx="1.5" />
    <circle cx="20" cy="20" r="7.5" />
    <path d="M11 17.5l5.5 10h-11z" fill={p.accent || ACCENT.red} stroke="none" />
  </Svg>
)
export const StrategyIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="7.5" cy="24.5" r="3" />
    <circle cx="24.5" cy="7.5" r="3" fill={p.accent || ACCENT.blue} stroke="none" />
    <path d="M10.5 24.5h7a4 4 0 0 0 0-8h-3a4 4 0 0 1 0-8h7" strokeDasharray="0.1 3.2" />
  </Svg>
)
export const CopyrightIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="16" cy="16" r="11.5" />
    <path d="M20 12.6a5 5 0 1 0 0 6.8" />
    <circle cx="25.5" cy="25.5" r="2.4" fill={p.accent || ACCENT.yellow} stroke="none" />
  </Svg>
)

/* ---------- Admin ---------- */
export const PageIcon = (p: P) => (
  <Svg {...p}>
    <path d="M8 4.5h11l5 5v18H8z" />
    <path d="M19 4.5v5h5M12 15h8M12 19h8M12 23h5" />
    <rect x="12" y="9" width="4" height="3" rx="0.6" fill={p.accent || ACCENT.red} stroke="none" />
  </Svg>
)
export const ArticleIcon = (p: P) => (
  <Svg {...p}>
    <rect x="4.5" y="6" width="23" height="20" rx="2.5" />
    <path d="M18 11h5.5M18 15h5.5M9 20h14.5" />
    <rect x="8.5" y="10" width="6" height="6" rx="1" fill={p.accent || ACCENT.yellow} stroke="none" />
  </Svg>
)
export const ImageIcon = (p: P) => (
  <Svg {...p}>
    <rect x="4.5" y="6" width="23" height="20" rx="2.5" />
    <path d="M5 23l7-7 5 5 3.5-3.5L27 24" />
    <circle cx="21.5" cy="12" r="2.6" fill={p.accent || ACCENT.red} stroke="none" />
  </Svg>
)
export const MenuIcon = (p: P) => (
  <Svg {...p}>
    <path d="M10 9h17M10 16h17M10 23h17" />
    <circle cx="5.5" cy="9" r="1.8" fill={p.accent || ACCENT.blue} stroke="none" />
    <circle cx="5.5" cy="16" r="1.8" fill={ACCENT.yellow} stroke="none" />
    <circle cx="5.5" cy="23" r="1.8" fill={ACCENT.red} stroke="none" />
  </Svg>
)
export const InboxIcon = (p: P) => (
  <Svg {...p}>
    <path d="M4.5 17.5l3.5-11h16l3.5 11V25a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 25z" />
    <path d="M4.5 17.5h7l1.5 3h6l1.5-3h7" />
    <circle cx="16" cy="12" r="2.2" fill={p.accent || ACCENT.red} stroke="none" />
  </Svg>
)
export const SettingsIcon = (p: P) => (
  <Svg {...p}>
    <path d="M5 9h10M21 9h6M5 16h4M15 16h12M5 23h14M25 23h2" />
    <circle cx="18" cy="9" r="3" />
    <circle cx="12" cy="16" r="3" fill={p.accent || ACCENT.yellow} />
    <circle cx="22" cy="23" r="3" />
  </Svg>
)
export const UsersIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="12.5" cy="11" r="4.5" />
    <path d="M4.5 26c.6-4.6 3.8-7.5 8-7.5s7.4 2.9 8 7.5" />
    <circle cx="23" cy="12.5" r="3.4" fill={p.accent || ACCENT.pink} stroke="none" />
    <path d="M22 18.6c3.2.3 5.2 2.8 5.6 6" />
  </Svg>
)
export const TagIcon = (p: P) => (
  <Svg {...p}>
    <path d="M4.5 15.5V5.5a1 1 0 0 1 1-1h10l12 12-11 11z" />
    <circle cx="10.5" cy="10.5" r="2.4" fill={p.accent || ACCENT.blue} stroke="none" />
  </Svg>
)
export const ArrowsIcon = (p: P) => (
  <Svg {...p}>
    <path d="M5 11h19l-4-4M27 21H8l4 4" />
    <circle cx="27" cy="11" r="2" fill={p.accent || ACCENT.red} stroke="none" />
  </Svg>
)
export const GlobeIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="16" cy="16" r="11.5" />
    <path d="M4.5 16h23M16 4.5c3.2 3.4 4.8 7.2 4.8 11.5S19.2 24.1 16 27.5c-3.2-3.4-4.8-7.2-4.8-11.5S12.8 7.9 16 4.5Z" />
    <circle cx="24.2" cy="8" r="2" fill={p.accent || ACCENT.yellow} stroke="none" />
  </Svg>
)

/** Picks a practice-area icon from a chosen key, or from the item's link/title. */
export const PRACTICE_ICONS = {
  trademark: TrademarkIcon,
  search: SearchIcon,
  patent: PatentIcon,
  utility: UtilityIcon,
  design: DesignIcon,
  strategy: StrategyIcon,
  copyright: CopyrightIcon,
} as const
export type PracticeIconKey = keyof typeof PRACTICE_ICONS

export function practiceIconFor(item: { icon?: string | null; href?: string | null; title?: string | null }) {
  if (item.icon && item.icon in PRACTICE_ICONS) return PRACTICE_ICONS[item.icon as PracticeIconKey]
  const s = `${item.href || ''} ${item.title || ''}`.toLowerCase()
  if (/search|хайлт/.test(s)) return SearchIcon
  if (/utility|ашигтай/.test(s)) return UtilityIcon
  if (/design|загвар/.test(s)) return DesignIcon
  if (/strateg|training|стратеги|сургалт/.test(s)) return StrategyIcon
  if (/copyright|зохиогч/.test(s)) return CopyrightIcon
  if (/patent|патент|invention/.test(s)) return PatentIcon
  if (/trademark|тэмдэг/.test(s)) return TrademarkIcon
  return null
}
