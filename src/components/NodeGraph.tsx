import React from 'react'

/**
 * Decorative network of nodes and curved lines in a primary palette.
 * Deterministic (seeded), rendered on the server as plain SVG, no JS.
 */

type Node = { x: number; y: number; r: number; c: string }
const COLORS = {
  blue: 'var(--c-blue)',
  red: 'var(--c-red)',
  yellow: 'var(--c-yellow)',
  pink: 'var(--c-pink)',
  ink: 'var(--ink)',
}

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function build(seed: number, w: number, h: number, chains: number, len: number) {
  const r = rng(seed)
  const nodes: Node[] = []
  const edges: [number, number, number][] = []
  const pick = (): Node['c'] => {
    const v = r()
    return v < 0.3 ? COLORS.red : v < 0.6 ? COLORS.yellow : COLORS.pink
  }
  const hubs: number[] = []
  const free = (x: number, y: number, min = 34) => nodes.every((nd) => Math.hypot(nd.x - x, nd.y - y) > min)
  const place = (fx: () => number, fy: () => number, min?: number) => {
    let x = fx(), y = fy()
    for (let k = 0; k < 24 && !free(x, y, min); k++) { x = fx(); y = fy() }
    return { x: Math.min(w - 24, Math.max(24, x)), y: Math.min(h - 24, Math.max(24, y)) }
  }
  for (let c = 0; c < chains; c++) {
    // each chain starts high (a blue "hub") and wanders down to a black terminal
    const colW = w / chains
    const x0 = colW * (c + 0.5) + (r() - 0.5) * colW * 0.3
    let { x, y } = place(() => x0, () => h * (0.08 + r() * 0.12), 60)
    const start = nodes.length
    nodes.push({ x, y, r: 18 + r() * 5, c: COLORS.blue })
    hubs.push(start)
    let prev = start
    const n = len + Math.floor(r() * 2)
    const dy = (h * 0.8) / (n - 1)
    for (let i = 1; i < n; i++) {
      const px = x, py = y
      ;({ x, y } = place(
        () => Math.min(colW * (c + 1) + 40, Math.max(colW * c - 40, px + (r() - 0.5) * colW * 0.7)),
        () => py + dy * (0.7 + r() * 0.6),
      ))
      const last = i === n - 1
      nodes.push({ x, y, r: last ? 11 : 7 + r() * 3.5, c: last ? COLORS.ink : pick() })
      const cur = nodes.length - 1
      edges.push([prev, cur, (r() - 0.5) * 70])
      if (!last && i > 1 && r() < 0.3) {
        const bp = place(() => x + (r() < 0.5 ? -1 : 1) * (50 + r() * 60), () => y + 50 + r() * 60)
        nodes.push({ x: bp.x, y: bp.y, r: 8 + r() * 3, c: r() < 0.6 ? COLORS.ink : COLORS.pink })
        edges.push([cur, nodes.length - 1, (r() - 0.5) * 60])
      }
      prev = cur
    }
  }
  // link hubs to each other with a sagging line, like arms joining
  for (let i = 0; i < hubs.length - 1; i++) {
    const a = nodes[hubs[i]], b = nodes[hubs[i + 1]]
    const mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) + 10 + r() * 20
    const mid = nodes.length
    nodes.push({ x: mx, y: my, r: 7, c: r() < 0.5 ? COLORS.red : COLORS.yellow })
    edges.push([hubs[i], mid, -40], [mid, hubs[i + 1], 40])
  }
  return { nodes, edges }
}

function curve(a: Node, b: Node, bend: number) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
  const dx = b.x - a.x, dy = b.y - a.y
  const len = Math.hypot(dx, dy) || 1
  const cx = mx + (-dy / len) * bend, cy = my + (dx / len) * bend
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
}

export function NodeGraph({
  seed = 7,
  width = 1200,
  height = 380,
  chains = 4,
  length = 8,
  className = '',
  stroke = 'var(--ink)',
}: {
  seed?: number
  width?: number
  height?: number
  chains?: number
  length?: number
  className?: string
  stroke?: string
}) {
  const { nodes, edges } = build(seed, width, height, chains, length)
  return (
    <svg
      className={`nodegraph ${className}`}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke={stroke} strokeWidth={1.4} strokeLinecap="round">
        {edges.map(([a, b, bend], i) => (
          <path key={i} d={curve(nodes[a], nodes[b], bend)} pathLength={1} style={{ animationDelay: `${(i % 14) * 0.06}s` }} />
        ))}
      </g>
      <g>
        {nodes.map((n, i) => (
          <circle
            key={i}
            cx={n.x.toFixed(1)}
            cy={n.y.toFixed(1)}
            r={n.r.toFixed(1)}
            fill={n.c}
            style={{ animationDelay: `${0.3 + (i % 16) * 0.05}s`, transformOrigin: `${n.x.toFixed(1)}px ${n.y.toFixed(1)}px` }}
          />
        ))}
      </g>
    </svg>
  )
}
