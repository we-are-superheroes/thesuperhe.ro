'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import {
  Search,
  Bell,
  Plus,
  X,
  MapPin,
  CalendarDays,
  Puzzle,
  Building2,
  LayoutGrid,
  List,
  Lock,
  SlidersHorizontal,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { SelectBox } from '@/components/platform/project-form-bits'
import { ProjectStatusBadge } from '@/components/platform/project-status-badge'
import { CARD_SHELL, CardFooter, CardHeader, FactList, FactRow } from '@/components/ui/card-bits'
import { IMG_CLASS, TYPE_SQUARE_CLASS } from '@/lib/project-type-style'
import { FilterMenu, QUIET_BUTTON } from '@/components/map/map-filters'

/* ================================================================
   Types
   ================================================================ */

export interface BrowseProject {
  id: string
  title: string
  description: string
  status: string
  location: string
  country: string | null
  language: string | null
  type: string
  typeId: string | null
  imgKey: string
  coverImageUrl: string | null
  skills: string[]
  skillIds: string[]
  needs: number
  progress: number
  stepsDone: number
  stepsTotal: number
  contributors: number
  org: { slug: string; name: string } | null
  membersOnly: boolean
  posted: string
  /** How long the project has been listed ("3 weeks"); null on its first day. */
  onlineDuration: string | null
  sortRecent: number
  sortNeeds: number
  sortProgress: number
}

interface FilterOption {
  id: string
  name: string
  count: number
}

interface LocationOption {
  name: string
  count: number
}

interface CodeOption {
  code: string
  label: string
  count: number
}

type SortKey = 'recent' | 'needs' | 'progress'

/** Skills named on a card before the rest are counted as "+N". */
const CARD_SKILLS_SHOWN = 4

/* ================================================================
   Component
   ================================================================ */

