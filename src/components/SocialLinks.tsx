import React from 'react'
import { FacebookIcon, InstagramIcon, LinkedInIcon, MediumIcon } from './Icons'

type S = { linkedin?: string | null; instagram?: string | null; facebook?: string | null; medium?: string | null } | null | undefined

export function SocialLinks({ s, labels = false, className = '' }: { s: S; labels?: boolean; className?: string }) {
  const items = [
    { href: s?.linkedin, name: 'LinkedIn', I: LinkedInIcon },
    { href: s?.instagram, name: 'Instagram', I: InstagramIcon },
    { href: s?.facebook, name: 'Facebook', I: FacebookIcon },
    { href: s?.medium, name: 'Medium', I: MediumIcon },
  ].filter((i) => i.href)
  if (!items.length) return null
  return (
    <ul className={`social ${labels ? 'social--labels' : ''} ${className}`}>
      {items.map(({ href, name, I }) => (
        <li key={name}>
          <a href={href as string} target="_blank" rel="noopener me" aria-label={labels ? undefined : `DOOREED on ${name}`}>
            <I size={labels ? 28 : 26} />
            {labels ? <span>{name}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  )
}
