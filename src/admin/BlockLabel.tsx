'use client'
import React from 'react'
import { useRowLabel } from '@payloadcms/ui'

const NAMES: Record<string, string> = {
  hero: 'Opening section',
  practiceGrid: 'Service cards',
  facts: 'Key facts',
  profile: 'Person profile',
  latestInsights: 'Latest articles',
  steps: 'Steps',
  faq: 'Questions and answers',
  cta: 'Invitation banner',
  content: 'Text',
  contactForm: 'Contact form',
  booking: 'Appointment booking',
}
const TINT: Record<string, string> = { hero: '#ff4800', practiceGrid: '#f2c42e', facts: '#2f3fae', cta: '#2f3fae', faq: '#ff4800', steps: '#f2c42e' }

/** Shows each page section as "Type — its heading" instead of "Untitled". */
export function BlockLabel() {
  const { data, rowNumber } = useRowLabel<{ blockType?: string; heading?: string; name?: string; blockName?: string }>()
  const type = data?.blockType || ''
  const title = data?.blockName || data?.heading || data?.name || ''
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
      <span style={{ width: 9, height: 9, borderRadius: '50%', background: TINT[type] || '#f2c6c4', flex: 'none' }} />
      <span style={{ fontWeight: 600 }}>{NAMES[type] || type}</span>
      {title ? (
        <span style={{ color: 'var(--theme-elevation-500)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 520 }}>
          {title}
        </span>
      ) : null}
      {typeof rowNumber === 'number' ? null : null}
    </span>
  )
}
