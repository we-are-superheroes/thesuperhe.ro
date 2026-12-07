import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { ExternalLink } from 'lucide-react'
import { AUDIENCES } from '@/lib/audiences'
import { DISCORD_URL } from '@/lib/site'
import { LeavesMark } from '@/components/ui/logo'
import { LocaleSwitcher } from '@/components/ui/locale-switcher'
import { CONTAINER } from '@/components/marketing/styles'

/* ================================================================
   The footer of the marketing pages: the same links as the header,
   in columns, then the small print and the language picker.
   ================================================================ */

/** Inline Swiss flag (official Pantone artwork) — an SVG rather than the
 *  🇨🇭 emoji, which Windows browsers render as the letters "CH". */
function SwissFlag({ className, label }: { className?: string; label: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-label={label} role="img">
      <path d="M0 0h32v32H0z" fill="#da291c" />
      <path d="M13 6h6v7h7v6h-7v7h-6v-7H6v-6h7z" fill="#fff" />
    </svg>
  )
}

const COLUMN = 'flex flex-col gap-2.5 text-sm'
const HEADING = 'font-semibold text-fg-primary'
const LINK = 'text-fg-secondary underline-offset-4 hover:text-fg-primary hover:underline'

export async function SiteFooter() {
  const t = await getTranslations('marketing.footer')
  const tNav = await getTranslations('nav.publicNav')
  const tCommon = await getTranslations('common')

  return (
    <footer className="border-t border-border-subtle bg-bg-surface">
      <div className={`${CONTAINER} pb-7 pt-14`}>
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 font-display text-[21px] font-bold tracking-[-0.01em]">
              <LeavesMark className="size-7" />
              {tCommon('appName')}
            </Link>
            <span className="text-sm text-fg-secondary">{t('tagline')}</span>
          </div>

          <nav aria-label={t('explore')} className={COLUMN}>
            <span className={HEADING}>{t('explore')}</span>
            <Link href="/projects" className={LINK}>
              {t('projects')}
            </Link>
            <Link href="/blueprints" className={LINK}>
              {t('blueprints')}
            </Link>
            <Link href="/map" className={LINK}>
              {t('map')}
            </Link>
          </nav>

          <nav aria-label={tNav('whoFor.label')} className={COLUMN}>
            <span className={HEADING}>{tNav('whoFor.label')}</span>
            {AUDIENCES.map((audience) => (
              <Link key={audience} href={`/for/${audience}`} className={LINK}>
                {tNav(`whoFor.${audience}.short`)}
              </Link>
            ))}
          </nav>

          <nav aria-label={tNav('learn.label')} className={COLUMN}>
            <span className={HEADING}>{tNav('learn.label')}</span>
            <Link href="/home#how" className={LINK}>
              {tNav('learn.howItWorks.title')}
            </Link>
          </nav>

          <nav aria-label={t('community')} className={COLUMN}>
            <span className={HEADING}>{t('community')}</span>
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${LINK} inline-flex items-center gap-1.5`}
            >
              {tNav('learn.discord.short')}
              <ExternalLink className="size-3" aria-hidden />
              <span className="sr-only">{tNav('newTab')}</span>
            </a>
          </nav>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-border-subtle pt-5 text-[13px] text-fg-tertiary">
          {/* The year is passed as text: a number would be grouped ("2,026"). */}
          <span>{t('rights', { year: String(new Date().getFullYear()) })}</span>
          <Link href="/privacy" className="underline-offset-4 hover:text-fg-primary hover:underline">
            {t('privacy')}
          </Link>
          <Link href="/terms" className="underline-offset-4 hover:text-fg-primary hover:underline">
            {t('terms')}
          </Link>
          <LocaleSwitcher className="text-[13px] sm:ml-auto" />
          <span className="inline-flex items-center gap-2">
            {t('createdIn')}
            <SwissFlag className="size-3.5 rounded-[2px]" label={t('swissFlagAlt')} />
          </span>
        </div>
      </div>
    </footer>
  )
}
