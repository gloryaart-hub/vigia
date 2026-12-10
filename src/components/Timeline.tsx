import type { ReactNode } from 'react'
import './Timeline.css'

export type TimelineTone = 'neutral' | 'warning' | 'error' | 'success' | 'primary'

export interface TimelineEntry {
  icon: ReactNode
  title: string
  detail: string
  /** Short text on the right, such as the time. */
  aside?: string
  tone?: TimelineTone
}

/** Read-only list of events joined by a line. Used to explain how Vigía checks a site. */
export function Timeline({ entries, label }: { entries: TimelineEntry[]; label: string }) {
  return (
    <ol className="timeline" aria-label={label}>
      {entries.map((e, i) => (
        <li key={i} className="timeline__item">
          <span className={`timeline__node timeline__node--${e.tone ?? 'neutral'}`} aria-hidden>
            {e.icon}
          </span>
          <div className="timeline__text">
            <p className="t-strong">{e.title}</p>
            <p className="t-body c-caption">{e.detail}</p>
          </div>
          {e.aside && <span className="timeline__aside t-caption">{e.aside}</span>}
        </li>
      ))}
    </ol>
  )
}
