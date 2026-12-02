import 'server-only'
import { cookies } from 'next/headers'
import { roughLocation } from '@/lib/geo-headers'
import { findPlacesNear, listPlacePoints } from '@/lib/places'
import {
  DEFAULT_MAP_PLACE,
  DEFAULT_RADIUS_KM,
  MAP_PLACE_COOKIE,
  MAX_RADIUS_KM,
  decodeMapPlaceCookie,
  pickStartingArea,
  type LatLng,
  type PlaceCategory,
} from '@/lib/places-shared'

/* ================================================================
   The map in the home page hero — what the server works out for it.

   The map starts where /map would: the last town this visitor searched
   for (a cookie on their device), else the host's rough, city-level
   guess from the request headers, else Lausanne. When that area has no
   place of any kind (Superhero project or independent place) within the
   default distance, the map starts at the nearest town that has one
   instead, so it never opens empty (pickStartingArea() in
   lib/places-shared.ts). With no places anywhere there is no map at all.
   ================================================================ */

/** One pin on the hero map. Much smaller than a PlaceResult: the hero shows no details. */
export interface HeroPlace {
  slug: string
  name: string
  summary: string
  category: PlaceCategory
  lat: number
  lng: number
  city: string | null
  approximate: boolean
  distanceKm: number
  /** Set for Superhero projects; null for independent places. */
  projectId: string | null
}

export interface HeroMapStart {
  centre: LatLng
  /** The name of the town the map starts on, for the "Open the map" link. */
  label: string | null
  /**
   * True when the centre is simply where /map would start for this visitor.
   * "Open the map" then needs no town in its address, and a rough position
   * guessed from the request never ends up in a link.
   */
  sameAsMap: boolean
  /** Every place within the largest distance, nearest first. */
  places: HeroPlace[]
}

/** Places around a centre, in the small shape the hero needs. */
export async function findHeroPlacesNear(centre: LatLng, locale?: string): Promise<HeroPlace[]> {
  const places = await findPlacesNear(centre, MAX_RADIUS_KM, locale)
  return places.map((place) => ({
    slug: place.slug,
    name: place.name,
    summary: place.summary,
    category: place.category,
    lat: place.lat,
    lng: place.lng,
    city: place.city,
    approximate: place.approximate,
    distanceKm: place.distanceKm,
    projectId: place.project?.id ?? null,
  }))
}

/** Where the hero map starts and what it shows, or null when there is nothing to show. */
export async function getHeroMapStart(locale?: string): Promise<HeroMapStart | null> {
  // Request data is read outside the try: Next's own signals from these
  // calls must not be swallowed.
  const remembered = decodeMapPlaceCookie((await cookies()).get(MAP_PLACE_COOKIE)?.value)
  const detected = remembered ?? (await roughLocation())
  const origin = detected ?? DEFAULT_MAP_PLACE

  try {
    const points = await listPlacePoints()
    const start = pickStartingArea(origin, points, DEFAULT_RADIUS_KM)
    if (!start) return null

    return {
      centre: start.centre,
      label: start.label,
      sameAsMap: !start.moved && detected !== null,
      places: await findHeroPlacesNear(start.centre, locale),
    }
  } catch {
    // The hero works without its map; a failed read must not break the home page.
    return null
  }
}
