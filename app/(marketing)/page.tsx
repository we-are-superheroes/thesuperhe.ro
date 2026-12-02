import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getMessages, getTranslations } from 'next-intl/server'
import { ArrowRight, CalendarDays, Clock, MapPin, Settings2 } from 'lucide-react'
import { db } from '@/lib/db'
import { cn } from '@/lib/utils'
import { AUDIENCES } from '@/lib/audiences'
import { getHeroMapStart, type HeroMapStart } from '@/lib/hero-map'
import { IMG_CLASS, TYPE_SQUARE_CLASS, imgKeyForType } from '@/lib/project-type-style'
import { stepNeedsHelp } from '@/lib/step-status'
import { pickMessagePaths } from '@/i18n/messages'
import { PublicNavbar } from '@/components/public/navbar'
import { HeroShell } from '@/components/marketing/hero-map'
import { HERO_MAP_MESSAGES } from '@/components/marketing/hero-map-messages'
import { SiteFooter } from '@/components/marketing/site-footer'
import { WaitlistForm } from '@/components/marketing/waitlist-form'
import {
  ARROW_LINK,
  BTN_LG,
  BTN_LG_PRIMARY,
  BTN_LG_SECONDARY,
  CONTAINER,
  H2,
  KICKER,
  PANEL,
} from '@/components/marketing/styles'
import { CARD_SHELL, CardFooter, CardHeader, FactList, FactRow } from '@/components/ui/card-bits'

/* ================================================================
   MARKETING HOMEPAGE — "Don't act alone. Be a superhero, together."
   Built from the "Home page and navigation" design: a hero with a
   full-width map (wide screens only), four ways in, the newest
   projects, how it works, the launch waitlist and a closing row.
   The projects and the map are read from the database; the header
   and the calls to action change when the visitor is signed in.
   ================================================================ */

/* ── Data fetching ─────────────────────────────────────────────── */

async function getRecentProjects() {
  const projects = await db.project.findMany({
    where: {
      status: { in: ['defining', 'needs_help', 'in_progress'] },
      visibility: 'public',
    },
    orderBy: { createdAt: 'desc' },
    take: 6,
    select: {
      id: true,
      title: true,
      description: true,
      location: true,
      remoteOk: true,
      coverImageUrl: true,
      createdAt: true,
      projectType: { select: { name: true } },
      steps: {
        select: { status: true, helpWanted: true },
      },
      contributions: {
        select: { id: true },
      },
    },
  })

  return projects.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    location: p.location,
    remoteOk: p.remoteOk,
    coverImageUrl: p.coverImageUrl,
    projectType: p.projectType?.name ?? null,
    needsHelpCount: p.steps.filter(stepNeedsHelp).length,
    contributorCount: p.contributions.length,
    daysAgo: Math.floor((Date.now() - p.createdAt.getTime()) / (1000 * 60 * 60 * 24)),
  }))
}

type ProjectSummary = Awaited<ReturnType<typeof getRecentProjects>>[number]

/* ── Page component ─────────────────────────────────────────────── */

/**
 * The marketing home content. Auth-aware (header + calls to action change
 * when signed in). Shared by `/` (for signed-out visitors) and `/home`
 * (reachable by anyone, including signed-in users who want the landing page).
 */
export async function MarketingHome() {
  const locale = await getLocale()
  const [{ userId }, projects, map] = await Promise.all([
    auth(),
    getRecentProjects(),
    getHeroMapStart(locale),
  ])

  const isSignedIn = !!userId

  return (
    <>
      <PublicNavbar signedIn={isSignedIn} widthClassName="max-w-[1200px]" />
      <main>
        <Hero isSignedIn={isSignedIn} map={map} />
        <EntryPoints isSignedIn={isSignedIn} />
        <NewProjects projects={projects} />
        <HowItWorks />
        {/* Pre-launch waitlist — only meaningful for signed-out visitors. */}
        {!isSignedIn && <WaitlistSection />}
        <FinalCTA isSignedIn={isSignedIn} />
      </main>
      <SiteFooter />
    </>
  )
}

/**
 * `/` route. Signed-in users land on their dashboard; everyone else gets
 * the marketing home. The home page itself stays reachable at `/home`.
 */
export default async function MarketingHomePage() {
  const { userId } = await auth()
  if (userId) redirect('/dashboard')
  return <MarketingHome />
}

