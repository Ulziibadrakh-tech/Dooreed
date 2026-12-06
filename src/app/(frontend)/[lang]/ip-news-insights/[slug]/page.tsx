import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { categoryPath, isLocale, localePath, LOCALES, pagePath, postPath, SITE_URL, type Locale } from '@/lib/site'
import { findRedirect, getCategory, getPost, listPosts, payloadClient } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'
import { Shell } from '@/components/Shell'
import { PostCard, fmtDate } from '@/components/PostCard'
import { ArticleTools } from '@/components/fx/ArticleTools'
import { RichText } from '@/components/RichText'
import { Img } from '@/components/Media'
import { JsonLd } from '@/components/JsonLd'
import { breadcrumbSchema } from '@/lib/schema'
import { t } from '@/lib/i18n'
import { Filters, InsightsHeader, Pager } from '../page'

export const revalidate = 3600
type P = { params: Promise<{ lang: string; slug: string }>; searchParams: Promise<{ page?: string }> }

export async function generateStaticParams() {
  // An empty or unreachable database must not fail the build: pages then render on first visit.
  try {
    const payload = await payloadClient()
    const res = await payload.find({ collection: 'posts', where: { _status: { equals: 'published' } }, limit: 1000, depth: 0, select: { slug: true, languages: true } })
    return res.docs.flatMap((p) => ((p.languages as Locale[]) || []).filter((l) => LOCALES.includes(l)).map((lang) => ({ lang, slug: p.slug as string })))
  } catch (e) {
    console.warn('generateStaticParams: no content yet', (e as Error).message)
    return []
  }
}

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const { lang, slug } = await params
  if (!isLocale(lang)) return {}
  const post = await getPost(slug, lang)
  if (post && ((post.languages as string[]) || []).includes(lang)) {
    const langs = (post.languages as Locale[]) || []
    return buildMetadata({
      locale: lang,
      path: postPath(lang, slug),
      alternates: Object.fromEntries(langs.map((l) => [l, postPath(l, slug)])),
      title: `${post.title} | DOOREED`,
      description: post.excerpt as string,
      doc: post as never,
      image: post.featuredImage,
      type: 'article',
      publishedTime: post.publishedAt as string,
      modifiedTime: post.updatedAt as string,
    })
  }
  const cat = await getCategory(slug, lang)
  if (cat) {
    const n = Number((await searchParams).page || 1)
    const base = categoryPath(lang, slug)
    return buildMetadata({
      locale: lang,
      path: n > 1 ? `${base}?page=${n}` : base,
      alternates: { en: categoryPath('en', slug), mn: categoryPath('mn', slug) },
      title: `${cat.title} | DOOREED`,
      description: cat.description as string,
    })
  }
  return {}
}

