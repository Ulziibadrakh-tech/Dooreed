import React from 'react'

export const Logo = () => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
    <img src="/logo-512.png" alt="DOOREED" width={88} height={88} style={{ borderRadius: 20, boxShadow: '0 6px 20px rgba(0,0,0,0.12)' }} />
    <span style={{ fontSize: 13, color: 'var(--theme-elevation-500)', letterSpacing: '0.02em' }}>Website administration</span>
  </div>
)