export function BrowseProjectsClient({
  projects,
  projectTypes,
  skills,
  locations,
  countries,
  languages,
  myOrgs,
}: {
  projects: BrowseProject[]
  projectTypes: FilterOption[]
  skills: FilterOption[]
  locations: LocationOption[]
  countries: CodeOption[]
  languages: CodeOption[]
  /** Orgs the viewer belongs to — the org filter only exists for members. */
  myOrgs: Array<{ slug: string; name: string; count: number }>
}) {
  const t = useTranslations('browse')
  const tm = useTranslations('map')
  const [query, setQuery] = useState('')
  const [skillSearch, setSkillSearch] = useState('')
  const [locationSearch, setLocationSearch] = useState('')
  const [countrySearch, setCountrySearch] = useState('')
  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(new Set())
  const [selectedSkills, setSelectedSkills] = useState<Set<string>>(new Set())
  const [selectedLocations, setSelectedLocations] = useState<Set<string>>(new Set())
  const [selectedCountries, setSelectedCountries] = useState<Set<string>>(new Set())
  const [selectedLanguages, setSelectedLanguages] = useState<Set<string>>(new Set())
  const [selectedOrgs, setSelectedOrgs] = useState<Set<string>>(new Set())
  const [sort, setSort] = useState<SortKey>('recent')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  // The filter menu that is open (wide screens). A click anywhere outside
  // the menus closes it.
  const [menu, setMenu] = useState<string | null>(null)
  useEffect(() => {
    if (!menu) return
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('[data-filter-menu]')) {
        setMenu(null)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [menu])

  const filtered = useMemo(() => {
    return projects
      .filter((p) => {
        if (query.trim()) {
          const hay = `${p.title} ${p.description} ${p.location} ${p.type}`.toLowerCase()
          if (!hay.includes(query.trim().toLowerCase())) return false
        }
        if (selectedTypes.size && (!p.typeId || !selectedTypes.has(p.typeId))) return false
        if (selectedSkills.size) {
          const hasMatch = p.skillIds.some((sid) => selectedSkills.has(sid))
          if (!hasMatch) return false
        }
        if (selectedLocations.size && !selectedLocations.has(p.location)) return false
        if (selectedCountries.size && (!p.country || !selectedCountries.has(p.country))) return false
        if (selectedLanguages.size && (!p.language || !selectedLanguages.has(p.language))) return false
        if (selectedOrgs.size && (!p.org || !selectedOrgs.has(p.org.slug))) return false
        return true
      })
      .sort((a, b) => {
        if (sort === 'recent') return a.sortRecent - b.sortRecent
        if (sort === 'needs') return b.sortNeeds - a.sortNeeds
        if (sort === 'progress') return b.sortProgress - a.sortProgress
        return 0
      })
  }, [
    projects,
    query,
    selectedTypes,
    selectedSkills,
    selectedLocations,
    selectedCountries,
    selectedLanguages,
    selectedOrgs,
    sort,
  ])

  const toggle = (set: Set<string>, setSet: (s: Set<string>) => void, key: string) => {
    const next = new Set(set)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    setSet(next)
  }

  const clearAll = () => {
    setQuery('')
    setSkillSearch('')
    setLocationSearch('')
    setCountrySearch('')
    setSelectedTypes(new Set())
    setSelectedSkills(new Set())
    setSelectedLocations(new Set())
    setSelectedCountries(new Set())
    setSelectedLanguages(new Set())
    setSelectedOrgs(new Set())
  }

  // Active chips derived from current state
  const activeChips: Array<{ kind: string; key: string; label: string }> = []
  if (query.trim()) activeChips.push({ kind: 'query', key: '', label: t('chips.query', { query: query.trim() }) })
  for (const id of selectedTypes) {
    const t = projectTypes.find((x) => x.id === id)
    if (t) activeChips.push({ kind: 'type', key: id, label: t.name })
  }
  for (const id of selectedSkills) {
    const s = skills.find((x) => x.id === id)
    if (s) activeChips.push({ kind: 'skill', key: id, label: s.name })
  }
  for (const loc of selectedLocations) {
    activeChips.push({ kind: 'location', key: loc, label: loc })
  }
  for (const code of selectedCountries) {
    const c = countries.find((x) => x.code === code)
    if (c) activeChips.push({ kind: 'country', key: code, label: c.label })
  }
  for (const code of selectedLanguages) {
    const l = languages.find((x) => x.code === code)
    if (l) activeChips.push({ kind: 'language', key: code, label: l.label })
  }
  for (const slug of selectedOrgs) {
    const o = myOrgs.find((x) => x.slug === slug)
    if (o) activeChips.push({ kind: 'org', key: slug, label: o.name })
  }

  const removeChip = (kind: string, key: string) => {
    if (kind === 'query') setQuery('')
    else if (kind === 'type') toggle(selectedTypes, setSelectedTypes, key)
    else if (kind === 'skill') toggle(selectedSkills, setSelectedSkills, key)
    else if (kind === 'location') toggle(selectedLocations, setSelectedLocations, key)
    else if (kind === 'country') toggle(selectedCountries, setSelectedCountries, key)
    else if (kind === 'language') toggle(selectedLanguages, setSelectedLanguages, key)
    else if (kind === 'org') toggle(selectedOrgs, setSelectedOrgs, key)
  }

  // Apply skill / location search filters to the visible filter list
  const visibleSkills = skills.filter((s) =>
    s.name.toLowerCase().includes(skillSearch.trim().toLowerCase()),
  )
  const visibleLocations = locations.filter((l) =>
    l.name.toLowerCase().includes(locationSearch.trim().toLowerCase()),
  )
  const visibleCountries = countries.filter((c) =>
    c.label.toLowerCase().includes(countrySearch.trim().toLowerCase()),
  )

  const total = projects.length
  const showing = filtered.length

  /* The filters, once: drawn as menus on wide screens and as one panel on
     phones. `body(inMenu)` is the search box (where there is one) and the
     list of tick boxes; in a menu the list may be longer. */
  interface FilterGroupSpec {
    key: string
    label: string
    selected: Set<string>
    clear: () => void
    body: (inMenu: boolean) => React.ReactNode
  }
  const filterGroups: FilterGroupSpec[] = []
  const addGroup = (
    key: string,
    label: string,
    items: Array<{ id: string; label: string; count: number }>,
    selected: Set<string>,
    setSelected: (next: Set<string>) => void,
    search?: { value: string; onChange: (value: string) => void; placeholder: string },
  ) =>
    filterGroups.push({
      key,
      label,
      selected,
      clear: () => {
        setSelected(new Set())
        search?.onChange('')
      },
      body: (inMenu) => (
        <>
          {search && <FilterSearchInput {...search} />}
          <CheckList
            items={items}
            selected={selected}
            onToggle={(id) => toggle(selected, setSelected, id)}
            tall={inMenu}
          />
        </>
      ),
    })
  // Your organisations: only shown to members of at least one.
  if (myOrgs.length > 0) {
    addGroup(
      'org',
      t('filters.yourOrganisations'),
      myOrgs.map((o) => ({ id: o.slug, label: o.name, count: o.count })),
      selectedOrgs,
      setSelectedOrgs,
    )
  }
  addGroup(
    'type',
    t('filters.typeOfProject'),
    projectTypes.map((type) => ({ id: type.id, label: type.name, count: type.count })),
    selectedTypes,
    setSelectedTypes,
  )
  addGroup(
    'skill',
    t('filters.skillsNeeded'),
    visibleSkills.map((skill) => ({ id: skill.id, label: skill.name, count: skill.count })),
    selectedSkills,
    setSelectedSkills,
    {
      value: skillSearch,
      onChange: setSkillSearch,
      placeholder: t('filters.searchSkillsPlaceholder'),
    },
  )
  addGroup(
    'location',
    t('filters.location'),
    visibleLocations.map((l) => ({ id: l.name, label: l.name, count: l.count })),
    selectedLocations,
    setSelectedLocations,
    {
      value: locationSearch,
      onChange: setLocationSearch,
      placeholder: t('filters.searchLocationsPlaceholder'),
    },
  )
  if (countries.length > 0) {
    addGroup(
      'country',
      t('filters.country'),
      visibleCountries.map((c) => ({ id: c.code, label: c.label, count: c.count })),
      selectedCountries,
      setSelectedCountries,
      {
        value: countrySearch,
        onChange: setCountrySearch,
        placeholder: t('filters.searchCountriesPlaceholder'),
      },
    )
  }
  if (languages.length > 0) {
    addGroup(
      'language',
      t('filters.language'),
      languages.map((l) => ({ id: l.code, label: l.label, count: l.count })),
      selectedLanguages,
      setSelectedLanguages,
    )
  }

  return (
    <>
      {/* Topbar: the line runs edge to edge; the search box and the button
          keep to the same column as the page below. */}
      <div className="border-b border-white/[0.08]">
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:gap-6 sm:px-6 sm:py-5 lg:px-10">
          <div className="relative order-2 w-full min-w-0 max-w-[480px] flex-1 sm:order-1 sm:w-auto">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-tertiary" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('topbar.searchPlaceholder')}
              className="w-full rounded-lg border border-neutral-700 bg-bg-surface py-2.5 pl-10 pr-3.5 font-sans text-sm text-fg-primary outline-none transition-colors duration-fast placeholder:text-fg-tertiary focus:border-amber-500"
            />
          </div>
          <div className="order-1 flex items-center gap-3 sm:order-2">
            <button
              type="button"
              className="hidden size-[38px] items-center justify-center rounded-lg border border-neutral-700 bg-bg-surface text-fg-secondary transition-colors hover:border-neutral-600 hover:text-fg-primary sm:flex"
              title={t('topbar.notificationsTitle')}
            >
              <Bell className="size-[18px]" />
            </button>
            <Link
              href="/projects/new"
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-medium text-amber-900 transition-all duration-standard hover:-translate-y-px hover:bg-amber-400 hover:shadow-glow-amber"
            >
              <Plus className="size-3.5" strokeWidth={2.5} />
              <span className="hidden sm:inline">{t('topbar.startProject')}</span>
              <span className="sm:hidden">{t('topbar.startProjectShort')}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 p-4 sm:p-6 lg:p-10">
        {/* Page header */}
        <section>
          <h1 className="mb-3 font-display text-[clamp(32px,7vw,52px)] font-normal leading-none tracking-tight">
            {t('header.titleLine1')}<br />
            {t.rich('header.titleLine2', {
              em: (chunks) => <em className="not-italic text-amber-500">{chunks}</em>,
            })}
          </h1>
          <p className="max-w-[560px] text-base leading-relaxed text-fg-secondary sm:text-lg">
            {t('header.intro')}
          </p>
        </section>

        {/* Mobile filters toggle */}
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((o) => !o)}
          className="flex items-center justify-between gap-2 rounded-lg border border-neutral-700 bg-bg-surface px-4 py-2.5 text-sm text-fg-secondary transition-colors hover:border-neutral-600 hover:text-fg-primary lg:hidden"
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="size-4" />
            {mobileFiltersOpen ? t('filters.hide') : t('filters.show')}
          </span>
          {activeChips.length > 0 && (
            <span className="inline-flex items-center gap-1 text-xs text-amber-500">
              {t('filters.activeCount', { n: activeChips.length })}
            </span>
          )}
        </button>

        {/* Browse layout */}
        <section className="flex flex-col gap-5">
          {/* Filters on phones: one panel, opened by the button above. */}
          <aside
            className={cn(
              'flex-col gap-5 rounded-2xl border border-white/[0.08] bg-bg-surface p-5 lg:hidden',
              mobileFiltersOpen ? 'flex' : 'hidden',
            )}
          >
            <div className="flex items-baseline justify-between">
              <h3 className="font-display text-xl font-normal">{t('filters.title')}</h3>
              <button
                type="button"
                onClick={clearAll}
                className="cursor-pointer border-none bg-transparent text-xs text-amber-500 hover:underline"
              >
                {t('filters.clearAll')}
              </button>
            </div>
            {filterGroups.map((group) => (
              <FilterGroup key={group.key} label={group.label}>
                {group.body(false)}
              </FilterGroup>
            ))}
          </aside>

          {/* Filters on wide screens: one small menu per filter, in a row. */}
          <div className="hidden flex-wrap items-center gap-2 lg:flex">
            {filterGroups.map((group) => (
              <FilterMenu
                key={group.key}
                label={group.label}
                count={group.selected.size}
                open={menu === group.key}
                onOpenChange={(open) => setMenu(open ? group.key : null)}
                clearLabel={tm('page.filters.clear')}
                onClear={group.clear}
              >
                <div className="flex flex-col gap-3">{group.body(true)}</div>
              </FilterMenu>
            ))}
            {activeChips.length > 0 && (
              <button type="button" onClick={clearAll} className={cn(QUIET_BUTTON, 'h-9')}>
                {t('filters.clearAll')}
              </button>
            )}
          </div>

          {/* Results */}
          <div className="flex min-w-0 flex-col gap-5">
            {/* Results head */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="text-sm text-fg-secondary">
                {showing === total
                  ? t.rich('results.showingAll', {
                      total,
                      strong: (chunks) => (
                        <strong className="font-semibold text-fg-primary">{chunks}</strong>
                      ),
                    })
                  : t.rich('results.showingFiltered', {
                      showing,
                      total,
                      strong: (chunks) => (
                        <strong className="font-semibold text-fg-primary">{chunks}</strong>
                      ),
                    })}
              </div>
              <div className="flex items-center gap-3">
                <SelectBox
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="w-auto cursor-pointer bg-bg-surface py-2 pl-3 pr-8 [background-position:right_10px_center]"
                >
                  <option value="recent">{t('sort.recent')}</option>
                  <option value="needs">{t('sort.needs')}</option>
                  <option value="progress">{t('sort.progress')}</option>
                </SelectBox>
                <div className="flex rounded-lg border border-neutral-700 bg-bg-surface p-[3px]">
                  <button
                    type="button"
                    onClick={() => setView('grid')}
                    className={cn(
                      'flex items-center rounded-md border-none px-2.5 py-1.5 transition-colors',
                      view === 'grid' ? 'bg-bg-surface-2 text-fg-primary' : 'bg-transparent text-fg-tertiary',
                    )}
                    title={t('view.gridTitle')}
                  >
                    <LayoutGrid className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('list')}
                    className={cn(
                      'flex items-center rounded-md border-none px-2.5 py-1.5 transition-colors',
                      view === 'list' ? 'bg-bg-surface-2 text-fg-primary' : 'bg-transparent text-fg-tertiary',
                    )}
                    title={t('view.listTitle')}
                  >
                    <List className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active chips */}
            {activeChips.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {activeChips.map((chip) => (
                  <span
                    key={`${chip.kind}-${chip.key || chip.label}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/[0.12] px-3 py-1.5 text-xs font-medium text-amber-500"
                  >
                    {chip.label}
                    <button
                      type="button"
                      onClick={() => removeChip(chip.kind, chip.key)}
                      className="flex items-center border-none bg-transparent p-0 text-amber-500 opacity-70 hover:opacity-100"
                      aria-label={t('chips.removeAriaLabel')}
                    >
                      <X className="size-3" strokeWidth={2.5} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Cards */}
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border-[1.5px] border-dashed border-neutral-700 bg-[radial-gradient(ellipse_at_top,rgba(244,165,53,0.04),transparent_70%),var(--color-bg-surface)] px-8 py-12 text-center">
                <h3 className="font-display text-2xl">{t('empty.title')}</h3>
                <p className="max-w-[420px] text-base text-fg-secondary">
                  {t('empty.body')}
                </p>
              </div>
            ) : view === 'grid' ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filtered.map((p) => (
                  <ProjectCard key={p.id} project={p} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {filtered.map((p) => (
                  <ProjectListRow key={p.id} project={p} />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
      </div>
    </>
  )
}

/* ================================================================
   Sub-components
   ================================================================ */

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <label className="text-xs font-semibold uppercase tracking-widest text-fg-tertiary">
        {label}
      </label>
      {children}
    </div>
  )
}

function FilterSearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
}) {
  return (
    <div className="relative">
      <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-fg-tertiary" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-neutral-700 bg-bg-surface-2 py-2 pl-8 pr-3 text-sm text-fg-primary outline-none placeholder:text-fg-tertiary focus:border-amber-500"
      />
    </div>
  )
}

function CheckList({
  items,
  selected,
  onToggle,
  tall = false,
}: {
  items: Array<{ id: string; label: string; count: number }>
  selected: Set<string>
  onToggle: (id: string) => void
  /** In a menu the list has more room than in the panel on phones. */
  tall?: boolean
}) {
  const t = useTranslations('browse')
  if (items.length === 0) {
    return <div className="text-sm text-fg-tertiary">{t('filters.noMatches')}</div>
  }
  return (
    <div
      className={cn(
        'flex shrink-0 flex-col gap-2 overflow-y-auto pr-1',
        tall ? 'max-h-[280px]' : 'max-h-[152px]',
      )}
    >
      {items.map((item) => {
        const isChecked = selected.has(item.id)
        return (
          <label
            key={item.id}
            className="flex cursor-pointer items-center gap-3 py-1 text-sm text-fg-secondary transition-colors hover:text-fg-primary"
          >
            <input
              type="checkbox"
              checked={isChecked}
              onChange={() => onToggle(item.id)}
              className="hidden"
            />
            <span
              className={cn(
                'flex size-[18px] shrink-0 items-center justify-center rounded transition-all duration-fast',
                isChecked
                  ? 'border-[1.5px] border-amber-500 bg-amber-500'
                  : 'border-[1.5px] border-neutral-600',
              )}
            >
              {isChecked && (
                <svg viewBox="0 0 24 24" fill="none" stroke="#2E1A00" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="size-3">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </span>
            <span className={cn(isChecked && 'font-medium text-fg-primary')}>{item.label}</span>
            <span className="ml-auto text-xs text-fg-tertiary">{item.count}</span>
          </label>
        )
      })}
    </div>
  )
}

function ProjectCard({ project: p }: { project: BrowseProject }) {
  const t = useTranslations('browse')
  const tc = useTranslations('common')
  const imgClass = IMG_CLASS[p.imgKey] ?? IMG_CLASS.rewild
  const squareClass = TYPE_SQUARE_CLASS[p.imgKey] ?? TYPE_SQUARE_CLASS.rewild
  const shownSkills = p.skills.slice(0, CARD_SKILLS_SHOWN).join(', ')
  const moreSkills = p.skills.length - CARD_SKILLS_SHOWN
  return (
    <Link
      href={`/projects/${p.id}`}
      className={cn(
        CARD_SHELL,
        'group border-white/[0.08] bg-bg-surface transition-all duration-standard hover:-translate-y-0.5 hover:border-neutral-600 hover:shadow-md',
      )}
    >
      <CardHeader
        squareClassName={squareClass}
        label={p.type}
        right={t('card.contributorsPlain', { n: p.contributors })}
      />
      <div className={cn('relative aspect-[16/7] overflow-hidden', !p.coverImageUrl && imgClass)}>
        {p.coverImageUrl && (
          <Image
            src={p.coverImageUrl}
            alt=""
            fill
            sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        )}
        {p.membersOnly && (
          <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full border border-amber-500/35 bg-blue-900/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-400 backdrop-blur-sm">
            <Lock className="size-2.5" />
            {t('card.membersOnly')}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 px-4 pb-2.5 pt-4">
        <h3 className="font-display text-xl leading-snug">{p.title}</h3>
        <p className="line-clamp-2 text-sm leading-normal text-fg-secondary">{p.description}</p>
        <FactList className="mt-0.5">
          <FactRow icon={MapPin} label={tc('facts.where')}>
            {p.location}
          </FactRow>
          <FactRow icon={CalendarDays} label={tc('facts.onlineFor')}>
            {p.onlineDuration
              ? t('card.onlineFor', { duration: p.onlineDuration })
              : t('card.onlineToday')}
          </FactRow>
          {p.skills.length > 0 && (
            <FactRow icon={Puzzle} label={tc('facts.skillsNeeded')}>
              {moreSkills > 0
                ? t('card.moreSkills', { skills: shownSkills, n: moreSkills })
                : shownSkills}
            </FactRow>
          )}
          {p.org && (
            <FactRow icon={Building2} label={tc('facts.runBy')}>
              {p.org.name}
            </FactRow>
          )}
        </FactList>
      </div>
      <CardFooter>
        <ProjectStatusBadge status={p.status} />
        {p.stepsTotal > 0 && (
          <>
            <div
              className="ml-auto h-[3px] max-w-[110px] flex-1 overflow-hidden rounded-sm bg-bg-surface-2"
              aria-hidden
            >
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-amber-400"
                style={{ width: `${p.progress}%` }}
              />
            </div>
            <span className="whitespace-nowrap">
              {t.rich('card.stepsDone', {
                done: p.stepsDone,
                total: p.stepsTotal,
                strong: (chunks) => (
                  <strong className="font-semibold text-fg-primary">{chunks}</strong>
                ),
              })}
            </span>
          </>
        )}
      </CardFooter>
    </Link>
  )
}

function ProjectListRow({ project: p }: { project: BrowseProject }) {
  const t = useTranslations('browse')
  return (
    <Link
      href={`/projects/${p.id}`}
      className="flex items-center gap-5 rounded-2xl border border-white/[0.08] bg-bg-surface px-5 py-4 transition-all duration-standard hover:-translate-y-px hover:border-neutral-600 hover:shadow-md"
    >
      <div className={cn('relative size-16 shrink-0 overflow-hidden rounded-xl', IMG_CLASS[p.imgKey] ?? IMG_CLASS.rewild)} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2 text-xs text-fg-tertiary">
          <span className="rounded-full border border-neutral-700 bg-bg-surface-2 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-fg-primary">
            {p.type}
          </span>
          <ProjectStatusBadge status={p.status} />
          <MapPin className="size-3 shrink-0" />
          {p.location}
          <span className="mx-1 text-neutral-600">·</span>
          {p.posted}
          {p.org && (
            <>
              <span className="mx-1 text-neutral-600">·</span>
              <span className="truncate text-fg-secondary">{p.org.name}</span>
            </>
          )}
          {p.membersOnly && (
            <span className="ml-1 inline-flex items-center gap-1 rounded-full border border-amber-500/35 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-400">
              <Lock className="size-2.5" />
              {t('card.membersOnly')}
            </span>
          )}
        </div>
        <h3 className="truncate font-display text-lg">{p.title}</h3>
        <p className="line-clamp-1 text-sm text-fg-secondary">{p.description}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1 text-xs text-fg-tertiary">
        {p.needs > 0 && (
          <span className="flex items-center gap-1.5 font-semibold text-amber-500">
            <span className="size-[5px] rounded-full bg-amber-500 shadow-[0_0_5px_var(--color-amber-500)]" />
            {t('card.needsHelp', { n: p.needs })}
          </span>
        )}
        <span>
          {t.rich('card.percentComplete', {
            pct: p.progress,
            strong: (chunks) => (
              <strong className="font-semibold text-fg-primary">{chunks}</strong>
            ),
          })}
        </span>
        <span>{t('card.contributorsPlain', { n: p.contributors })}</span>
      </div>
    </Link>
  )
}
