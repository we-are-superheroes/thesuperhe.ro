import type { Metadata } from 'next'
import Image, { type StaticImageData } from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import { getTranslations } from 'next-intl/server'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import associationsPhoto from '@/public/audience/associations_l.jpg'
import enterprisesPhoto from '@/public/audience/enterprises_l.jpg'
import individualsPhoto from '@/public/audience/individuals_l.jpg'
import { AUDIENCES, AUDIENCE_POINTS, isAudience, type Audience } from '@/lib/audiences'
import { PublicNavbar } from '@/components/public/navbar'
import { SiteFooter } from '@/components/marketing/site-footer'
import {
  ARROW_LINK,
  BTN_LG,
  BTN_LG_PRIMARY,
  BTN_LG_SECONDARY,
  CONTAINER,
  KICKER,
  PANEL,
} from '@/components/marketing/styles'

/* ================================================================
   /for/[audience] — the "Who it's for" pages: individuals,
   associations and enterprises. One simple page each: what the
   platform does for that kind of visitor, and where to start.
   All text lives in the `marketing` catalog under `audience`.
   ================================================================ */

/**
 * The title photo of each page, from Pixabay (free to use, no credit needed),
 * 1920 px wide. The full-size originals are kept beside them as `*_o.jpg`,
 * out of git:
 *   individuals  — one pair of hands planting, by Lynniet17 (photo 5315602; its right
 *                  edge is cut off, where a clothing logo was)
 *   associations — a group carrying away what they cleaned up, by Peggy_Marco (2290949)
 *   enterprises  — four people arm in arm, looking out over a field, by Dimhou (3575167)
 * They only set the mood, so they carry no alt text.
 */
/**
 * For a photo whose subject is in its middle: on wide screens the photo is
 * laid out wider than the page, which moves its middle to the right of the
 * text box (the far right of the photo is cut off).
 */
const OFF_CENTRE = 'lg:right-auto lg:w-[125%]'

const PHOTOS: Record<Audience, { src: StaticImageData; className?: string }> = {
  individuals: { src: individualsPhoto, className: OFF_CENTRE },
  associations: { src: associationsPhoto },
  enterprises: { src: enterprisesPhoto, className: OFF_CENTRE },
}

type Params = Promise<{ audience: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { audience } = await params
  if (!isAudience(audience)) return {}
  const t = await getTranslations('meta.audience')
  return {
    title: t(`${audience}.title`),
    description: t(`${audience}.description`),
  }
}

export default async function AudiencePage({ params }: { params: Params }) {
  const { audience } = await params
  if (!isAudience(audience)) notFound()

  const [{ userId }, t, tHow, tNav] = await Promise.all([
    auth(),
    getTranslations('marketing.audience'),
    getTranslations('marketing.how'),
    getTranslations('nav.publicNav'),
  ])
  const signedIn = !!userId
  // Typed keys cannot be built from two variables, so the points are read
  // through a plain string key (tests/i18n-catalogs.test.ts checks they exist).
  const point = t as unknown as (key: string) => string

  // Individuals start by looking around; organisations start by asking for their page.
  const actions =
    audience === 'individuals'
      ? [
          { href: '/projects', label: t('browseProjects') },
          ...(signedIn ? [] : [{ href: '/sign-up', label: t('getStarted') }]),
        ]
      : [
          { href: '/orgs/request', label: t('requestOrg') },
          audience === 'associations'
            ? { href: '/blueprints', label: t('browseBlueprints') }
            : { href: '/projects', label: t('browseProjects') },
        ]

  return (
    <>
      <PublicNavbar signedIn={signedIn} widthClassName="max-w-[1200px]" />
      <main>
        {/* Like the home page hero: on wide screens the photo fills the
            section and the text sits in a box over its left side. On
            narrower screens the photo is a band above the text. */}
        <section className="relative overflow-hidden border-b border-border-subtle">
          <div
            className={cn(
              'relative aspect-[16/9] bg-bg-surface lg:absolute lg:inset-0 lg:aspect-auto',
              PHOTOS[audience].className,
            )}
          >
            <Image
              src={PHOTOS[audience].src}
              alt=""
              fill
              priority
              placeholder="blur"
              sizes="100vw"
              className="object-cover"
            />
          </div>
          <div className={cn(CONTAINER, 'relative flex items-center py-10 lg:min-h-[600px] lg:py-16')}>
            <div className="flex w-full flex-col gap-5 lg:max-w-[540px] lg:rounded-2xl lg:border lg:border-border-default lg:bg-bg-base lg:p-10 lg:shadow-xl">
              <div className={cn(KICKER, 'text-fg-tertiary')}>{t('kicker')}</div>
              <h1 className="font-display text-[clamp(2.4rem,4vw,3.25rem)] leading-[1.08] tracking-[-0.025em]">
                {t(`${audience}.title`)}
              </h1>
              <p className="text-lg leading-[1.55] text-fg-secondary">{t(`${audience}.lead`)}</p>
              <div className="mt-1 flex flex-wrap gap-3">
                {actions.map((action, index) => (
                  <Link
                    key={action.href}
                    href={action.href}
                    className={cn(BTN_LG, index === 0 ? BTN_LG_PRIMARY : BTN_LG_SECONDARY)}
                  >
                    {action.label}
                    {index === 0 && <ArrowRight className="size-4" aria-hidden />}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className={cn(CONTAINER, 'pt-16 lg:pt-24')}>
          <h2 className={cn(KICKER, 'text-brand-accent')}>{t('pointsTitle')}</h2>
          <ul className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {AUDIENCE_POINTS[audience].map((key) => (
              <li key={key} className="flex flex-col gap-2.5 border-t border-border-strong pt-5">
                <h3 className="font-display text-2xl leading-tight">
                  {point(`${audience}.points.${key}.title`)}
                </h3>
                <p className="text-[15px] leading-relaxed text-fg-secondary">
                  {point(`${audience}.points.${key}.body`)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className={cn(CONTAINER, 'pb-20 pt-16 lg:pb-28 lg:pt-24')}>
          <h2 className={cn(KICKER, 'text-fg-tertiary')}>{t('othersTitle')}</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            {AUDIENCES.filter((other) => other !== audience).map((other) => (
              <Link
                key={other}
                href={`/for/${other}`}
                className={cn(
                  PANEL,
                  'group flex flex-col gap-2.5 p-7 transition-colors duration-fast hover:border-border-strong',
                )}
              >
                <span className="font-display text-[26px] leading-tight">
                  {tNav(`whoFor.${other}.title`)}
                </span>
                <span className="text-[15px] leading-relaxed text-fg-secondary">
                  {tNav(`whoFor.${other}.desc`)}
                </span>
                <span className={cn(ARROW_LINK, 'mt-auto pt-3')}>
                  {tHow('readMore')}
                  <ArrowRight className="size-3.5" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