export default async function PostOrCategory({ params, searchParams }: P) {
  const { lang, slug } = await params
  if (!isLocale(lang)) notFound()
  const d = t(lang)
  const post = await getPost(slug, lang)
  if (post) {
    const langs = (post.languages as Locale[]) || []
    if (!langs.includes(lang)) {
      if (langs.length) permanentRedirect(postPath(langs[0], slug))
      notFound()
    }
    const other: Locale = lang === 'en' ? 'mn' : 'en'
    const hasOther = langs.includes(other)
    const cats = ((post.categories as { id: string | number; title?: string; slug?: string }[]) || []).filter((c) => typeof c === 'object')
    const related = await listPosts(lang, { limit: 3, category: cats[0]?.id, exclude: post.id })
    const url = SITE_URL + postPath(lang, slug)
    const img = post.featuredImage as { url?: string; sizes?: { og?: { url?: string } } } | null
    return (
      <Shell locale={lang} altHref={hasOther ? postPath(other, slug) : localePath(other, 'ip-news-insights')}>
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: post.title,
            description: post.excerpt || undefined,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            inLanguage: lang,
            mainEntityOfPage: url,
            image: img?.url ? [SITE_URL + (img.sizes?.og?.url || img.url)] : undefined,
            author: { '@type': 'Person', '@id': `${SITE_URL}/about-dooreed/#founder`, name: 'Duurenjargal Sukhbat', url: `${SITE_URL}/about-dooreed/` },
            publisher: { '@id': `${SITE_URL}/#firm` },
          }}
        />
        <JsonLd
          data={breadcrumbSchema([
            { name: d.home, path: pagePath(lang, 'home') },
            { name: d.insights, path: localePath(lang, 'ip-news-insights') },
            { name: post.title as string, path: postPath(lang, slug) },
          ])}
        />
        <div className="readbar" aria-hidden="true"><span /></div>
        <article>
          <header className="article__head">
            <div className="wrap grid">
              <div style={{ gridColumn: '1 / -1' }}>
                <ol className="crumbs">
                  <li><Link href={pagePath(lang, 'home')}>{d.home}</Link></li>
                  <li><Link href={localePath(lang, 'ip-news-insights')}>{d.insights}</Link></li>
                  {cats[0]?.slug ? <li><Link href={categoryPath(lang, cats[0].slug)}>{cats[0].title}</Link></li> : null}
                </ol>
                <div className="article__meta">
                  <time dateTime={post.publishedAt as string}>{d.published} {fmtDate(post.publishedAt as string, lang)}</time>
                  <span>{d.by} Duurenjargal Sukhbat</span>
                </div>
                <h1 className="article__title">{post.title as string}</h1>
                {post.excerpt ? <p className="article__excerpt lead">{post.excerpt as string}</p> : null}
              </div>
            </div>
          </header>
          <div className="wrap grid">
            <aside className="article__aside">
              <ArticleTools label={d.onThisPage} />
            </aside>
            <div className="article__body">
              {post.featuredImage && typeof post.featuredImage === 'object' ? (
                <div className="article__image">
                  <Img media={post.featuredImage as never} priority sizes="(max-width: 900px) 100vw, 760px" />
                </div>
              ) : null}
              {hasOther ? (
                <p className="article__lang" lang={other}>
                  {t(other).alsoIn}{' '}
                  <Link href={postPath(other, slug)} hrefLang={other}>{t(other).readIn}</Link>
                </p>
              ) : null}
              <RichText data={post.content} />
              <aside className="author">
                <div>
                  <p><strong>Duurenjargal Sukhbat</strong></p>
                  <p>{lang === 'mn' ? 'Үүсгэн байгуулагч, оюуны өмчийн итгэмжлэгдсэн төлөөлөгч' : 'Founder & Licensed Intellectual Property Agent, DOOREED'}</p>
                  <p><Link href={pagePath(lang, 'about-dooreed')}>{lang === 'mn' ? 'Танилцуулга' : 'Profile'} →</Link></p>
                </div>
              </aside>
            </div>
          </div>
        </article>
        {related.docs.length ? (
          <section className="section" style={{ marginTop: 'var(--space-l)' }}>
            <div className="wrap">
              <h2 className="section__title">{d.related}</h2>
              <div className="cards">{related.docs.map((p) => <PostCard key={p.id} post={p as never} locale={lang} />)}</div>
            </div>
          </section>
        ) : null}
      </Shell>
    )
  }
  const cat = await getCategory(slug, lang)
  if (!cat) {
    const to = await findRedirect((lang === 'mn' ? '/mn' : '') + `/ip-news-insights/${slug}/`)
    if (to) permanentRedirect(to)
    notFound()
  }
  const page = Math.max(1, Number((await searchParams).page || 1))
  const posts = await listPosts(lang, { page, limit: 12, category: cat.id })
  const base = categoryPath(lang, slug)
  return (
    <Shell locale={lang} altHref={categoryPath(lang === 'en' ? 'mn' : 'en', slug)}>
      <InsightsHeader locale={lang} title={cat.title as string} intro={cat.description as string} />
      <section className="section">
        <div className="wrap">
          <Filters locale={lang} active={slug} />
          <div className="cards">{posts.docs.map((p) => <PostCard key={p.id} post={p as never} locale={lang} headingLevel={2} />)}</div>
          <Pager locale={lang} base={base} page={page} totalPages={posts.totalPages} />
        </div>
      </section>
    </Shell>
  )
}
