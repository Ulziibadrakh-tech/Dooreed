'use client'
import { useEffect, useState } from 'react'

type Item = { id: string; text: string; level: number }

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60) || 'section'
}

/** Reading progress bar and an "On this page" list built from the article's headings. */
export function ArticleTools({ label }: { label: string }) {
  const [items, setItems] = useState<Item[]>([])
  const [active, setActive] = useState<string>('')

  useEffect(() => {
    const body = document.querySelector<HTMLElement>('.article__body .prose')
    const bar = document.querySelector<HTMLElement>('.readbar span')
    if (!body) return
    let hs = Array.from(body.querySelectorAll<HTMLElement>('h2, h3'))
    if (hs.length < 3) hs = Array.from(body.querySelectorAll<HTMLElement>('h2, h3, h4'))
    const top = hs.some((h) => h.tagName === 'H2') ? 'H2' : hs.some((h) => h.tagName === 'H3') ? 'H3' : 'H4'
    const used = new Set<string>()
    const list = hs.map((h) => {
      let id = h.id || slugify(h.textContent || '')
      while (used.has(id)) id += '-2'
      used.add(id)
      h.id = id
      return { id, text: (h.textContent || '').trim(), level: h.tagName === top ? 2 : 3 }
    }).filter((i) => i.text)
    setItems(list.length >= 3 ? list : [])

    let raf = 0
    const tick = () => {
      raf = 0
      const r = body.getBoundingClientRect()
      const total = r.height - window.innerHeight * 0.6
      const p = Math.min(1, Math.max(0, (-r.top + 120) / Math.max(1, total)))
      if (bar) bar.style.transform = `scaleX(${p})`
      let cur = ''
      for (const h of hs) if (h.getBoundingClientRect().top < window.innerHeight * 0.35) cur = h.id
      setActive(cur)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(tick) }
    window.addEventListener('scroll', on, { passive: true })
    tick()
    return () => { window.removeEventListener('scroll', on); if (raf) cancelAnimationFrame(raf) }
  }, [])

  if (!items.length) return null
  return (
    <nav className="toc" aria-label={label}>
      <p className="toc__label">{label}</p>
      <ol>
        {items.map((i) => (
          <li key={i.id} className={`toc__l${i.level}${active === i.id ? ' is-active' : ''}`}>
            <a href={`#${i.id}`}>{i.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
