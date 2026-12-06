import { findRedirect } from '@/lib/data'

/** Old WordPress media URLs (/wp-content/uploads/...) forward permanently to the new files. */
export async function GET(req: Request) {
  const { pathname } = new URL(req.url)
  const to = await findRedirect(pathname)
  if (to) return Response.redirect(new URL(to, req.url), 301)
  return new Response('Not found', { status: 404 })
}
