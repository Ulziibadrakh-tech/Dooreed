import { JSDOM } from 'jsdom'
import { convertHTMLToLexical, type SanitizedServerEditorConfig } from '@payloadcms/richtext-lexical'

const KEEP_CASE = ['IP', 'IPOM', 'WIPO', 'PCT', 'INTA', 'EUIPO', 'MNCCI', 'TRIPS', 'SME', 'FAQ', 'USA', 'EU', 'UK', 'DOOREED', 'LLC', 'IPAS', 'AICC', 'GI', 'R&D']
const PROPER = ['Mongolia', 'Mongolian', 'Madrid', 'Hague', 'Nice', 'Paris', 'Locarno', 'China', 'Japan', 'Intellectual Property Office']

/** Turn shouting or oddly-cased headings ("INdustrial design APPLICATION") into sentence case. */
export function sentenceCase(text: string): string {
  const t = text.replace(/\s+/g, ' ').trim()
  const letters = t.replace(/[^A-Za-z]/g, '')
  const upper = letters.replace(/[^A-Z]/g, '').length
  const mixedWeird = /[a-z][A-Z]{2,}|^[A-Z]{2}[a-z]/.test(t)
  if (letters.length < 4 || (upper / letters.length < 0.5 && !mixedWeird)) return t
  let s = t.toLowerCase()
  s = s.replace(/^(\d+\.\s*)?([a-zа-яөү])/u, (_m, n = '', c) => n + c.toUpperCase())
  for (const w of KEEP_CASE) s = s.replace(new RegExp(`\\b${w.replace('&', '\\&')}\\b`, 'gi'), w)
  for (const w of PROPER) s = s.replace(new RegExp(`\\b${w}\\b`, 'gi'), w)
  return s
}

