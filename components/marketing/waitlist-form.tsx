'use client'

import { useState, useTransition } from 'react'
import { useTranslations } from 'next-intl'
import { ArrowRight, Check, CheckCircle2, MailCheck } from 'lucide-react'
import { subscribeWaitlistAction } from '@/app/(marketing)/waitlist-actions'

/* ================================================================
   Guest "notify me when projects go live" form — the right column of
   the Launching-soon card (Claude Design "notify" section). Double
   opt-in: a successful submit swaps the form for the "check your
   inbox to confirm" state.
   ================================================================ */

export function WaitlistForm() {
  const t = useTranslations('marketing')
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'done' | 'throttled'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    startTransition(async () => {
      const result = await subscribeWaitlistAction(email)
      if (result.success) setState(result.data.throttled ? 'throttled' : 'done')
      else setError(result.error)
    })
  }

  if (state !== 'idle') {
    const throttled = state === 'throttled'
    const Icon = throttled ? MailCheck : CheckCircle2
    return (
      <div
        className="flex items-start gap-3 rounded-2xl border border-brand-accent bg-bg-surface-2 p-5"
        role="status"
        aria-live="polite"
      >
        <Icon className="size-7 shrink-0 text-amber-500" />
        <div>
          <strong className="mb-1 block font-display text-xl font-normal">
            {t(throttled ? 'waitlist.throttled.title' : 'waitlist.success.title')}
          </strong>
          <p className="text-sm leading-relaxed text-fg-secondary">
            {t(throttled ? 'waitlist.throttled.body' : 'waitlist.success.body')}
          </p>
        </div>
      </div>
    )
  }

  const perks = [t('waitlist.perks.noAccount'), t('waitlist.perks.noSpam'), t('waitlist.perks.unsubscribe')]

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor="waitlist-email" className="mb-3 block text-sm font-semibold text-fg-primary">
        {t('waitlist.label')}
      </label>
      <div className="flex flex-wrap gap-2.5">
        <input
          id="waitlist-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t('waitlist.placeholder')}
          className="min-h-12 min-w-0 flex-[1_1_220px] rounded-lg border border-border-strong bg-bg-base px-3.5 text-[15px] text-fg-primary transition-colors duration-fast placeholder:text-fg-tertiary focus:border-brand-accent"
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-[15px] font-medium text-blue-900 transition-all duration-standard hover:-translate-y-px hover:bg-amber-400 hover:shadow-glow-amber disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? t('waitlist.submitting') : t('waitlist.submit')}
          {!pending && <ArrowRight className="size-4" aria-hidden />}
        </button>
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-300" role="alert">
          {error}
        </p>
      )}

      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-fg-secondary">
        {perks.map((perk) => (
          <li key={perk} className="flex items-center gap-1.5">
            <Check className="size-3.5 shrink-0 text-brand-accent" strokeWidth={2.5} aria-hidden />
            {perk}
          </li>
        ))}
      </ul>

      <p className="mt-3 text-xs leading-normal text-fg-tertiary">
        {t.rich('waitlist.fineprint', {
          privacy: (chunks) => (
            <a href="/privacy" className="underline">
              {chunks}
            </a>
          ),
        })}
      </p>
    </form>
  )
}
