'use client'

import { useState } from 'react'
import { Check, Repeat, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { gradientFor } from '@/lib/avatar'
import { Btn, ME, PhoneFrame, type MyAnswers } from './rota-demo-bits'

/* ================================================================
   DEMO ONLY — what a volunteer sees on a phone: their own shifts,
   and the one question they answer before next month's rota is made.
   ================================================================ */

const WHEN = 'font-mono text-xs font-medium text-fg-tertiary'
const SLOT = 'flex items-center gap-3 rounded-xl border border-white/[0.08] bg-bg-surface py-3 pl-4 pr-3'

export function ShiftsView({
  my,
  setMy,
}: {
  my: MyAnswers
  setMy: (patch: Partial<MyAnswers>) => void
}) {
  return (
    <PhoneFrame>
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-widest text-amber-500">
          Community bike workshop
        </span>
        <h2 className="font-display text-[26px] leading-tight tracking-tight">Your shifts</h2>
      </div>

      <section
        aria-label="Your next shift"
        className={cn(
          'flex flex-col gap-3 rounded-xl border bg-bg-surface p-5',
          my.thursday === 'unconfirmed' ? 'border-amber-500' : 'border-white/[0.08]',
        )}
      >
        <span
          className={cn(
            'text-[11px] font-semibold uppercase tracking-wider',
            my.thursday === 'confirmed' ? 'text-green-300' : 'text-amber-500',
          )}
        >
          {my.thursday === 'unconfirmed'
            ? 'Tomorrow · please confirm'
            : my.thursday === 'confirmed'
              ? 'Tomorrow · confirmed'
              : 'Tomorrow · you can’t come'}
        </span>
        <div className="flex flex-col gap-1">
          <span className="font-display text-[22px] leading-tight">Thursday 26 November</span>
          <span className="font-mono text-sm font-medium text-fg-secondary">17:30–19:00</span>
        </div>
        <div className="flex items-center gap-2 text-[13px] text-fg-secondary">
          <Users className="size-3.5 shrink-0" />
          With Léa and Karim
        </div>

        {my.thursday === 'unconfirmed' ? (
          <>
            <div className="grid grid-cols-2 gap-2">
              <Btn go className="min-h-11" onClick={() => setMy({ thursday: 'confirmed' })}>
                I&rsquo;ll be there
              </Btn>
              <Btn className="min-h-11" onClick={() => setMy({ thursday: 'cant' })}>
                I can&rsquo;t make it
              </Btn>
            </div>
            <p className="text-xs leading-relaxed text-fg-tertiary">
              If you can&rsquo;t, your place is offered to the others straight away. No need to
              write to the coordinator.
            </p>
          </>
        ) : (
          <>
            <p className="text-[13px] leading-relaxed text-fg-secondary">
              {my.thursday === 'confirmed'
                ? `Thank you, ${ME}. See you at 17:30.`
                : 'Your place is now offered to the others. We will tell you when someone takes it.'}
            </p>
            <Btn className="min-h-11 self-start" onClick={() => setMy({ thursday: 'unconfirmed' })}>
              Change my answer
            </Btn>
          </>
        )}
      </section>

      <div className={SLOT}>
        <Repeat className="size-4 shrink-0 text-fg-tertiary" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-semibold">Every Thursday</span>
          <span className="text-xs text-fg-tertiary">Your regular shift. Next after this: 3 Dec</span>
        </div>
      </div>

      <div className="mt-1 flex items-center gap-3">
        <h3 className="font-display text-xl">Could you help here?</h3>
        <span className="h-px flex-1 bg-white/[0.08]" />
      </div>

      <div
        className={cn(
          SLOT,
          !my.tookSaturday && 'border-2 border-dashed border-current text-red-300',
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-semibold text-fg-primary">Saturday 28 Nov</span>
          <span className={WHEN}>10:00–11:30</span>
          <span className={cn('text-xs font-semibold', my.tookSaturday ? 'text-green-300' : 'text-red-300')}>
            {my.tookSaturday ? 'You have a place · 2 more needed' : 'Nobody yet · needs 3'}
          </span>
        </div>
        <Btn
          go={!my.tookSaturday}
          className="min-h-11"
          onClick={() => setMy({ tookSaturday: !my.tookSaturday })}
        >
          {my.tookSaturday ? 'Give it back' : 'Take a place'}
        </Btn>
      </div>

      <div className={SLOT}>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-semibold">Wednesday 2 Dec</span>
          <span className={WHEN}>17:30–19:00</span>
          <span className={cn('text-xs font-semibold', my.tookWednesday ? 'text-green-300' : 'text-amber-500')}>
            {my.tookWednesday ? 'You have a place · with Sofia and Marc' : '1 more needed · with Sofia and Marc'}
          </span>
        </div>
        <Btn className="min-h-11" onClick={() => setMy({ tookWednesday: !my.tookWednesday })}>
          {my.tookWednesday ? 'Give it back' : 'Take a place'}
        </Btn>
      </div>

      <div className={SLOT}>
        <span
          aria-hidden
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-blue-900"
          style={{ background: gradientFor('Tom') }}
        >
          T
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-semibold">Tom is away Tuesday 8 Dec</span>
          <span className={WHEN}>17:30–19:00</span>
          <span className={cn('text-xs', my.coversTom ? 'font-semibold text-green-300' : 'text-fg-tertiary')}>
            {my.coversTom ? 'You are covering. Tom has been told.' : 'He is looking for someone to cover'}
          </span>
        </div>
        <Btn className="min-h-11" onClick={() => setMy({ coversTom: !my.coversTom })}>
          {my.coversTom ? 'Undo' : 'Cover'}
        </Btn>
      </div>
    </PhoneFrame>
  )
}

/* ── "When can you help in December?" ────────────────────────────── */

type Pick = 'none' | 'yes' | 'stuck' | 'closed'

const INITIAL: Array<{ day: string; time: string; dates: number[]; picks: Pick[] }> = [
  { day: 'Tuesdays', time: '17:30–19:00', dates: [1, 8, 15, 22], picks: ['none', 'stuck', 'none', 'none'] },
  { day: 'Wednesdays', time: '17:30–19:00', dates: [2, 9, 16, 23], picks: ['none', 'none', 'none', 'none'] },
  { day: 'Thursdays', time: '17:30–19:00', dates: [3, 10, 17, 24], picks: ['yes', 'yes', 'yes', 'closed'] },
  { day: 'Saturdays', time: '10:00–11:30', dates: [5, 12, 19, 26], picks: ['stuck', 'none', 'none', 'none'] },
]

const NEXT: Record<Pick, Pick> = { none: 'yes', yes: 'stuck', stuck: 'none', closed: 'closed' }
const OFTEN = ['Once a week', 'Twice', 'No limit']

export function AvailabilityView() {
  const [picks, setPicks] = useState(INITIAL.map((r) => r.picks))
  const [often, setOften] = useState(OFTEN[0])
  const [sent, setSent] = useState(false)

  const tap = (r: number, d: number) =>
    setPicks((all) => all.map((row, i) => (i === r ? row.map((p, j) => (j === d ? NEXT[p] : p)) : row)))

  // "All" says yes to the whole row; tapped again when every date is a yes, it clears it.
  const tapAll = (r: number) =>
    setPicks((all) =>
      all.map((row, i) => {
        if (i !== r) return row
        const allYes = row.every((p) => p === 'yes' || p === 'closed')
        return row.map((p) => (p === 'closed' ? p : allYes ? 'none' : 'yes'))
      }),
    )

  const yesCount = picks.flat().filter((p) => p === 'yes').length
  const stuckCount = picks.flat().filter((p) => p === 'stuck').length

  if (sent) {
    return (
      <PhoneFrame>
        <span className="flex size-11 items-center justify-center rounded-full bg-amber-500 text-fg-on-accent">
          <Check className="size-5" strokeWidth={3} />
        </span>
        <h2 className="font-display text-[26px] leading-tight tracking-tight">
          Thank you, {ME}. That&rsquo;s all we need.
        </h2>
        <p className="text-sm leading-relaxed text-fg-secondary">
          You said yes to {yesCount} {yesCount === 1 ? 'date' : 'dates'}
          {stuckCount > 0 && ` and “only if you’re stuck” to ${stuckCount}`}, at
          most {often.toLowerCase()}.
        </p>
        <p className="text-[13px] leading-relaxed text-fg-tertiary">
          You&rsquo;ll get your shifts once the rota is made. You can change your answer until
          then.
        </p>
        <Btn className="min-h-11 self-start" onClick={() => setSent(false)}>
          Change my answer
        </Btn>
      </PhoneFrame>
    )
  }

  return (
    <PhoneFrame>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold uppercase tracking-widest text-amber-500">
          Community bike workshop
        </span>
        <h2 className="font-display text-[26px] leading-tight tracking-tight">
          {ME}, when can you help in December?
        </h2>
        <p className="text-[13px] leading-relaxed text-fg-secondary">
          Tap once for yes, twice for &ldquo;only if you&rsquo;re stuck&rdquo;. Leave the rest
          empty.
        </p>
      </div>

      {INITIAL.map((row, r) => (
        <div key={row.day} className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <b className="font-semibold">{row.day}</b>
            <span className={WHEN}>{row.time}</span>
          </div>
          <div className="grid grid-cols-[repeat(4,minmax(0,1fr))_56px] gap-1.5">
            {row.dates.map((date, d) => {
              const p = picks[r][d]
              return (
                <button
                  key={date}
                  type="button"
                  disabled={p === 'closed'}
                  aria-pressed={p === 'yes' ? true : p === 'stuck' ? 'mixed' : false}
                  onClick={() => tap(r, d)}
                  className={cn(
                    'flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg text-[13px] font-medium leading-none',
                    p === 'yes' && 'bg-amber-500 font-bold text-fg-on-accent',
                    p === 'stuck' && 'border-2 border-dashed border-amber-500 font-semibold text-amber-500',
                    p === 'none' && 'border border-neutral-700 text-fg-tertiary hover:border-neutral-600',
                    p === 'closed' && 'border border-dotted border-neutral-700 text-fg-tertiary opacity-50',
                  )}
                >
                  {date}
                  {p !== 'none' && (
                    <small className="text-[10px] font-semibold uppercase tracking-wider">
                      {p === 'yes' ? 'yes' : p === 'stuck' ? 'if stuck' : 'closed'}
                    </small>
                  )}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => tapAll(r)}
              className="min-h-12 rounded-lg border border-dashed border-neutral-700 text-xs font-medium text-fg-tertiary hover:border-neutral-600 hover:text-fg-secondary"
            >
              All
            </button>
          </div>
        </div>
      ))}

      <div className="mt-1 flex flex-col gap-2">
        <b className="font-semibold">How often at most?</b>
        <div className="grid grid-cols-3 gap-0.5 rounded-lg border border-neutral-700 bg-bg-surface p-[3px]">
          {OFTEN.map((o) => (
            <button
              key={o}
              type="button"
              aria-pressed={often === o}
              onClick={() => setOften(o)}
              className={cn(
                'min-h-10 rounded-md text-[13px] font-medium',
                often === o
                  ? 'bg-accent-soft font-semibold text-amber-500 ring-1 ring-inset ring-amber-500'
                  : 'text-fg-tertiary hover:text-fg-secondary',
              )}
            >
              {o}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-2 flex flex-col gap-2.5">
        <Btn go className="min-h-12 text-[15px]" onClick={() => setSent(true)}>
          Send my availability
        </Btn>
        <p className="text-center text-xs leading-relaxed text-fg-tertiary">
          You&rsquo;ll get your shifts once the rota is made. You can change your answer until
          then.
        </p>
      </div>
    </PhoneFrame>
  )
}