export function normalizeMediaUrl(u: string): string {
  let s = u.trim().replace(/&#0?38;|&amp;/g, '&')
  s = s.replace(/^https?:\/\/i\d\.wp\.com\//, 'https://')
  s = s.split('?')[0]
  s = s.replace(/^http:\/\//, 'https://')
  return s
}
/** Strip WordPress size suffix: photo-1024x683.png -> photo.png */
export const baseMediaUrl = (u: string) => normalizeMediaUrl(u).replace(/-\d{2,5}x\d{2,5}(\.[a-z0-9]+)$/i, '$1')

export type MediaLookup = (url: string) => number | string | undefined

export function cleanHTML(html: string, lookup: MediaLookup): string {
  const dom = new JSDOM(`<body>${html}</body>`)
  const doc = dom.window.document
  const body = doc.body
  body.querySelectorAll('script,style,noscript,iframe,form,.sharedaddy,.jp-relatedposts,.wp-block-buttons,.wp-block-spacer,.wp-block-separator').forEach((n) => n.remove())

  // Accordions -> heading + content
  body.querySelectorAll('.wp-block-accordion-item').forEach((item) => {
    const title = item.querySelector('.wp-block-accordion-heading__toggle-title')?.textContent?.trim() || ''
    const panel = item.querySelector('.wp-block-accordion-panel')
    const frag = doc.createDocumentFragment()
    if (title) {
      const h = doc.createElement('h3')
      h.textContent = title
      frag.appendChild(h)
    }
    if (panel) while (panel.firstChild) frag.appendChild(panel.firstChild)
    item.replaceWith(frag)
  })

  // Images -> media placeholders
  body.querySelectorAll('img').forEach((img) => {
    const candidates = [img.getAttribute('data-orig-file'), img.getAttribute('src'), img.getAttribute('data-large-file')].filter(Boolean) as string[]
    let id: number | string | undefined
    for (const c of candidates) {
      id = lookup(c)
      if (id) break
    }
    const host = (img.closest('figure') || img) as Element
    if (id) {
      const p = doc.createElement('p')
      p.textContent = `[[MEDIA:${id}]]`
      host.replaceWith(p)
    } else host.remove()
  })
  body.querySelectorAll('figcaption').forEach((n) => n.remove())

  // Unwrap layout containers
  for (let pass = 0; pass < 6; pass++) {
    body.querySelectorAll('div,section,figure,span:not([class*=has])').forEach((el) => {
      if (el.tagName === 'SPAN' && el.parentElement && el.closest('a,strong,em')) return
      el.replaceWith(...Array.from(el.childNodes))
    })
  }

  // Headings: sentence case, strip wrapping <strong>, drop toggle "+"
  body.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach((h) => {
    const text = (h.textContent || '').replace(/^\+\s*/, '').replace(/\+\s*$/, '').trim()
    if (!text) return h.remove()
    const level = Math.min(Math.max(Number(h.tagName[1]), 2), 4)
    const n = doc.createElement(`h${level}`)
    n.textContent = sentenceCase(text)
    h.replaceWith(n)
  })

  // Paragraphs that are only a bold line -> h4 (WordPress authors used bold paragraphs as sub-headings)
  body.querySelectorAll('p').forEach((p) => {
    const txt = (p.textContent || '').trim()
    if (!txt || txt === ' ') return p.remove()
    if (txt.startsWith('[[MEDIA:')) return
    const only = p.children.length === 1 && p.children[0].tagName === 'STRONG' && (p.children[0].textContent || '').trim() === txt
    if (only && txt.length < 120 && !/[.:;]$/.test(txt)) {
      const h = doc.createElement('h4')
      h.textContent = sentenceCase(txt.replace(/^\+\s*/, ''))
      p.replaceWith(h)
    }
  })

  // Short centred paragraphs were used as section headings
  body.querySelectorAll('p.has-text-align-center').forEach((p) => {
    const txt = (p.textContent || '').trim()
    if (txt && txt.length < 120 && !/[.;,]$/.test(txt) && !txt.startsWith('[[MEDIA')) {
      const h = doc.createElement('h3')
      h.textContent = sentenceCase(txt.replace(/^\+\s*/, ''))
      p.replaceWith(h)
    }
  })

  // Strip presentational attributes
  body.querySelectorAll('*').forEach((el) => {
    for (const a of Array.from(el.attributes)) if (!['href', 'colspan', 'rowspan'].includes(a.name)) el.removeAttribute(a.name)
    if (el.tagName === 'A') {
      const href = el.getAttribute('href') || ''
      const rewritten = href.replace(/^https?:\/\/(www\.)?dooreed\.com/, '')
      if (rewritten !== href) el.setAttribute('href', rewritten || '/')
    }
  })
  return body.innerHTML.replace(/\n{2,}/g, '\n').trim()
}

type LexNode = { type: string; children?: LexNode[]; text?: string; [k: string]: unknown }

export function htmlToLexical(html: string, editorConfig: SanitizedServerEditorConfig, rewrite: (url: string) => string = (u) => u) {
  const state = convertHTMLToLexical({ editorConfig, html: html || '<p></p>', JSDOM: JSDOM as never }) as unknown as { root: LexNode }
  const isPlaceholder = (n: LexNode) =>
    n.type === 'paragraph' && n.children?.length === 1 && typeof n.children[0].text === 'string' && /^\[\[MEDIA:.+\]\]$/.test(n.children[0].text.trim())
  const strip = (nodes: LexNode[] = []): LexNode[] =>
    nodes
      .filter((n) => !(n.type === 'text' && /^\[\[MEDIA:.+\]\]$/.test((n.text || '').trim())) && !isPlaceholder(n))
      .map((n) => (n.children ? { ...n, children: strip(n.children) } : n))
  const walk = (nodes: LexNode[] = []): LexNode[] =>
    nodes.map((n) => {
      if (isPlaceholder(n)) {
        const m = n.children![0].text!.trim().match(/^\[\[MEDIA:(.+)\]\]$/)
        if (m) {
          const id = /^\d+$/.test(m[1]) ? Number(m[1]) : m[1]
          return { type: 'upload', version: 3, format: '', id: `m${m[1]}${Math.random().toString(36).slice(2, 8)}`, fields: null, relationTo: 'media', value: id }
        }
      }
      if (n.children) n.children = strip(n.children)
      return n
    })
  const fixLinks = (nodes: LexNode[] = []): LexNode[] =>
    nodes.flatMap((n) => {
      if (n.children) n.children = fixLinks(n.children)
      if (n.type === 'link' || n.type === 'autolink') {
        const f = (n.fields || {}) as { url?: string }
        let url = rewrite((f.url || '').trim())
        const internal = url.startsWith('/') && !url.startsWith('//')
        if (!internal && !/^(https?:\/\/[^\s]+|mailto:[^\s]+|tel:[^\s]+)$/.test(url)) return n.children || []
        n.fields = { ...f, url, linkType: 'custom', newTab: !internal }
      }
      return [n]
    })
  state.root.children = fixLinks(walk(state.root.children))
  return state
}

export function firstParagraph(html: string, max = 200): string {
  const dom = new JSDOM(`<body>${html}</body>`)
  for (const p of Array.from(dom.window.document.querySelectorAll('p'))) {
    const t = (p.textContent || '').replace(/\s+/g, ' ').trim()
    if (t.length > 40 && !t.startsWith('[[MEDIA')) return t.length > max ? t.slice(0, max - 1).replace(/\s+\S*$/, '') + '…' : t
  }
  return ''
}

export const textLength = (html: string) => new JSDOM(`<body>${html}</body>`).window.document.body.textContent?.trim().length || 0
