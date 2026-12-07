/* ================================================================
   Class names shared by the marketing pages (the home page and the
   "Who it's for" pages), so their sections stay in step.
   ================================================================ */

/** The page column: 1200px wide, with the page's side padding. */
export const CONTAINER = 'mx-auto w-full max-w-[1200px] px-5 sm:px-8'

/** The small upper-case line above a heading. Add a text colour. */
export const KICKER = 'text-xs font-semibold uppercase tracking-[0.12em]'

export const H2 = 
  'font-display text-[clamp(1.95rem,3vw,2.45rem)] font-bold leading-[1.15] tracking-[-0.015em]'

/** Large call-to-action buttons. Combine BTN_LG with one of the two looks. */
export const BTN_LG =
  'inline-flex min-h-[52px] items-center justify-center gap-2.5 whitespace-nowrap rounded-xl px-6 text-base font-medium transition-all duration-standard'
export const BTN_LG_PRIMARY =
  'bg-amber-500 text-blue-900 hover:-translate-y-px hover:bg-amber-400 hover:shadow-glow-amber'
export const BTN_LG_SECONDARY =
  'border border-border-strong text-fg-primary hover:bg-hover-overlay-strong'

/** "Explore →": a text link with an arrow. Underlined when it, or its `group` card, is hovered. */
export const ARROW_LINK =
  'inline-flex items-center gap-1.5 text-sm font-semibold text-brand-accent underline-offset-4 hover:underline group-hover:underline'

/** A bordered card on the page background. */
export const PANEL = 'rounded-2xl border border-border-subtle bg-bg-surface'
