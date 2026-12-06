/**
 * One-off migration from the WordPress export in ./migration into Payload.
 * Run: MEDIA_DIR=/path/to/media_files pnpm payload run src/seed/import.ts
 * Safe to re-run: it clears the collections it fills.
 */
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { JSDOM } from 'jsdom'
import { getPayload, type Payload } from 'payload'
import config from '@payload-config'
import { editorConfigFactory } from '@payloadcms/richtext-lexical'
import { baseMediaUrl, cleanHTML, firstParagraph, htmlToLexical, normalizeMediaUrl, sentenceCase, textLength } from './html'
import { slugify } from './translit'
import { CATEGORIES, MN_TITLES, NAV, PAGE_HEADINGS, PRACTICE } from './content'

/* eslint-disable @typescript-eslint/no-explicit-any */
const MIG = path.resolve(process.cwd(), 'migration')
const MEDIA_DIR = process.env.MEDIA_DIR || path.resolve(process.cwd(), 'migration/media_files')
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(MIG, f), 'utf8'))
const decode = (s: string) => {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}
const pathOf = (u: string) => {
  const p = new URL(u).pathname
  return decode(p.endsWith('/') || /\.[a-z0-9]{2,5}$/i.test(p) ? p : p + '/')
}
const rel = (u?: string) => (u || '').replace(/^https?:\/\/[^/]+/, '')
const entities = (s: string) => new JSDOM(`<body>${s}</body>`).window.document.body.textContent || ''
const cyr = (s: string) => (s.match(/[а-яөүё]/gi) || []).length
const lat = (s: string) => (s.match(/[a-z]/gi) || []).length

function withIds(target: any, source: any): any {
  if (Array.isArray(target) && Array.isArray(source)) return target.map((t, i) => withIds(t, source[i]))
  if (target && typeof target === 'object' && source && typeof source === 'object' && !target.root) {
    const out: any = { ...target }
    if (source.id && !('id' in target)) out.id = source.id
    for (const k of Object.keys(target)) out[k] = withIds(target[k], source[k])
    return out
  }
  return target
}

async function clear(payload: Payload) {
  for (const c of ['redirects', 'posts', 'pages', 'categories', 'consultation-types', 'media'] as const) {
    await payload.delete({ collection: c as any, where: { id: { exists: true } }, overrideAccess: true, context: { skipRevalidate: true } })
  }
}

