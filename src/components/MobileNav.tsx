'use client'
import React, { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

export function MobileNav({ label, closeLabel, children }: { label: string; closeLabel: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  useEffect(() => setOpen(false), [pathname])
  return (
    <>
      <button className="menu-toggle" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
        {open ? closeLabel : label}
      </button>
      <nav id="site-nav" className="nav" data-open={open} aria-label="Main">
        {children}
      </nav>
    </>
  )
}
