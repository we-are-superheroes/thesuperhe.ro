import { geocode } from '@/lib/geocode'
import { isSupportedLocale } from '@/lib/locale-shared'
import { isValidLatLng } from '@/lib/places-shared'
import { rateLimit } from '@/lib/rate-limit'

/* ================================================================
   GET /api/geocode?q=&lang=&near= — the matching places that drop
   down under the map's "where" field while the visitor types.

   Built to answer fast:
   - It runs at the edge, close to the visitor (and so, for European
     visitors, close to the geocoder) instead of in the app's one
     home region.
   - The answer depends only on the URL, so the CDN keeps it: the
     same letters typed by anyone else are answered without running
     this code or asking the geocoder at all. That is also why the
     language and the rough map position come in the URL and not
     from cookies, and why this is a GET and not a server action.

   Public and signed-out, so it is rate-limited per client IP. Only
   answers that are not already cached count against the limit.
   ================================================================ */

export const runtime = 'edge'

/** A day in the browser; a week at the CDN, refreshed in the background after that. */
const CACHE_OK = 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000'
const NO_STORE = 'no-store'

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const q = (params.get('q') ?? '').trim()
  if (q.length < 2 || q.length > 200) {
    return Response.json({ hits: [] }, { headers: { 'Cache-Control': CACHE_OK } })
  }

  const ip = (
    request.headers.get('x-forwarded-for')?.split(',')[0] ??
    request.headers.get('x-real-ip') ??
    'unknown'
  ).trim()
  const limited = rateLimit(`geocode-suggest:${ip}`, 90, 60_000)
  if (!limited.ok) {
    return Response.json(
      { hits: null },
      {
        status: 429,
        headers: { 'Cache-Control': NO_STORE, 'Retry-After': String(limited.retryAfterSec) },
      },
    )
  }

  const lang = params.get('lang') ?? ''
  const [lat, lng] = (params.get('near') ?? '').split(',').map(Number)
  const hits = await geocode(q, {
    locale: isSupportedLocale(lang) ? lang : undefined,
    near: isValidLatLng(lat, lng) ? { lat, lng } : undefined,
    asYouType: true,
  })
  // null = the geocoder did not answer. Never cached, so the next try asks again.
  if (hits === null) {
    return Response.json({ hits: null }, { status: 503, headers: { 'Cache-Control': NO_STORE } })
  }
  return Response.json({ hits }, { headers: { 'Cache-Control': CACHE_OK } })
}
