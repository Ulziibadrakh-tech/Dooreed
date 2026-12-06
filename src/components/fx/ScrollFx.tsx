'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Scroll behaviour for page blocks:
 *  - stacking cards: each block sticks, the next one slides over it, and the
 *    covered card recedes slightly in 3D (scale + tilt + shade).
 *  - reveal: block contents rise in once as they enter the viewport.
 * Pure enhancement: without JS, or with reduced motion, pages read normally.
 */
export function ScrollFx({ mode = 'flow' }: { mode?: 'stack' | 'flow' }) {
  const pathname = usePathname()
  useEffect(() => {
    const root = document.documentElement
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const cards = Array.from(document.querySelectorAll<HTMLElement>('.stack__card'))
    if (!cards.length) return

    // Heights drive the sticky offset, so tall cards are fully readable before they stick.
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) (e.target as HTMLElement).style.setProperty('--h', `${(e.target as HTMLElement).offsetHeight}px`)
      onScroll()
    })
    cards.forEach((c) => ro.observe(c))

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.01 },
    )
    cards.forEach((c) => io.observe(c))

    let raf = 0
    function frame() {
      raf = 0
      if (reduce) return
      const vh = window.innerHeight
      const header = 72
      if (mode === 'flow') {
        // hero graph drifts up and turns slightly as the page scrolls
        const mini = document.querySelector<HTMLElement>('.hero__mini')
        if (mini) {
          const y = Math.min(window.scrollY, vh)
          mini.style.setProperty('--par', `${(-y * 0.25).toFixed(1)}px`)
          mini.style.setProperty('--rot', `${(y * 0.012).toFixed(2)}deg`)
        }
        return
      }
      for (let i = 0; i < cards.length - 1; i++) {
        const next = cards[i + 1].getBoundingClientRect().top
        const p = Math.min(1, Math.max(0, (vh - next) / (vh - header)))
        const c = cards[i]
        if (p <= 0) { c.style.transform = ''; c.style.removeProperty('--shade'); continue }
        const e = p * p
        c.style.transform = `scale(${1 - 0.05 * e}) rotateX(${3.5 * e}deg)`
        c.style.setProperty('--shade', String(0.14 * e * p))
      }
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(frame) }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    root.classList.add('fx-ready')
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      ro.disconnect(); io.disconnect()
      if (raf) cancelAnimationFrame(raf)
      cards.forEach((c) => { c.style.transform = ''; c.style.removeProperty('--shade') })
    }
  }, [pathname, mode])
  return null
}
