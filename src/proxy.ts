import { NextResponse, type NextRequest } from 'next/server'

/**
 * English lives at the root (/trademark-mongolia/), Mongolian under /mn/.
 * Internally every public page is served from app/(frontend)/[lang], so root URLs are rewritten to /en/...
 */
/**
 * Builds the Location with a plain URL. NextURL (req.nextUrl) formats paths using the trailingSlash setting and drops the
 * trailing slash, which on Vercel turned /about/ -> /about into a redirect loop.
 */
function redirectTo(req: NextRequest, path: string) {
  const target = path.endsWith('/') ? path : path + '/'
  // Absolute string URL: middleware rejects relative Location headers, and a string is not re-formatted by NextURL.
  return NextResponse.redirect(new URL(target + req.nextUrl.search, req.url).toString(), 301)
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    return redirectTo(req, pathname.slice(3) || '/')
  }
  if (!pathname.endsWith('/')) {
    return redirectTo(req, pathname + '/')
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
