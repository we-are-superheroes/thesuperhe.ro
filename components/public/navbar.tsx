import Link from 'next/link'
import { SignOutButton } from '@clerk/nextjs'
import { getTranslations } from 'next-intl/server'
import { ArrowRight, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AUDIENCES } from '@/lib/audiences'
import { DISCORD_URL } from '@/lib/site'
import { LeavesMark } from '@/components/ui/logo'
import { LocaleSwitcher } from '@/components/ui/locale-switcher'
import { MobileMenu, NavMenu } from '@/components/public/nav-menu'

/* ================================================================
   The public header ("Home page and navigation" design): shown on
   the marketing pages and, to anonymous visitors, on the routes that
   need no sign-in (browse, project, blueprint, map and legal pages).

   Wide screens: three direct links, then the "Who it's for" and
   "Learn" menus. Below `xl` everything moves into one full-screen
   menu behind the burger button: the links do not fit beside each
   other on a narrower screen in the longer languages (French, German).
   ================================================================ */

const BAR_LINK =
  'whitespace-nowrap font-medium text-fg-primary transition-colors duration-fast hover:text-brand-accent'
const MENU_ITEM = 'block rounded-xl px-3.5 py-3 transition-colors duration-fast hover:bg-hover-overlay-strong'
const MENU_TITLE = 'flex items-center gap-2 text-[15px] font-semibold text-fg-primary'
const MENU_DESC = 'mt-0.5 block text-[13px] leading-snug text-fg-secondary'
const BTN = 'inline-flex items-center justify-center whitespace-nowrap rounded-md border text-sm font-medium transition-all duration-standard'
const BTN_QUIET = 'border-border-default text-fg-primary hover:border-border-strong hover:bg-hover-overlay'
const BTN_ACCENT =
  'border-amber-500 bg-amber-500 text-blue-900 hover:-translate-y-px hover:bg-amber-400 hover:shadow-glow-amber'
const SHEET_ROW =
  'flex min-h-14 items-center justify-between border-b border-border-subtle font-display text-2xl'
const SHEET_HEADING = 'mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-fg-tertiary'
const SHEET_LINK = 'flex min-h-11 items-center gap-1.5 text-base text-fg-secondary'

