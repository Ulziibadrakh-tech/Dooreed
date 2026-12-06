import React from 'react'

type Size = { url?: string | null; width?: number | null; height?: number | null }
export type MediaDoc = {
  url?: string | null
  alt?: string | null
  width?: number | null
  height?: number | null
  focalX?: number | null
  focalY?: number | null
  sizes?: Record<string, Size | undefined> | null
}

export function Img({
  media,
  sizes = '100vw',
  priority = false,
  className,
}: {
  media: MediaDoc | number | string | null | undefined
  sizes?: string
  priority?: boolean
  className?: string
}) {
  if (!media || typeof media !== 'object' || !media.url) return null
  const srcSet = ['thumb', 'card', 'large']
    .map((k) => media.sizes?.[k])
    .filter((s): s is Size => Boolean(s?.url && s?.width))
    .map((s) => `${s.url} ${s.width}w`)
  if (media.width) srcSet.push(`${media.url} ${media.width}w`)
  const pos = media.focalX != null && media.focalY != null ? `${media.focalX}% ${media.focalY}%` : undefined
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={media.sizes?.large?.url || media.url}
      srcSet={srcSet.length ? srcSet.join(', ') : undefined}
      sizes={sizes}
      alt={media.alt || ''}
      width={media.width || undefined}
      height={media.height || undefined}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={className}
      style={pos ? { objectPosition: pos } : undefined}
    />
  )
}
