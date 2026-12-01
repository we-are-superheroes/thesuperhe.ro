'use server'

import { headers } from 'next/headers'
import { getLocale } from 'next-intl/server'
import { tError } from '@/lib/errors'
import { findHeroPlacesNear, type HeroPlace } from '@/lib/hero-map'
import { isValidLatLng, roundCoordinate } from '@/lib/places-shared'
import { rateLimit, rateLimitError } from '@/lib/rate-limit'
import type { ServerActionResult } from '@/types'

/**
 * Places around a town the visitor chose in the home page hero. Usable
 * signed out, so it is rate-limited per client IP; it stores nothing. The
 * town itself is looked up with geocodeAction (app/(public)/map/actions.ts).
 */
export async function loadHeroPlacesAction(centre: {
  lat: number
  lng: number
}): Promise<ServerActionResult<HeroPlace[]>> {
  const hdrs = await headers()
  const ip = (hdrs.get('x-forwarded-for')?.split(',')[0] ?? hdrs.get('x-real-ip') ?? 'unknown').trim()
  const limited = rateLimit(`hero-places:${ip}`, 30, 60_000)
  if (!limited.ok) return { success: false, error: await tError(rateLimitError(limited)) }
  if (!centre || !isValidLatLng(centre.lat, centre.lng)) {
    return { success: false, error: await tError({ key: 'places.positionRequired' }) }
  }

  try {
    const places = await findHeroPlacesNear(
      { lat: roundCoordinate(centre.lat), lng: roundCoordinate(centre.lng) },
      await getLocale(),
    )
    return { success: true, data: places }
  } catch {
    return { success: false, error: await tError({ key: 'common.somethingWrong' }) }
  }
}
