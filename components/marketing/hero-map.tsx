'use client'

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  type RefObject,
} from 'react'
import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { geocodeAction } from '@/app/(public)/map/actions'
import { loadHeroPlacesAction } from '@/app/(marketing)/hero-map-actions'
import type { GeocodeHit } from '@/lib/geocode'
import { fetchSuggestions, rememberedSuggestions, suggestUrl } from '@/lib/geocode-suggest'
import type { HeroMapStart, HeroPlace } from '@/lib/hero-map'
import {
  DEFAULT_RADIUS_KM,
  RADIUS_OPTIONS_KM,
  mapUrl,
  placeUrl,
  type LatLng,
} from '@/lib/places-shared'
import { MapView } from '@/components/map/map-loader'
import { useMapLabels } from '@/components/map/use-map-labels'
import { FIELD, WhereFeedback, WhereField } from '@/components/map/map-filters'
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
   A town the visitor types here is shown as asked, even when nothing
   is there.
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

/** Height of the controls laid over the top of the map: the ring is fitted below them. */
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

/** The nearest Superhero project in view: the one the map opens on. */
function nearestProject(places: HeroPlace[], radius: number): string | null {
  return places.find((place) => place.projectId && place.distanceKm <= radius)?.slug ?? null
}

interface Area {
  centre: LatLng
  label: string | null
  /** False once the visitor has chosen a town of their own. */
  sameAsMap: boolean
  places: HeroPlace[]
}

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
  const locale = useLocale()
  const mapLabels = useMapLabels()

  const [area, setArea] = useState<Area>(start)
  const [radius, setRadius] = useState<number>(DEFAULT_RADIUS_KM)
  const [selectedSlug, setSelectedSlug] = useState<string | null>(() =>
    nearestProject(start.places, DEFAULT_RADIUS_KM),
  )

  // The town field and its lookup.
  const [whereText, setWhereText] = useState(start.label ?? '')
  const [hits, setHits] = useState<GeocodeHit[] | null>(null)
  const [whereError, setWhereError] = useState<string | null>(null)
  const [searching, startSearch] = useTransition()
  // Suggestions while typing, as on /map: a short wait after the last
  // keystroke, then a request that is cancelled as soon as the text changes
  // again. The counter makes sure a late answer never replaces a newer one.
  const suggestTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const suggestRequest = useRef<AbortController | null>(null)
  const lookupSeq = useRef(0)
  useEffect(
    () => () => {
      clearTimeout(suggestTimer.current)
      suggestRequest.current?.abort()
    },
    [],
  )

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
    () => area.places.filter((place) => place.distanceKm <= radius),
    [area.places, radius],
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

  /* ── Town lookup ──────────────────────────────────────────────────── */
  /** Forget any suggestion lookup still waiting or under way. */
  const cancelSuggestions = () => {
    clearTimeout(suggestTimer.current)
    suggestRequest.current?.abort()
    suggestRequest.current = null
    return ++lookupSeq.current
  }

  const changeWhere = (value: string) => {
    setWhereText(value)
    setWhereError(null)
    const seq = cancelSuggestions()
    // The centre only tips the order of the matches (rounded to whole degrees).
    const url = suggestUrl(value, locale, area.centre)
    if (!url) {
      setHits(null)
      return
    }
    const show = (found: GeocodeHit[] | null) => setHits(found && found.length > 0 ? found : null)
    // Seen before on this page: at once.
    const known = rememberedSuggestions(url)
    if (known) {
      show(known)
      return
    }
    suggestTimer.current = setTimeout(async () => {
      const request = new AbortController()
      suggestRequest.current = request
      const found = await fetchSuggestions(url, request.signal)
      if (seq !== lookupSeq.current) return
      // Quiet when it fails: the search button still does the full lookup.
      show(found)
    }, 150)
  }

  /** Show the town the visitor chose, whatever is (or is not) there. */
  const goToHit = (hit: GeocodeHit) => {
    const seq = cancelSuggestions()
    setHits(null)
    setWhereError(null)
    setWhereText(hit.name)
    const centre = { lat: hit.lat, lng: hit.lng }
    startSearch(async () => {
      const result = await loadHeroPlacesAction(centre).catch(() => null)
      if (seq !== lookupSeq.current) return
      if (!result) setWhereError(t('page.loadFailed'))
      else if (!result.success) setWhereError(result.error)
      else {
        setArea({ centre, label: hit.name, sameAsMap: false, places: result.data })
        setSelectedSlug(nearestProject(result.data, radius))
      }
    })
  }

  const searchWhere = (event: React.FormEvent) => {
    event.preventDefault()
    const text = whereText.trim()
    if (text.length < 2) return
    const seq = cancelSuggestions()
    setWhereError(null)
    startSearch(async () => {
      const result = await geocodeAction(text, area.centre).catch(() => null)
      if (seq !== lookupSeq.current) return
      if (!result) setWhereError(t('page.loadFailed'))
      else if (!result.success) setWhereError(result.error)
      else if (result.data.length === 0) setWhereError(t('page.whereNoMatch'))
      else if (result.data.length === 1) goToHit(result.data[0])
      else setHits(result.data)
    })
  }

  return (
    <div role="group" aria-label={th('label')} className="absolute inset-0 max-lg:hidden">
      <MapView
        className="absolute inset-0"
        view={{ centre: area.centre, radiusKm: radius }}
        pins={pins}
        selectedId={selected?.slug ?? null}
        // A second click on the chosen pin puts its card away.
        onSelect={(slug) => setSelectedSlug((current) => (current === slug ? null : slug))}
        labels={mapLabels}
        scrollSafe="always"
        inset={inset}
        hideControls
      />

      <div className={cn('absolute top-6 z-10 flex flex-col items-end gap-3', EDGE)}>
        <div className="flex items-center gap-2 rounded-2xl border border-border-default bg-bg-surface p-2 shadow-md">
          <WhereField
            id="hero-where"
            className="w-[168px] xl:w-[216px]"
            value={whereText}
            onChange={changeWhere}
            onSubmit={searchWhere}
            searching={searching}
            hits={hits}
            onChoose={goToHit}
          />
          <div className={cn(FIELD, 'shrink-0')}>
            <label htmlFor="hero-radius" className="sr-only">
              {t('page.distanceLabel')}
            </label>
            <select
              id="hero-radius"
              value={radius}
              onChange={(event) => setRadius(Number(event.target.value))}
              className="h-full cursor-pointer bg-transparent text-sm text-fg-primary outline-none!"
            >
              {RADIUS_OPTIONS_KM.map((value) => (
                <option key={value} value={value} className="bg-bg-surface text-fg-primary">
                  {t('page.distanceOption', { km: value })}
                </option>
              ))}
            </select>
          </div>
          <Link
            // Where /map would start for this visitor anyway, the town stays
            // out of the address: a guessed position never ends up in a link.
            href={mapUrl(area.sameAsMap ? null : area.centre, area.label, radius)}
            className="inline-flex h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-border-strong px-4 text-sm font-medium text-fg-primary transition-colors duration-fast hover:bg-hover-overlay-strong"
          >
            {th('openMap')}
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>

        {whereError && (
          <div className="rounded-xl border border-border-default bg-bg-surface px-3 py-2 shadow-md">
            <WhereFeedback error={whereError} />
          </div>
        )}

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