async function main() {
  const payload = await getPayload({ config })
  const editorConfig = await editorConfigFactory.default({ config: payload.config })
  const linkMap = new Map<string, string>()
  const rewrite = (url: string) => {
    const m = url.match(/^(?:https?:\/\/(?:www\.)?dooreed\.com)?(\/[^#?]*)?/)
    if (!m || (!url.startsWith('/') && !/dooreed\.com/.test(url))) return url
    let p = decode(m[1] || '/')
    if (p.startsWith('/wp-content/uploads/')) {
      const doc = byUrl.get('https://dooreed.com' + encodeURI(p)) || byUrl.get('https://dooreed.com' + p)
      return rel(doc?.url) || p
    }
    if (!p.endsWith('/') && !/\.[a-z0-9]{2,5}$/i.test(p)) p += '/'
    return linkMap.get(p) || linkMap.get(p.toLowerCase()) || p
  }
  const lex = (html: string) => htmlToLexical(html, editorConfig, rewrite) as any
  const ctx = { skipRevalidate: true }
  console.log('Clearing old data…')
  await clear(payload)

  /* ---------- Owner account ---------- */
  const ownerEmail = process.env.OWNER_EMAIL || 'ip@dooreed.com'
  const existing = await payload.find({ collection: 'users', where: { email: { equals: ownerEmail } }, limit: 1 })
  if (!existing.docs.length) {
    const password = process.env.OWNER_PASSWORD || crypto.randomBytes(9).toString('base64url')
    await payload.create({ collection: 'users', data: { email: ownerEmail, password, name: 'Duurenjargal Sukhbat', role: 'owner' } as any })
    fs.writeFileSync(path.resolve(process.cwd(), '.owner-credentials'), `${ownerEmail}\n${password}\n`)
    console.log(`Owner account created: ${ownerEmail} (password in .owner-credentials)`)
  }

  /* ---------- Media ---------- */
  const mediaJson: any[] = read('media.json')
  const urlMap: Record<string, string> = read('media_url_map.json')
  const byWpId = new Map<number, any>()
  const byUrl = new Map<string, any>()
  const extraMedia: { url: string; doc: any }[] = []
  console.log(`Importing ${mediaJson.length} media files…`)
  for (const m of mediaJson) {
    const src = normalizeMediaUrl(m.source_url)
    const local = urlMap[m.source_url] || urlMap[src]
    const file = local ? path.join(MEDIA_DIR, local) : ''
    if (!file || !fs.existsSync(file)) {
      console.warn('  missing file', m.source_url)
      continue
    }
    const alt = entities(m.alt_text || '') || sentenceCase(entities(m.title?.rendered || '').replace(/[-_]+/g, ' ')).slice(0, 140)
    try {
      const doc = await payload.create({ collection: 'media', data: { alt }, filePath: file, overrideAccess: true, context: ctx })
      byWpId.set(m.id, doc)
      byUrl.set(baseMediaUrl(src), doc)
      byUrl.set(src, doc)
      for (const s of Object.values<any>(m.media_details?.sizes || {})) if (s?.source_url) byUrl.set(normalizeMediaUrl(s.source_url), doc)
    } catch (e) {
      console.warn('  failed', m.source_url, (e as Error).message)
    }
  }
  // Files used in articles but missing from the WordPress media library (e.g. tariff PDFs)
  for (const [u, local] of Object.entries(urlMap)) {
    if (byUrl.has(normalizeMediaUrl(u)) || byUrl.has(baseMediaUrl(u))) continue
    const file = path.join(MEDIA_DIR, local)
    if (!fs.existsSync(file)) continue
    try {
      const doc = await payload.create({ collection: 'media', data: { alt: path.basename(local).replace(/^\d{4}__\d{2}__/, '').replace(/\.[a-z]+$/i, '').replace(/[-_]+/g, ' ') }, filePath: file, overrideAccess: true, context: ctx })
      byUrl.set(normalizeMediaUrl(u), doc)
      extraMedia.push({ url: normalizeMediaUrl(u), doc })
    } catch (e) {
      console.warn('  failed', u, (e as Error).message)
    }
  }
  const lookup = (u: string) => {
    const n = normalizeMediaUrl(u)
    return (byUrl.get(n) || byUrl.get(baseMediaUrl(n)))?.id
  }
  const mediaBySlug = (slug: string) => {
    const m = mediaJson.find((x) => x.slug === slug)
    return m ? byWpId.get(m.id)?.id : undefined
  }

  /* ---------- Categories ---------- */
  const wpCats: any[] = read('categories.json')
  const catIds: Record<string, any> = {}
  for (const c of CATEGORIES) {
    const wp = wpCats.find((x) => x.slug === c.slug)
    const doc = await payload.create({
      collection: 'categories',
      locale: 'en',
      data: { title: c.en, slug: c.slug, description: wp ? entities(wp.description) : '' },
      context: ctx,
    })
    await payload.update({ collection: 'categories', id: doc.id, locale: 'mn', data: { title: c.mn }, context: ctx })
    catIds[c.slug] = doc.id
  }
  const wpCatSlug = new Map(wpCats.map((c) => [c.id, c.slug]))
  const wpTags: any[] = read('tags.json')
  const wpTagName = new Map(wpTags.map((t) => [t.id, entities(t.name)]))

  /* ---------- Posts ---------- */
  const posts: any[] = read('posts.json')
  const postNewPath = new Map<number, string>()
  const usedSlugs = new Set<string>()
  // Pre-pass: work out every post's new address so internal links can point straight to it.
  linkMap.set('/ip-protection-mongolia/', '/ip-services-mongolia/')
  linkMap.set('/what-we-do/', '/ip-services-mongolia/')
  linkMap.set('/ip-blog-news/', '/ip-news-insights/')
  {
    const seen = new Set<string>()
    for (const p of posts) {
      const t = entities(p.title.rendered).trim()
      let sl = /^[a-z0-9-]+$/.test(p.slug) ? p.slug : slugify(t) || `article-${p.id}`
      while (seen.has(sl)) sl += '-2'
      seen.add(sl)
      const text = new JSDOM(`<body>${p.content.rendered}</body>`).window.document.body.textContent || ''
      const hasEn = /read in english|монгол хэлээр унших/i.test(text) || lat(text) > cyr(text)
      linkMap.set(pathOf(p.link), hasEn ? `/ip-news-insights/${sl}/` : `/mn/ip-news-insights/${sl}/`)
    }
  }
  console.log(`Importing ${posts.length} posts…`)
  for (const p of posts) {
    const wpTitle = entities(p.title.rendered).trim()
    const dom = new JSDOM(`<body>${p.content.rendered}</body>`)
    const body = dom.window.document.body
    let langPanel: { lang: 'en' | 'mn'; html: string } | null = null
    for (const item of Array.from(body.querySelectorAll('.wp-block-accordion-item'))) {
      const title = (item.querySelector('.wp-block-accordion-heading__toggle-title')?.textContent || '').trim().toLowerCase()
      if (/монгол хэлээр унших|read in english/.test(title)) {
        const panel = item.querySelector('.wp-block-accordion-panel')
        langPanel = { lang: title.includes('english') ? 'en' : 'mn', html: panel?.innerHTML || '' }
        const acc = item.closest('.wp-block-accordion')
        if (acc && acc.querySelectorAll('.wp-block-accordion-item').length === 1) acc.remove()
        else item.remove()
        break
      }
    }
    const mainHtml = body.innerHTML
    const mainText = body.textContent || ''
    const mainLang: 'en' | 'mn' = langPanel ? (langPanel.lang === 'mn' ? 'en' : 'mn') : cyr(mainText) > lat(mainText) ? 'mn' : 'en'
    const html: Record<string, string> = { [mainLang]: cleanHTML(mainHtml, lookup) }
    if (langPanel) html[langPanel.lang] = cleanHTML(langPanel.html, lookup)
    const languages = (['en', 'mn'] as const).filter((l) => html[l] && textLength(html[l]) > 30)

    const asciiSlug = /^[a-z0-9-]+$/.test(p.slug) ? p.slug : ''
    const titleIsEnglish = lat(wpTitle) > cyr(wpTitle)
    let slug = asciiSlug || slugify(titleIsEnglish ? wpTitle : wpTitle)
    if (!slug) slug = `article-${p.id}`
    while (usedSlugs.has(slug)) slug += '-2'
    usedSlugs.add(slug)

    const titles: Record<string, string> = {}
    if (titleIsEnglish) {
      titles.en = wpTitle.charAt(0).toUpperCase() + wpTitle.slice(1)
      titles.mn = MN_TITLES[slug] || ''
    } else titles.mn = wpTitle
    if (languages.includes('en') && !titles.en) titles.en = wpTitle
    if (languages.includes('mn') && !titles.mn) titles.mn = wpTitle

    const tags = (p.tags || []).map((id: number) => wpTagName.get(id)).filter(Boolean)
    const categories = (p.categories || []).map((id: number) => catIds[wpCatSlug.get(id) as string]).filter(Boolean)
    const first = languages[0]
    const doc = await payload.create({
      collection: 'posts',
      locale: first,
      draft: false,
      data: {
        title: titles[first],
        slug,
        languages: [...languages],
        publishedAt: new Date(p.date_gmt + 'Z').toISOString(),
        categories,
        tags,
        excerpt: firstParagraph(html[first], 180),
        featuredImage: byWpId.get(p.featured_media)?.id,
        content: lex(html[first]),
        _status: 'published',
      } as any,
      context: ctx,
    })
    for (const l of languages.slice(1)) {
      await payload.update({
        collection: 'posts',
        id: doc.id,
        locale: l,
        data: { title: titles[l], excerpt: firstParagraph(html[l], 180), content: lex(html[l]), _status: 'published' } as any,
        context: ctx,
      })
    }
    postNewPath.set(p.id, languages.includes('en') ? `/ip-news-insights/${slug}/` : `/mn/ip-news-insights/${slug}/`)
    linkMap.set(pathOf(p.link), postNewPath.get(p.id)!)
    console.log(`  ${languages.join('+').padEnd(5)} ${slug}`)
  }

  /* ---------- Pages ---------- */
  const wpPages: any[] = read('pages.json')
  const pageHtml = (slug: string) => wpPages.find((x) => x.slug === slug)?.content.rendered || ''
  const cta = {
    blockType: 'cta',
    heading: 'We would be pleased to assist you.',
    text: 'Tell us briefly about your trademark, invention or design, and we will advise on the next steps.',
    primary: { label: 'Book a consultation', href: '/book-consultation/' },
    secondary: { label: 'Send a message', href: '/contact/' },
  }
  const ctaMn = {
    blockType: 'cta',
    heading: 'Бид танд туслахад бэлэн байна.',
    text: 'Барааны тэмдэг, шинэ бүтээл эсвэл загварынхаа талаар товч мэдээлэл өгвөл бид дараагийн алхмыг зөвлөнө.',
    primary: { label: 'Зөвлөгөө товлох', href: '/book-consultation/' },
    secondary: { label: 'Захидал илгээх', href: '/contact/' },
  }

  /** Split a cleaned page: the first paragraph becomes the hero intro, the rest the body. Leading duplicate H1/H2 removed. */
  function splitPage(html: string) {
    const d = new JSDOM(`<body>${html}</body>`).window.document.body
    while (d.firstElementChild && /^H[1-4]$/.test(d.firstElementChild.tagName) && !/^\d/.test(d.firstElementChild.textContent || '')) d.firstElementChild.remove()
    let intro = ''
    const firstP = d.firstElementChild
    if (firstP?.tagName === 'P' && !(firstP.textContent || '').startsWith('[[MEDIA')) {
      intro = (firstP.textContent || '').trim()
      firstP.remove()
    }
    return { intro, body: d.innerHTML }
  }

  const crawled = fs.readFileSync(path.join(MIG, 'crawled_pages.csv'), 'utf8')
  const metaFor = (url: string) => {
    const line = crawled.split('\n').find((l) => l.startsWith(url + ','))
    if (!line) return {}
    const m = line.match(/^[^,]*,[^,]*,\d+,[^,]*,("(?:[^"]|"")*"|[^,]*),("(?:[^"]|"")*"|[^,]*)/)
    const un = (s?: string) => (s || '').replace(/^"|"$/g, '').replace(/""/g, '"')
    return m ? { title: un(m[1]).replace(/\s*\|\s*dooreed$/i, ' | DOOREED'), description: un(m[2]) } : {}
  }

  async function createPage(o: { slug: string; title: string; languages: string[]; layout: any[]; mn?: { title: string; layout: any[] }; status?: 'published' | 'draft'; meta?: any }) {
    const doc = await payload.create({
      collection: 'pages',
      locale: 'en',
      draft: o.status === 'draft',
      data: { title: o.title, slug: o.slug, languages: o.languages, layout: o.layout, meta: o.meta, _status: o.status || 'published' } as any,
      context: ctx,
    })
    if (o.mn) {
      await payload.update({
        collection: 'pages',
        id: doc.id,
        locale: 'mn',
        draft: o.status === 'draft',
        data: { title: o.mn.title, layout: withIds(o.mn.layout, doc.layout), _status: o.status || 'published' } as any,
        context: ctx,
      })
    }
    console.log(`  page ${o.slug}`)
    return doc
  }

  console.log('Creating pages…')
  const services = ['trademark-mongolia', 'trademark-services-mongolia', 'patent-utility-model-mongolia', 'invention-patent-mongolia', 'utility-model-mongolia', 'industrial-design-mongolia', 'ip-strategy-mongolia']
  const titleFromMeta = (s: string) => (metaFor(`https://dooreed.com/${s}/`).title || s).replace(/\s*\|\s*DOOREED$/i, '')
  for (const s of services) {
    const { intro, body } = splitPage(cleanHTML(pageHtml(s), lookup))
    const meta = metaFor(`https://dooreed.com/${s}/`)
    await createPage({
      slug: s,
      title: titleFromMeta(s),
      languages: ['en'],
      meta: { title: meta.title, description: meta.description },
      layout: [
        { blockType: 'hero', variant: 'compact', eyebrow: PAGE_HEADINGS[s].eyebrow, heading: PAGE_HEADINGS[s].heading, intro, primary: { label: 'Book a consultation', href: '/book-consultation/' } },
        { blockType: 'content', body: lex(body) },
        cta,
      ],
    })
  }

  // Services overview: absorbs /ip-protection-mongolia/
  {
    const prot = splitPage(cleanHTML(pageHtml('ip-protection-mongolia'), lookup))
    const meta = metaFor('https://dooreed.com/ip-services-mongolia/')
    await createPage({
      slug: 'ip-services-mongolia',
      title: 'IP Services in Mongolia',
      languages: ['en'],
      meta: { title: meta.title, description: meta.description },
      layout: [
        { blockType: 'hero', variant: 'compact', eyebrow: 'Services', heading: PAGE_HEADINGS['ip-services-mongolia'].heading, intro: prot.intro, primary: { label: 'Book a consultation', href: '/book-consultation/' } },
        { blockType: 'practiceGrid', heading: 'Practice areas', items: PRACTICE.map((p) => ({ title: p.en[0], text: p.en[1], href: p.href })) },
        { blockType: 'content', heading: 'What we do', body: lex(prot.body) },
        cta,
      ],
    })
  }

  // About
  const founderImg = mediaBySlug('duurenjargal-sukhbat-founder-dooreed') || mediaBySlug('duurenjargal-no-bg')
  const aboutClean = cleanHTML(pageHtml('about-dooreed'), lookup)
  const [aboutMain, founderPart = ''] = aboutClean.split(/<h[2-4]>Founder[^<]*<\/h[2-4]>/i)
  const founderBio = founderPart.replace(/<h[2-4]>Duurenjargal[^<]*<\/h[2-4]>/i, '').replace(/<p>\[\[MEDIA:[^\]]+\]\]<\/p>/g, '')
  {
    const { intro, body } = splitPage(aboutMain.replace(/<p>\[\[MEDIA:[^\]]+\]\]<\/p>/g, ''))
    const meta = metaFor('https://dooreed.com/about-dooreed/')
    await createPage({
      slug: 'about-dooreed',
      title: 'About DOOREED',
      languages: ['en'],
      meta: { title: meta.title, description: meta.description },
      layout: [
        { blockType: 'hero', variant: 'compact', eyebrow: 'About the firm', heading: PAGE_HEADINGS['about-dooreed'].heading, intro },
        { blockType: 'content', body: lex(body) },
        { blockType: 'profile', heading: 'Founder', name: 'Duurenjargal Sukhbat', role: 'Founder & Licensed Intellectual Property Agent', bio: lex(founderBio), image: founderImg, link: { label: 'Book a consultation', href: '/book-consultation/' } },
        cta,
      ],
    })
  }

  // Home
  const shortBio = `<p>Duurenjargal Sukhbat is a licensed intellectual property agent in Mongolia with 13 years of experience in domestic and international IP practice. She previously served as Head of the Patent, Trademark and Geographical Indications Department at the Mongolian National Chamber of Commerce and Industry, and as Executive Director of the Mongolian Association of Intellectual Property Agents.</p>`
  const shortBioMn = `<p>Сүхбатын Дүүрэнжаргал нь Монгол Улсын оюуны өмчийн итгэмжлэгдсэн төлөөлөгч бөгөөд дотоод болон олон улсын оюуны өмчийн чиглэлээр 13 жил ажилласан туршлагатай. Тэрээр Монголын Үндэсний Худалдаа Аж Үйлдвэрийн Танхимын Патент, барааны тэмдэг, газар зүйн заалтын хэлтсийн дарга, Монголын Оюуны өмчийн төлөөлөгчдийн холбооны гүйцэтгэх захирлаар ажиллаж байсан.</p>`
  const homeEn = [
    {
      blockType: 'hero',
      variant: 'large',
      eyebrow: 'Intellectual property · Mongolia',
      heading: 'Protecting intellectual property in Mongolia, with care and precision.',
      intro: 'DOOREED is a specialised intellectual property firm. We assist businesses, innovators and international IP firms with trademarks, patents, industrial designs and copyright, from the first search to enforcement.',
      primary: { label: 'Request a consultation', href: '/book-consultation/' },
      secondary: { label: 'Our services', href: '/ip-services-mongolia/' },
    },
    { blockType: 'practiceGrid', heading: 'Practice areas', items: PRACTICE.map((p) => ({ title: p.en[0], text: p.en[1], href: p.href })) },
    {
      blockType: 'facts',
      heading: 'Why clients instruct DOOREED',
      intro: 'Local knowledge of the Mongolian IP system, combined with international experience and clear communication in English and Mongolian.',
      items: [
        { value: '13 years', label: 'of professional experience in Mongolian and international IP practice' },
        { value: 'Licensed', label: 'intellectual property agent before the IP Office of Mongolia' },
        { value: '2018', label: 'founded, first as a platform for IP knowledge, then as a specialised practice' },
        { value: 'EN · MN', label: 'advice and correspondence in English and Mongolian' },
      ],
    },
    { blockType: 'profile', heading: 'Founder', name: 'Duurenjargal Sukhbat', role: 'Founder & Licensed Intellectual Property Agent', bio: lex(shortBio), image: founderImg, link: { label: 'About the firm', href: '/about-dooreed/' } },
    {
      blockType: 'steps',
      heading: 'How to instruct us',
      steps: [
        { title: 'Request a consultation', text: 'Book a time online or write to ip@dooreed.com with a short description of your matter.' },
        { title: 'Receive our advice', text: 'We review the matter and explain the available options, the procedure and the next steps.' },
        { title: 'We act on your behalf', text: 'We prepare and file, represent you before the IP Office of Mongolia and report on progress.' },
      ],
    },
    { blockType: 'latestInsights', heading: 'Latest insights', count: 3 },
    cta,
  ]
  const homeMn = [
    {
      blockType: 'hero',
      eyebrow: 'Оюуны өмч · Монгол Улс',
      heading: 'Таны оюуны өмчийг Монгол Улсад нарийвчлалтай, найдвартай хамгаална.',
      intro: 'DOOREED нь оюуны өмчийн чиглэлээр мэргэшсэн компани юм. Бид аж ахуйн нэгж, шинийг санаачлагчид болон гадаадын оюуны өмчийн компаниудад барааны тэмдэг, патент, бүтээгдэхүүний загвар, зохиогчийн эрхийн асуудлаар урьдчилсан хайлтаас эрх хамгаалал хүртэл туслалцаа үзүүлдэг.',
      primary: { label: 'Зөвлөгөө авах', href: '/book-consultation/' },
      secondary: { label: 'Үйлчилгээ', href: '/ip-services-mongolia/' },
    },
    { blockType: 'practiceGrid', heading: 'Үйл ажиллагааны чиглэл', items: PRACTICE.map((p) => ({ title: p.mn[0], text: p.mn[1] })) },
    {
      blockType: 'facts',
      heading: 'Яагаад DOOREED гэж',
      intro: 'Монгол Улсын оюуны өмчийн тогтолцооны гүнзгий мэдлэг, олон улсын туршлага, англи болон монгол хэлээр ойлгомжтой харилцаа.',
      items: [
        { value: '13 жил', label: 'дотоод болон олон улсын оюуны өмчийн мэргэжлийн туршлага' },
        { value: 'Итгэмжлэгдсэн', label: 'Оюуны өмчийн газарт төлөөлөх эрхтэй төлөөлөгч' },
        { value: '2018', label: 'оюуны өмчийн мэдлэг түгээх санаачилгаар үүсч, мэргэшсэн компани болсон' },
        { value: 'EN · MN', label: 'англи, монгол хэлээр зөвлөгөө өгч, харилцана' },
      ],
    },
    { blockType: 'profile', heading: 'Үүсгэн байгуулагч', name: 'Сүхбатын Дүүрэнжаргал', role: 'Үүсгэн байгуулагч, оюуны өмчийн итгэмжлэгдсэн төлөөлөгч', bio: lex(shortBioMn), link: { label: 'Бидний тухай', href: '/about-dooreed/' } },
    {
      blockType: 'steps',
      heading: 'Хэрхэн хамтран ажиллах вэ',
      steps: [
        { title: 'Зөвлөгөө товлох', text: 'Онлайнаар цаг захиалах эсвэл ip@dooreed.com хаягаар асуудлаа товч бичиж илгээнэ үү.' },
        { title: 'Зөвлөгөө авах', text: 'Бид таны асуудлыг судалж, боломжит хувилбар, журам, дараагийн алхмыг тайлбарлана.' },
        { title: 'Таны өмнөөс ажиллана', text: 'Мэдүүлэг бэлтгэж гаргах, Оюуны өмчийн газарт төлөөлөх, явцыг тогтмол мэдээлэх.' },
      ],
    },
    { blockType: 'latestInsights', heading: 'Сүүлийн нийтлэлүүд' },
    ctaMn,
  ]
  const homeMeta = metaFor('https://dooreed.com/')
  await createPage({
    slug: 'home',
    title: 'Home',
    languages: ['en', 'mn'],
    meta: { title: homeMeta.title || 'Intellectual Property Services in Mongolia | DOOREED', description: homeMeta.description },
    layout: homeEn,
    mn: { title: 'Нүүр', layout: homeMn },
  })

  // Insights hub
  await createPage({
    slug: 'ip-news-insights',
    title: 'Insights',
    languages: ['en', 'mn'],
    meta: { title: 'Intellectual Property News & Insights | DOOREED', description: metaFor('https://dooreed.com/ip-news-insights/').description },
    layout: [{ blockType: 'hero', variant: 'compact', heading: 'Intellectual property news and insights', intro: 'Practical guidance, legal updates and news on trademarks, patents, designs and copyright in Mongolia and internationally.' }],
    mn: { title: 'Нийтлэл', layout: [{ blockType: 'hero', heading: 'Оюуны өмчийн мэдээ, нийтлэл', intro: 'Монгол Улс болон олон улсын барааны тэмдэг, патент, загвар, зохиогчийн эрхийн талаарх зөвлөмж, хууль эрх зүйн шинэчлэл, мэдээ.' }] },
  })

  // Contact
  await createPage({
    slug: 'contact',
    title: 'Contact',
    languages: ['en', 'mn'],
    meta: { title: 'Contact DOOREED | Intellectual Property Firm in Mongolia', description: 'Contact DOOREED for trademark, patent, industrial design and copyright matters in Mongolia. We correspond in English and Mongolian.' },
    layout: [
      { blockType: 'hero', variant: 'compact', eyebrow: 'Contact', heading: 'We would be pleased to hear from you.', intro: 'For new matters, instructions from IP firms or general questions, please write to ip@dooreed.com or use the form below.', primary: { label: 'Book a consultation', href: '/book-consultation/' } },
      { blockType: 'contactForm', heading: 'Send a message', intro: 'Please include the marks, applications or countries concerned, if any.' },
    ],
    mn: {
      title: 'Холбоо барих',
      layout: [
        { blockType: 'hero', eyebrow: 'Холбоо барих', heading: 'Бидэнтэй холбогдоно уу.', intro: 'Шинэ асуудал, гадаадын компаниудын захиалга болон бусад асуултаар ip@dooreed.com хаягаар бичих эсвэл доорх маягтыг ашиглана уу.', primary: { label: 'Зөвлөгөө товлох', href: '/book-consultation/' } },
        { blockType: 'contactForm', heading: 'Захидал илгээх', intro: 'Холбогдох барааны тэмдэг, мэдүүлэг, улс орны мэдээллийг дурдана уу.' },
      ],
    },
  })

  // Booking
  await createPage({
    slug: 'book-consultation',
    title: 'Book a consultation',
    languages: ['en', 'mn'],
    meta: { title: 'Book an IP Consultation in Mongolia | DOOREED', description: 'Book a consultation with a licensed intellectual property agent in Mongolia. Choose a time that suits you; times are shown in your own time zone.' },
    layout: [
      { blockType: 'hero', variant: 'compact', eyebrow: 'Appointments', heading: 'Book a consultation', intro: 'Choose the type of consultation and a time that suits you. Times are shown in your own time zone.' },
      { blockType: 'booking' },
      {
        blockType: 'faq',
        heading: 'Before your consultation',
        items: [
          { question: 'What should I prepare?', answer: 'A short description of the matter, the names, marks or inventions involved, and any official letters or decisions you have received.' },
          { question: 'None of the times suit me. What can I do?', answer: 'Please write to ip@dooreed.com with a few times that suit you and we will propose an alternative.' },
          { question: 'In which language is the consultation held?', answer: 'Consultations are held in English or Mongolian.' },
        ],
      },
    ],
    mn: {
      title: 'Зөвлөгөө товлох',
      layout: [
        { blockType: 'hero', eyebrow: 'Цаг захиалга', heading: 'Зөвлөгөө товлох', intro: 'Зөвлөгөөний төрөл болон танд тохирох цагийг сонгоно уу. Цагийг таны цагийн бүсээр харуулна.' },
        { blockType: 'booking' },
        {
          blockType: 'faq',
          heading: 'Зөвлөгөөний өмнө',
          items: [
            { question: 'Юу бэлтгэх вэ?', answer: 'Асуудлын товч тайлбар, холбогдох нэр, барааны тэмдэг эсвэл шинэ бүтээл, хүлээн авсан албан бичиг, шийдвэр.' },
            { question: 'Тохирох цаг алга бол яах вэ?', answer: 'ip@dooreed.com хаягаар танд тохирох хэдэн цагийг бичиж илгээвэл бид өөр цаг санал болгоно.' },
            { question: 'Зөвлөгөө ямар хэлээр явагдах вэ?', answer: 'Англи эсвэл монгол хэлээр.' },
          ],
        },
      ],
    },
  })

  // New pages, saved as drafts for the owner to complete
  await createPage({
    slug: 'copyright-mongolia',
    title: 'Copyright & Related Rights',
    languages: ['en'],
    status: 'draft',
    layout: [
      { blockType: 'hero', variant: 'compact', eyebrow: 'Copyright', heading: 'Copyright and related rights in Mongolia', intro: 'Advice on the protection, licensing and enforcement of creative works, music and related rights in Mongolia.' },
      { blockType: 'content', body: lex('<p>Draft: please describe the copyright services DOOREED offers (for example registration of works, licensing and tariff questions for music use, and infringement matters).</p>') },
      { blockType: 'latestInsights', heading: 'Related articles', count: 3 },
      cta,
    ],
  })
  await createPage({
    slug: 'privacy',
    title: 'Privacy notice',
    languages: ['en'],
    status: 'draft',
    layout: [
      { blockType: 'hero', variant: 'compact', heading: 'Privacy notice' },
      { blockType: 'content', body: lex('<p>Draft: the privacy notice should explain which personal data the website collects (contact and booking forms), why, how long it is kept and how to request deletion. Please have it reviewed before publishing.</p>') },
    ],
  })

  /* ---------- Settings, menus, booking ---------- */
  await payload.updateGlobal({
    slug: 'settings',
    locale: 'en',
    data: {
      firmName: 'DOOREED LLC',
      email: 'ip@dooreed.com',
      officeHours: 'Monday to Friday, 9:00 to 18:00 (Ulaanbaatar time)',
      linkedin: 'https://www.linkedin.com/company/dooreed-ip/',
      instagram: 'https://www.instagram.com/dooreed_ip/',
      facebook: 'https://www.facebook.com/dooreed',
      medium: 'https://dooreed.medium.com',
      defaultDescription: homeMeta.description || 'DOOREED provides professional intellectual property services in Mongolia.',
      noticeEnabled: false,
    } as any,
  })
  await payload.updateGlobal({
    slug: 'settings',
    locale: 'mn',
    data: { officeHours: 'Даваа-Баасан, 9:00-18:00 (Улаанбаатарын цаг)', defaultDescription: 'DOOREED нь Монгол Улсад оюуны өмчийн мэргэжлийн үйлчилгээ үзүүлдэг.' } as any,
  })
  const footerEn = [
    { title: 'Services', links: PRACTICE.map((p) => ({ label: p.en[0], href: p.href })) },
    { title: 'Firm', links: [['About', '/about-dooreed/'], ['Insights', '/ip-news-insights/'], ['Book a consultation', '/book-consultation/'], ['Contact', '/contact/']].map(([label, href]) => ({ label, href })) },
  ]
  const nav = await payload.updateGlobal({
    slug: 'navigation',
    locale: 'en',
    data: {
      header: NAV.en.map(([label, href]) => ({ label, href })),
      headerCta: { label: 'Request a consultation', href: '/book-consultation/' },
      footerColumns: footerEn,
      footerNote: 'Intellectual property services in Mongolia: trademarks, patents, utility models, industrial designs, copyright and IP strategy.',
    } as any,
  })
  await payload.updateGlobal({
    slug: 'navigation',
    locale: 'mn',
    data: withIds(
      {
        header: NAV.mn.map(([label, href]) => ({ label, href })),
        headerCta: { label: 'Зөвлөгөө авах', href: '/book-consultation/' },
        footerColumns: [
          { title: 'Үйлчилгээ', links: PRACTICE.map((p) => ({ label: p.mn[0], href: p.href })) },
          { title: 'Компани', links: [['Бидний тухай', '/about-dooreed/'], ['Нийтлэл', '/ip-news-insights/'], ['Зөвлөгөө товлох', '/book-consultation/'], ['Холбоо барих', '/contact/']].map(([label, href]) => ({ label, href })) },
        ],
        footerNote: 'Монгол Улс дахь оюуны өмчийн үйлчилгээ: барааны тэмдэг, патент, ашигтай загвар, бүтээгдэхүүний загвар, зохиогчийн эрх, стратеги.',
      },
      nav,
    ) as any,
  })
  for (const [i, ct] of [
    { en: ['Initial consultation', 'A first conversation about your trademark, patent, design or copyright matter.'], mn: ['Анхны зөвлөгөө', 'Барааны тэмдэг, патент, загвар, зохиогчийн эрхийн асуудлаар анхны уулзалт.'], d: 30, mode: 'video' },
    { en: ['Consultation by phone', 'A short call for a specific question.'], mn: ['Утсаар зөвлөгөө', 'Тодорхой асуултаар товч ярилцлага.'], d: 30, mode: 'phone' },
  ].entries()) {
    const doc = await payload.create({ collection: 'consultation-types', locale: 'en', data: { title: ct.en[0], description: ct.en[1], durationMinutes: ct.d, mode: ct.mode, active: true, order: i } as any })
    await payload.update({ collection: 'consultation-types', id: doc.id, locale: 'mn', data: { title: ct.mn[0], description: ct.mn[1] } as any })
  }
  await payload.updateGlobal({ slug: 'availability', data: {} as any })

  /* ---------- Redirect map ---------- */
  console.log('Building redirects…')
  const redirects = new Map<string, string>()
  const add = (from: string, to: string) => {
    if (from === to || from === '/') return
    if (!redirects.has(from)) redirects.set(from, to)
  }
  for (const p of posts) add(pathOf(p.link), postNewPath.get(p.id)!)
  add('/ip-protection-mongolia/', '/ip-services-mongolia/')
  add('/what-we-do/', '/ip-services-mongolia/')
  add('/ip-blog-news/', '/ip-news-insights/')
  add('/2025/11/16/front-page/', '/')
  add('/2026/01/05/index/', '/')
  add('/category/', '/ip-news-insights/')
  add('/tag/', '/ip-news-insights/')
  for (const c of wpCats) {
    const to = catIds[c.slug] ? `/ip-news-insights/${c.slug}/` : '/ip-news-insights/'
    add(`/category/${c.slug}/`, to)
    for (let n = 2; n <= 5; n++) add(`/category/${c.slug}/page/${n}/`, to)
  }
  for (const t of wpTags) {
    const counts: Record<string, number> = {}
    for (const p of posts.filter((x) => (x.tags || []).includes(t.id))) for (const c of p.categories || []) counts[wpCatSlug.get(c) as string] = (counts[wpCatSlug.get(c) as string] || 0) + 1
    const best = Object.entries(counts).filter(([s]) => catIds[s]).sort((a, b) => b[1] - a[1])[0]?.[0]
    const to = best ? `/ip-news-insights/${best}/` : '/ip-news-insights/'
    add(`/tag/${decode(t.slug)}/`, to)
    for (let n = 2; n <= 5; n++) add(`/tag/${decode(t.slug)}/page/${n}/`, to)
  }
  const wpPageById = new Map(wpPages.map((p) => [p.id, p]))
  for (const m of mediaJson) {
    const doc = byWpId.get(m.id)
    // attachment page -> the article or page that used it
    const parent = m.post ? postNewPath.get(m.post) || (wpPageById.get(m.post) ? `/${wpPageById.get(m.post).slug === 'ip-protection-mongolia' ? 'ip-services-mongolia' : wpPageById.get(m.post).slug}/` : '/') : '/'
    if (m.link) add(pathOf(m.link), parent)
    if (doc?.url) {
      add(pathOf(m.source_url), rel(doc.url))
      for (const s of Object.values<any>(m.media_details?.sizes || {})) if (s?.source_url) add(pathOf(s.source_url), rel(doc.sizes?.large?.url || doc.url))
    }
  }
  for (const x of extraMedia) if (x.doc?.url) add(pathOf(x.url), rel(x.doc.url))
  // any sitemap URL still unmapped and not a live page -> closest section
  const live = new Set(['/', ...services.map((s) => `/${s}/`), '/ip-services-mongolia/', '/about-dooreed/', '/ip-news-insights/'])
  for (const u of read('sitemap_urls.json') as string[]) {
    const p = pathOf(u)
    if (live.has(p) || redirects.has(p)) continue
    add(p, p.startsWith('/wp-content/') ? '/' : '/')
  }
  for (const [from, to] of redirects) {
    await payload.create({ collection: 'redirects', data: { from, to: { type: 'custom', url: to }, type: '301' } as any, overrideAccess: true, context: ctx })
  }
  const csv = ['old_url,new_url', ...Array.from(redirects).map(([f, t]) => `"https://dooreed.com${encodeURI(f)}","${t.startsWith('http') ? t : 'https://dooreed.com' + t}"`)].join('\n')
  fs.writeFileSync(path.join(MIG, 'redirect-map.csv'), csv)
  console.log(`Done. ${redirects.size} redirects, ${byWpId.size} media, ${posts.length} posts.`)
  process.exit(0)
}

try {
  await main()
} catch (e) {
  console.error(e, JSON.stringify((e as any)?.data?.errors, null, 1))
  process.exit(1)
}