export async function PublicNavbar({
  signedIn = false,
  widthClassName = 'max-w-[1280px]',
}: {
  /** A signed-in visitor on a marketing page gets "Dashboard" and "Sign out". */
  signedIn?: boolean
  /** Matches the header to the width of the page below it. */
  widthClassName?: string
}) {
  const t = await getTranslations('nav.publicNav')
  const tCommon = await getTranslations('common')

  const brand = (
    <Link href="/" className="flex items-center gap-2 sm:gap-2.5">
      <LeavesMark className="size-7 sm:size-[30px]" />
      <span className="whitespace-nowrap font-display text-[17px] font-bold tracking-[-0.01em] sm:text-[21px]">
        {tCommon('appName')}
      </span>
    </Link>
  )

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle bg-bg-glass backdrop-blur-2xl backdrop-saturate-[1.4]">
      {/* Fixed height (not padding-derived) so sticky elements below the bar
          can use an exact top offset (the project page's tab bar). */}
      <div
        className={cn(
          'mx-auto flex h-14 items-center gap-4 px-4 sm:h-16 sm:px-8 xl:gap-7',
          widthClassName,
        )}
      >
        {brand}

        <nav
          aria-label={t('mainAriaLabel')}
          className="hidden items-center gap-6 text-sm xl:flex"
        >
          <Link href="/projects" className={BAR_LINK}>
            {t('browseProjects')}
          </Link>
          <Link href="/blueprints" className={BAR_LINK}>
            {t('browseBlueprints')}
          </Link>
          <Link href="/map" className={BAR_LINK}>
            {t('map')}
          </Link>
          <span className="h-5 w-px bg-border-default" aria-hidden />
          <NavMenu label={t('whoFor.label')} wide>
            {AUDIENCES.map((audience) => (
              <Link key={audience} href={`/for/${audience}`} className={MENU_ITEM}>
                <span className={MENU_TITLE}>{t(`whoFor.${audience}.title`)}</span>
                <span className={MENU_DESC}>{t(`whoFor.${audience}.desc`)}</span>
              </Link>
            ))}
          </NavMenu>
          <NavMenu label={t('learn.label')}>
            <Link href="/home#how" className={MENU_ITEM}>
              <span className={MENU_TITLE}>{t('learn.howItWorks.title')}</span>
              <span className={MENU_DESC}>{t('learn.howItWorks.desc')}</span>
            </Link>
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(MENU_ITEM, 'mt-1.5 rounded-t-none border-t border-border-subtle pt-3.5')}
            >
              <span className="mb-0.5 block text-xs font-semibold text-fg-tertiary">
                {t('learn.community')}
              </span>
              <span className={MENU_TITLE}>
                {t('learn.discord.short')}
                <ExternalLink className="size-3.5" aria-hidden />
                <span className="sr-only">{t('newTab')}</span>
              </span>
              <span className={MENU_DESC}>{t('learn.discord.desc')}</span>
            </a>
          </NavMenu>
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          <LocaleSwitcher className="mr-1 hidden xl:inline-flex" />
          {signedIn ? (
            <>
              <Link href="/dashboard" className={cn(BTN, BTN_QUIET, 'hidden h-11 px-4 sm:inline-flex')}>
                {t('dashboard')}
              </Link>
              <SignOutButton>
                <button className={cn(BTN, BTN_ACCENT, 'h-11 cursor-pointer px-3 sm:px-4')}>
                  {t('signOut')}
                </button>
              </SignOutButton>
            </>
          ) : (
            <>
              <Link href="/sign-in" className={cn(BTN, BTN_QUIET, 'hidden h-11 px-4 sm:inline-flex')}>
                {t('signIn')}
              </Link>
              <Link href="/sign-up" className={cn(BTN, BTN_ACCENT, 'h-11 px-3 sm:px-4')}>
                {t('getStarted')}
              </Link>
            </>
          )}

          <MobileMenu
            openLabel={t('openMenu')}
            closeLabel={t('closeMenu')}
            title={brand}
            className="xl:hidden"
          >
            <nav aria-label={t('mainAriaLabel')} className="flex flex-1 flex-col px-5 pt-3">
              {(
                [
                  ['/projects', t('browseProjects')],
                  ['/blueprints', t('browseBlueprints')],
                  ['/map', t('map')],
                ] as const
              ).map(([href, label]) => (
                <Link key={href} href={href} className={SHEET_ROW}>
                  {label}
                  <ArrowRight className="size-[18px] text-brand-accent" aria-hidden />
                </Link>
              ))}
              <div className="mt-7 grid grid-cols-2 gap-6 pb-6">
                <div className="flex flex-col">
                  <span className={SHEET_HEADING}>{t('whoFor.label')}</span>
                  {AUDIENCES.map((audience) => (
                    <Link key={audience} href={`/for/${audience}`} className={SHEET_LINK}>
                      {t(`whoFor.${audience}.short`)}
                    </Link>
                  ))}
                </div>
                <div className="flex flex-col">
                  <span className={SHEET_HEADING}>{t('learn.label')}</span>
                  <Link href="/home#how" className={SHEET_LINK}>
                    {t('learn.howItWorks.title')}
                  </Link>
                  <span className={cn(SHEET_HEADING, 'mt-3 border-t border-border-subtle pt-4')}>
                    {t('learn.community')}
                  </span>
                  <a
                    href={DISCORD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={SHEET_LINK}
                  >
                    {t('learn.discord.short')}
                    <ExternalLink className="size-3.5" aria-hidden />
                    <span className="sr-only">{t('newTab')}</span>
                  </a>
                </div>
              </div>
            </nav>
            <div className="flex shrink-0 flex-col gap-2.5 border-t border-border-subtle bg-bg-surface p-5">
              {signedIn ? (
                <Link href="/dashboard" className={cn(BTN, BTN_ACCENT, 'min-h-[52px] rounded-xl text-base')}>
                  {t('dashboard')}
                </Link>
              ) : (
                <>
                  <Link href="/sign-up" className={cn(BTN, BTN_ACCENT, 'min-h-[52px] rounded-xl text-base')}>
                    {t('getStarted')}
                  </Link>
                  <Link
                    href="/sign-in"
                    className={cn(BTN, 'min-h-[52px] rounded-xl border-border-strong text-base text-fg-primary')}
                  >
                    {t('signIn')}
                  </Link>
                </>
              )}
              <LocaleSwitcher className="min-h-8 justify-center text-[13px]" />
            </div>
          </MobileMenu>
        </div>
      </div>
    </header>
  )
}
