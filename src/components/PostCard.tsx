import React from 'react'
import Link from 'next/link'
import type { Locale } from '@/lib/site'
import { postPath } from '@/lib/site'
import { Img, type MediaDoc } from './Media'

export const fmtDate = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'mn' ? 'mn-MN' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Ulaanbaatar' }).format(new Date(iso))

type P = {
  title: string
  slug: string
  excerpt?: string | null
  publishedAt: string
  featuredImage?: MediaDoc | number | string | null
  categories?: ({ title?: string } | number | string)[] | null
}

export function PostCard({ post, locale, headingLevel = 3 }: { post: P; locale: Locale; headingLevel?: 2 | 3 }) {
  const cat = (post.categories || []).find((c) => typeof c === 'object') as { title?: string } | undefined
  const H = `h${headingLevel}` as 'h2' | 'h3'
  return (
    <Link href={postPath(locale, post.slug)} className="card">
      {post.featuredImage && typeof post.featuredImage === 'object' ? (
        <div className="card__img">
          <Img media={post.featuredImage} sizes="(max-width: 620px) 100vw, (max-width: 1000px) 50vw, 420px" />
        </div>
      ) : null}
      <div className="card__meta">
        <time dateTime={post.publishedAt}>{fmtDate(post.publishedAt, locale)}</time>
        {cat?.title ? <span>{cat.title}</span> : null}
      </div>
      <H>{post.title}</H>
      {post.excerpt ? <p>{post.excerpt.length > 180 ? post.excerpt.slice(0, 177).trimEnd() + '…' : post.excerpt}</p> : null}
    </Link>
  )
}
