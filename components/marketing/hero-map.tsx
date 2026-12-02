'use client'

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { loadHeroPlacesAction } from '@/app/(marketing)/hero-map-actions'
import type { HeroMapStart, HeroPlace } from '@/lib/hero-map'
import {
  DEFAULT_RADIUS_KM,
  MAX_RADIUS_KM,
  haversineKm,
  mapUrl,
  placeUrl,
  type LatLng,
} from '@/lib/places-shared'
import { MapView } from '@/components/map/map-loader'
import { useMapLabels } from '@/components/map/use-map-labels'
import { CATEGORY_SQUARE_CLASS, SourceBadge } from '@/components/map/place-bits'
import { CARD_SHELL, CardFooter, CardHeader } from '@/components/ui/card-bits'
import type { MapInset, MapPin as MapPinData } from '@/components/map/map-canvas'

/* ================================================================
   The home page hero ("Hero with a full-width map" design).

   On wide screens the map fills the hero and the text sits in a box
   over its left side. Below `lg` there is no map at all: the map
   library and its tiles are only requested once the screen is wide
   enough (HeroMapLayer is not rendered before that, and MapView loads
   MapLibre on demand). `lg` is the breakpoint the "Real projects,
   real impact" block used before it.

   Where the map starts is worked out on the server (lib/hero-map.ts).
   From there the visitor moves the map: the ring stays in the middle
   of the visible part, and the places inside it are the ones shown.
   There is no town field here; "Open the map" leads to /map for that.
   ================================================================ */

/** Tailwind's `lg`. Keep in step with the `lg:` classes below. */
const WIDE_QUERY = '(min-width: 1024px)'

function subscribeWide(onChange: () => void) {
  const query = window.matchMedia(WIDE_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** The right edge shared by everything laid over the map: the page's content edge. */
const EDGE = 'right-[max(2rem,calc((100%-1200px)/2+2rem))]'

/** Height of the button and legend laid over the top of the map: the ring is fitted below them. */
const TOP_INSET = 96

export function HeroShell({
  map,
  children,
}: {
  /** Null when the map has no places at all: the hero is then text only. */
  map: HeroMapStart | null
  children: React.ReactNode
}) {
  const wide = useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => false,
  )
  const sectionRef = useRef<HTMLElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-border-subtle"
    >
      {/* The text comes first in the page; the map is laid behind it. */}
      <div
        className={cn(
          'relative z-[1] mx-auto flex max-w-[1200px] items-center px-5 py-14 sm:px-8',
          map ? 'lg:pointer-events-none lg:min-h-[700px] lg:py-16' : 'lg:py-24',
        )}
      >
        <div
          ref={boxRef}
          className={cn(
            'flex w-full flex-col gap-5',
            map
              ? 'lg:pointer-events-auto lg:max-w-[540px] lg:rounded-2xl lg:border lg:border-border-default lg:bg-bg-base lg:p-10 lg:shadow-xl'
              : 'max-w-[680px]',
          )}
        >
          {children}
        </div>
      </div>
      {map && wide && <HeroMapLayer start={map} sectionRef={sectionRef} boxRef={boxRef} />}
    </section>
  )
}

/** The ring: fixed at the default distance, as the hero has no distance picker. */
const RADIUS_KM = DEFAULT_RADIUS_KM