/* ── Hero ────────────────────────────────────────────────────── */

async function Hero({ isSignedIn, map }: { isSignedIn: boolean; map: HeroMapStart | null }) {
  const t = await getTranslations('marketing')

  const hero = (
    <HeroShell map={map}>
      <div className={cn(KICKER, 'text-fg-tertiary')}>{t('hero.badge')}</div>

      <h1 className="font-display text-[clamp(2.4rem,4vw,3.25rem)] leading-[1.08] tracking-[-0.025em]">
        {t.rich('hero.title', {
          br: () => <br />,
          em: (chunks) => <span className="text-brand-accent">{chunks}</span>,
        })}
      </h1>

      <p className="text-lg leading-[1.55] text-fg-secondary">{t('hero.subtitle')}</p>

      <div className="mt-1 flex flex-wrap gap-3">
        <Link href="/projects" className={cn(BTN_LG, BTN_LG_PRIMARY)}>
          {t('hero.browseProjects')}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
        <Link
          href={isSignedIn ? '/projects/new' : '/sign-up'}
          className={cn(BTN_LG, BTN_LG_SECONDARY)}
        >
          {t('hero.startProject')}
        </Link>
      </div>

      {!isSignedIn && (
        <div className="mt-1 flex flex-wrap items-baseline gap-x-3.5 gap-y-1.5 border-t border-border-subtle pt-5 text-sm">
          <span className="font-semibold text-brand-accent">{t('hero.notifyChipLabel')}</span>
          <span className="text-fg-secondary">{t('hero.notifyChipText')}</span>
          <a
            href="#notify"
            className="inline-flex items-center gap-1.5 font-semibold text-fg-primary underline-offset-4 hover:underline"
          >
            {t('hero.notifyChipAction')}
            <ArrowRight className="size-3.5" aria-hidden />
          </a>
        </div>
      )}

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-fg-tertiary">
        <span className="inline-flex items-center gap-2">
          <Clock className="size-3.5" aria-hidden />
          {t('hero.timeNote')}
        </span>
        <span className="inline-flex items-center gap-2">
          <Settings2 className="size-3.5" aria-hidden />
          {t('hero.skillsNote')}
        </span>
      </div>
    </HeroShell>
  )

  if (!map) return hero
  return (
    <NextIntlClientProvider messages={pickMessagePaths(await getMessages(), HERO_MAP_MESSAGES)}>
      {hero}
    </NextIntlClientProvider>
  )
}

/* ── Entry points ────────────────────────────────────────────── */

