import { NextResponse, type NextRequest } from 'next/server'

/**
 * English lives at the root (/trademark-mongolia/), Mongolian under /mn/.
 * Internally every public page is served from app/(frontend)/[lang], so root URLs are rewritten to /en/...
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    const url = req.nextUrl.clone()
    url.pathname = pathname.slice(3) || '/'
    return NextResponse.redirect(url, 301)
  }
  if (!pathname.endsWith('/')) {
    const url = req.nextUrl.clone()
    url.pathname = pathname + '/'
    return NextResponse.redirect(url, 301)
  }
  if (pathname.startsWith('/mn/')) return NextResponse.next()
  const url = req.nextUrl.clone()
  url.pathname = `/en${pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: [
    '/((?!admin|api|_next|next|fonts|favicon|wp-content|sitemap|robots|feed|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|woff2|txt|xml|pdf|js|css|map)$).*)',
  ],
}
