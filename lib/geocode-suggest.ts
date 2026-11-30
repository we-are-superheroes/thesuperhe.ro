import type { GeocodeHit } from '@/lib/geocode'

/* ================================================================
   The browser's side of the "where" field's suggestions: which URL
   to ask (see app/api/geocode/route.ts) and a small memory of the
   answers, so deleting a letter or typing the same town again shows
   its matches at once.

   The URL is kept as plain as possible — lower case, single spaces,
   the map position rounded to whole degrees — because the CDN keeps
   one answer per URL: the plainer it is, the more visitors share it.
   ================================================================ */

const REMEMBER_MAX = 200
const remembered = new Map<string, GeocodeHit[]>()

/** The URL that answers this text, or null when it is too short to look up. */
export function suggestUrl(
  text: string,
  locale: string,
  near?: { lat: number; lng: number } | null,
): string | null {
  const q = text.trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 200)
  if (q.length < 2) return null
  const params = new URLSearchParams({ q, lang: locale })
  // Whole degrees: the position only tips the order towards the region.
  if (near) params.set('near', `${Math.round(near.lat)},${Math.round(near.lng)}`)
  return `/api/geocode?${params}`
}

/** An answer already fetched on this page, if any. */
export function rememberedSuggestions(url: string): GeocodeHit[] | undefined {
  return remembered.get(url)
}

/**
 * Ask for the matches. Null when there is no usable answer (offline, too
 * many requests, the geocoder is down, or the request was cancelled).
 */
export async function fetchSuggestions(
  url: string,
  signal?: AbortSignal,
): Promise<GeocodeHit[] | null> {
  try {
    const res = await fetch(url, { signal, headers: { Accept: 'application/json' } })
    if (!res.ok) return null
    const body = (await res.json()) as { hits?: GeocodeHit[] | null }
    if (!Array.isArray(body.hits)) return null
    if (remembered.size >= REMEMBER_MAX) remembered.clear()
    remembered.set(url, body.hits)
    return body.hits
  } catch {
    return null
  }
}