async function EntryPoints({ isSignedIn }: { isSignedIn: boolean }) {
  const t = await getTranslations('marketing.entry')

  const entries = [
    { href: '/projects', title: t('browseTitle'), desc: t('browseDesc'), cta: t('browseCta') },
    {
      href: '/blueprints',
      title: t('blueprintsTitle'),
      desc: t('blueprintsDesc'),
      cta: t('blueprintsCta'),
    },
    { href: '/map', title: t('mapTitle'), desc: t('mapDesc'), cta: t('mapCta') },
    isSignedIn
      ? {
          href: '/dashboard',
          title: t('dashboardTitle'),
          desc: t('dashboardDesc'),
          cta: t('dashboardCta'),
        }
      : {
          href: '/sign-up',
          title: t('getStartedTitle'),
          desc: t('getStartedDesc'),
          cta: t('getStartedCta'),
        },
  ]

  return (
    <section aria-label={t('label')} className="border-b border-border-subtle">
      <div className={cn(CONTAINER, 'grid sm:grid-cols-2 lg:grid-cols-4')}>
        {entries.map((entry, index) => (
          <Link
            key={entry.href}
            href={entry.href}
            className={cn(
              'group flex flex-col gap-2 py-7 lg:px-7 lg:py-8',
              // Lines between the entries: under each one when they are
              // stacked, beside each one when they share a row.
              'max-lg:border-b max-lg:border-border-subtle max-lg:last:border-b-0 sm:max-lg:px-6 lg:border-l lg:border-border-subtle',
              index === 0 && 'lg:border-l-0 lg:pl-0',
              // The last entry (sign up, or the dashboard) is picked out.
              index === entries.length - 1 && 'bg-accent-soft max-lg:-mx-5 max-lg:px-5 sm:max-lg:mx-0',
            )}
          >
            <span className="font-display text-2xl leading-tight">{entry.title}</span>
            <span className="text-sm leading-[1.55] text-fg-secondary">{entry.desc}</span>
            <span className={cn(ARROW_LINK, 'mt-auto pt-2')}>
              {entry.cta}
              <ArrowRight className="size-3.5" aria-hidden />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

/* ── New projects ────────────────────────────────────────────── */

/** Section headings carry no accent colour: the marked words are plain text. */
const plain = (chunks: React.ReactNode) => <>{chunks}</>

async function NewProjects({ projects }: { projects: ProjectSummary[] }) {
  const t = await getTranslations('marketing.projects')
  if (projects.length === 0) return null

  return (
    <section className={cn(CONTAINER, 'pt-16 lg:pt-24')}>
      <div className="mb-9 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="flex min-w-0 flex-col gap-3">
          <div className={cn(KICKER, 'text-brand-accent')}>{t('kicker')}</div>
          <h2 className={H2}>{t.rich('title', { em: plain })}</h2>
          <p className="max-w-[560px] text-[17px] text-fg-secondary">{t('subtitle')}</p>
        </div>
        <Link href="/projects" className={cn(ARROW_LINK, 'min-h-11')}>
          {t('seeAll')}
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-6">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  )
}

async function ProjectCard({ project }: { project: ProjectSummary }) {
  const t = await getTranslations('marketing.projects.card')
  const tb = await getTranslations('browse')
  const tc = await getTranslations('common')

  const imgKey = imgKeyForType(project.projectType)
  // How long the project has been listed, in the words of the browse page.
  const days = project.daysAgo
  const online =
    days <= 0
      ? tb('card.onlineToday')
      : tb('card.onlineFor', {
          duration:
            days < 7
              ? tb('duration.days', { n: days })
              : days < 60
                ? tb('duration.weeks', { n: Math.floor(days / 7) })
                : days < 365
                  ? tb('duration.months', { n: Math.floor(days / 30) })
                  : tb('duration.years', { n: Math.floor(days / 365) }),
        })
  const where = project.remoteOk
    ? t('remoteOk')
    : (project.location?.split(',')[0] ?? tb('fallback.remoteLocation'))

  return (
    <Link
      href={`/projects/${project.id}`}
      className={cn(
        CARD_SHELL,
        'group border-border-subtle bg-bg-surface transition-all duration-standard hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md',
      )}
    >
      <CardHeader
        squareClassName={TYPE_SQUARE_CLASS[imgKey]}
        label={project.projectType ?? tb('fallback.otherType')}
        right={t('joined', { count: project.contributorCount })}
      />
      {/* The type's colours stay behind the photo, for a cover that fails to load. */}
      <div className={cn('relative aspect-[16/7] overflow-hidden', IMG_CLASS[imgKey])}>
        {project.coverImageUrl && (
          <Image
            src={project.coverImageUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 px-4 pb-2.5 pt-4">
        <h3 className="font-display text-xl leading-snug">{project.title}</h3>
        <p className="line-clamp-2 text-sm leading-normal text-fg-secondary">
          {project.description}
        </p>
        <FactList className="mt-auto pt-1">
          <FactRow icon={MapPin} label={tc('facts.where')}>
            {where}
          </FactRow>
          <FactRow icon={CalendarDays} label={tc('facts.onlineFor')}>
            {online}
          </FactRow>
        </FactList>
      </div>
      <CardFooter className="text-[13px]">
        {project.needsHelpCount > 0 ? (
          <span className="inline-flex items-center whitespace-nowrap rounded-full border border-amber-500/50 bg-amber-500/[0.16] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-400">
            {t('stepsNeedHelp', { count: project.needsHelpCount })}
          </span>
        ) : (
          <span className="inline-flex items-center whitespace-nowrap rounded-full border border-border-strong px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-fg-secondary">
            {t('new')}
          </span>
        )}
        <span className="ml-auto inline-flex items-center gap-1.5 font-semibold text-brand-accent">
          {t('view')}
          <ArrowRight
            className="size-3.5 transition-transform duration-fast group-hover:translate-x-0.5"
            aria-hidden
          />
        </span>
      </CardFooter>
    </Link>
  )
}

/* ── How it works ────────────────────────────────────────────── */

async function HowItWorks() {
  const t = await getTranslations('marketing.how')

  const steps = [
    { num: '01', title: t('step1Title'), desc: t('step1Desc') },
    { num: '02', title: t('step2Title'), desc: t('step2Desc') },
    { num: '03', title: t('step3Title'), desc: t('step3Desc') },
  ]

  return (
    <section id="how" className={cn(CONTAINER, 'scroll-mt-16 pt-20 lg:pt-28')}>
      <div className="flex max-w-[760px] flex-col gap-3">
        <div className={cn(KICKER, 'text-brand-accent')}>{t('kicker')}</div>
        <h2 className={H2}>{t.rich('title', { em: plain })}</h2>
        <p className="text-[17px] leading-relaxed text-fg-secondary">{t('subtitle')}</p>
      </div>

      <ol className="mt-12 grid gap-x-10 gap-y-8 md:grid-cols-3">
        {steps.map((step) => (
          <li key={step.num} className="flex flex-col gap-2.5 border-t border-border-strong pt-5">
            <span className="font-mono text-[13px] text-fg-tertiary" aria-hidden>
              {step.num}
            </span>
            <h3 className="font-display text-2xl leading-tight">{step.title}</h3>
            <p className="text-[15px] leading-relaxed text-fg-secondary">{step.desc}</p>
          </li>
        ))}
      </ol>

      <div className={cn(KICKER, 'mt-16 text-fg-tertiary lg:mt-[72px]')}>{t('audienceKicker')}</div>
      <div className="mt-4 grid gap-6 md:grid-cols-3">
        {AUDIENCES.map((audience) => (
          <Link
            key={audience}
            href={`/for/${audience}`}
            className={cn(
              PANEL,
              'group flex flex-col gap-2.5 p-7 transition-colors duration-fast hover:border-border-strong',
            )}
          >
            <span className="font-display text-[26px] leading-tight">
              {t(`audiences.${audience}.title`)}
            </span>
            <span className="text-[15px] leading-relaxed text-fg-secondary">
              {t(`audiences.${audience}.desc`)}
            </span>
            <span className={cn(ARROW_LINK, 'mt-auto pt-3')}>
              {t('readMore')}
              <ArrowRight className="size-3.5" aria-hidden />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

/* ── Launch waitlist (signed-out only) ───────────────────────── */

async function WaitlistSection() {
  const t = await getTranslations('marketing.waitlist')

  return (
    <section id="notify" className={cn(CONTAINER, 'scroll-mt-16 pt-20 lg:pt-28')}>
      <div className="grid gap-x-16 gap-y-8 rounded-2xl border border-border-default bg-bg-surface p-6 sm:p-12 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-3">
          <div className={cn(KICKER, 'text-brand-accent')}>{t('eyebrow')}</div>
          <h2 className="font-display text-[clamp(1.75rem,2.8vw,2.25rem)] leading-[1.2] tracking-[-0.02em]">
            {t.rich('title', { em: plain })}
          </h2>
          <p className="leading-relaxed text-fg-secondary">{t('subtitle')}</p>
        </div>
        <div className="min-w-0">
          <WaitlistForm />
        </div>
      </div>
    </section>
  )
}

/* ── Final CTA ───────────────────────────────────────────────── */

async function FinalCTA({ isSignedIn }: { isSignedIn: boolean }) {
  const t = await getTranslations('marketing.cta')

  return (
    <section
      className={cn(
        CONTAINER,
        'flex flex-wrap items-center gap-x-12 gap-y-6 pb-20 pt-20 lg:pb-28 lg:pt-[104px]',
      )}
    >
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-2.5">
        <h2 className="font-display text-[clamp(2.25rem,4vw,3.25rem)] leading-[1.1] tracking-[-0.02em]">
          {t.rich('title', { em: plain })}
        </h2>
        <p className="text-[17px] text-fg-secondary">{t('subtitle')}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href="/projects" className={cn(BTN_LG, BTN_LG_PRIMARY)}>
          {t('browseProjects')}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
        <Link href="/dashboard" className={cn(BTN_LG, BTN_LG_SECONDARY)}>
          {t('dashboard')}
        </Link>
        {!isSignedIn && (
          <Link href="/sign-in" className={cn(BTN_LG, BTN_LG_SECONDARY)}>
            {t('signIn')}
          </Link>
        )}
      </div>
    </section>
  )
}