function HeroMapLayer({
  start,
  sectionRef,
  boxRef,
}: {
  start: HeroMapStart
  sectionRef: RefObject<HTMLElement | null>
  boxRef: RefObject<HTMLDivElement | null>
}) {
  const t = useTranslations('map')
  const th = useTranslations('marketing.heroMap')
  const mapLabels = useMapLabels()

  // The places loaded so far: everything within the largest distance of `centre`.
  const [loaded, setLoaded] = useState<{ centre: LatLng; places: HeroPlace[] }>(start)
  // The middle of the ring. Follows the map; null until the visitor moves it.
  const [moved, setMoved] = useState<LatLng | null>(null)
  const focus = moved ?? start.centre
  // No place is chosen until the visitor clicks a pin.
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  // So that an answer that arrives late never replaces a newer one.
  const loadSeq = useRef(0)

  /* ── The part of the map the text box covers ──────────────────────── */
  const [inset, setInset] = useState<MapInset | undefined>(undefined)
  useEffect(() => {
    const section = sectionRef.current
    const box = boxRef.current
    if (!section || !box) return
    const measure = () => {
      const sectionRect = section.getBoundingClientRect()
      const left = Math.round(box.getBoundingClientRect().right - sectionRect.left)
      // Too little room beside the box to fit a map into: leave the view alone.
      const next =
        sectionRect.width - left < 240 || sectionRect.height - TOP_INSET < 240
          ? undefined
          : { top: TOP_INSET, right: 0, bottom: 0, left }
      setInset((current) =>
        current?.left === next?.left && current?.top === next?.top ? current : next,
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(section)
    observer.observe(box)
    return () => observer.disconnect()
  }, [sectionRef, boxRef])

  const visible = useMemo(
    () => loaded.places.filter((place) => haversineKm(focus, place) <= RADIUS_KM),
    [loaded.places, focus],
  )
  const selected = visible.find((place) => place.slug === selectedSlug) ?? null

  const pins: MapPinData[] = useMemo(
    () =>
      visible.map((place) => ({
        id: place.slug,
        lat: place.lat,
        lng: place.lng,
        hero: !!place.projectId,
        category: place.category,
        approximate: place.approximate,
        label: place.projectId
          ? t('card.pinHero', { name: place.name })
          : t('card.pinIndie', { name: place.name }),
      })),
    [visible, t],
  )

  // The view is only given once: after that the visitor moves the map.
  const view = useMemo(() => ({ centre: start.centre, radiusKm: RADIUS_KM }), [start.centre])

  /** The map came to rest: the ring is now around `centre`. */
  const onViewCentre = (at: LatLng, byVisitor: boolean) => {
    // Our own first fit of the view is not a move.
    if (!byVisitor && !moved) return
    // About 10 m: plenty here, and it keeps the "Open the map" address short.
    const centre = { lat: Math.round(at.lat * 1e4) / 1e4, lng: Math.round(at.lng * 1e4) / 1e4 }
    setMoved(centre)
    // The loaded places cover the largest distance around where they were
    // loaded. Once the ring reaches past that, load around the new middle.
    if (haversineKm(centre, loaded.centre) <= MAX_RADIUS_KM - RADIUS_KM) return
    const seq = ++loadSeq.current
    void loadHeroPlacesAction(centre)
      .then((result) => {
        // Quiet when it fails: the pins already there stay.
        if (seq === loadSeq.current && result.success) setLoaded({ centre, places: result.data })
      })
      .catch(() => {})
  }

  return (
    <div role="group" aria-label={th('label')} className="absolute inset-0 max-lg:hidden">
      <MapView
        className="absolute inset-0"
        view={view}
        pins={pins}
        selectedId={selected?.slug ?? null}
        // A second click on the chosen pin puts its card away, and so does a
        // click on the map itself.
        onSelect={(slug) => setSelectedSlug((current) => (current === slug ? null : slug))}
        onBackgroundClick={() => setSelectedSlug(null)}
        ringFollowsView
        onViewCentre={onViewCentre}
        labels={mapLabels}
        // The page scrolls past the map; the hint MapLibre would lay across
        // the whole map each time is left out.
        scrollSafe="always"
        quietGestures
        inset={inset}
        hideControls
      />

      <div className={cn('absolute top-6 z-10 flex flex-col items-end gap-3', EDGE)}>
        <Link
          // Where /map would start for this visitor anyway, the place stays
          // out of the address: a guessed position never ends up in a link.
          // Once the visitor has moved the map, /map opens where they left it.
          href={
            moved
              ? mapUrl(moved, null, RADIUS_KM)
              : mapUrl(start.sameAsMap ? null : start.centre, start.label, RADIUS_KM)
          }
          className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-xl border border-border-strong bg-bg-surface px-4 text-sm font-medium text-fg-primary shadow-md transition-colors duration-fast hover:bg-bg-surface-2"
        >
          {th('openMap')}
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>

        <div
          role="group"
          aria-label={t('page.legend.label')}
          className="flex items-center gap-3.5 rounded-full border border-border-default bg-bg-surface px-3 py-1.5 text-xs text-fg-secondary"
        >
          <span className="inline-flex items-center gap-2">
            <i
              className="inline-block size-3 rotate-45 rounded-[3px] border-[1.5px] border-amber-900 bg-amber-500"
              aria-hidden
            />
            {t('page.legend.hero')}
          </span>
          <span className="inline-flex items-center gap-2">
            <i
              className="inline-block size-3 rounded-full border-[1.5px] border-[#152236] bg-[#F5F8FB]"
              aria-hidden
            />
            {t('page.legend.indie')}
          </span>
        </div>
      </div>

      {selected && (
        <Link
          href={selected.projectId ? `/projects/${selected.projectId}` : placeUrl(selected)}
          className={cn(
            CARD_SHELL,
            // Sits above the map's credit line, which must stay readable.
            'group absolute bottom-11 z-10 w-[300px] border-border-default bg-bg-surface-2 shadow-lg transition-colors duration-fast hover:border-border-strong',
            EDGE,
          )}
        >
          <CardHeader
            squareClassName={CATEGORY_SQUARE_CLASS[selected.category]}
            label={t(`categories.${selected.category}.one`)}
            right={selected.city}
            className="pb-1 pt-3"
          />
          <span className="px-4 font-display text-xl leading-tight">{selected.name}</span>
          <span className="line-clamp-2 px-4 pb-3 pt-1 text-sm text-fg-secondary">
            {selected.summary}
          </span>
          <CardFooter>
            <SourceBadge
              hero={!!selected.projectId}
              label={selected.projectId ? t('badges.hero') : t('badges.indie')}
            />
            <span className="ml-auto inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-accent">
              {th('view')}
              <ArrowRight
                className="size-3.5 transition-transform duration-fast group-hover:translate-x-0.5"
                aria-hidden
              />
            </span>
          </CardFooter>
        </Link>
      )}
    </div>
  )
}
