'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { type MyAnswers, type RotaView } from './rota-demo-bits'
import { CoordinatorView, DraftView, ImportView, SetupView } from './rota-demo-coordinator'
import { AvailabilityView, ShiftsView } from './rota-demo-volunteer'

/* ================================================================
   DEMO ONLY (branch demo/rotas) — the Rota tab on the bike workshop
   project. Six screens from the rota design, with hardcoded people
   and dates. Nothing is saved: a reload puts everything back.
   ================================================================ */

const VIEWS: Array<{ key: RotaView; label: string; who: string }> = [
  { key: 'rota', label: 'The rota', who: 'What the coordinator sees: the next four weeks, and only the things that need a decision.' },
  { key: 'shifts', label: 'My shifts', who: 'What a volunteer sees on a phone. Answer here, then look at the rota again.' },
  { key: 'setup', label: 'Set up', who: 'How a coordinator starts a rota: describe one normal week.' },
  { key: 'availability', label: 'Availability', who: 'Before each month, every volunteer answers one question from a link.' },
  { key: 'import', label: 'Import a poll', who: 'Or the coordinator brings in the answers from a Doodle or a form.' },
  { key: 'draft', label: 'December draft', who: 'The rota fills itself from the answers. The coordinator checks it and publishes.' },
]

export function RotaDemo() {
  const [view, setView] = useState<RotaView>('rota')
  const [my, setMyState] = useState<MyAnswers>({
    thursday: 'unconfirmed',
    tookSaturday: false,
    tookWednesday: false,
    coversTom: false,
  })
  const setMy = (patch: Partial<MyAnswers>) => setMyState((prev) => ({ ...prev, ...patch }))
  const current = VIEWS.find((v) => v.key === view) ?? VIEWS[0]

  return (
    <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-6 p-4 sm:p-6 lg:p-10">
      <div className="flex flex-col gap-3">
        <nav aria-label="Rota screens" className="flex gap-1.5 overflow-x-auto pb-1">
          {VIEWS.map((v, i) => (
            <button
              key={v.key}
              type="button"
              aria-current={view === v.key ? 'page' : undefined}
              onClick={() => setView(v.key)}
              className={cn(
                'flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[13px] transition-colors duration-fast',
                view === v.key
                  ? 'border-amber-500 bg-accent-soft font-semibold text-amber-500'
                  : 'border-neutral-700 font-medium text-fg-secondary hover:border-neutral-600 hover:text-fg-primary',
              )}
            >
              <span className="font-mono text-[11px] opacity-70">{i + 1}</span>
              {v.label}
            </button>
          ))}
        </nav>
        <p className="text-[13px] leading-relaxed text-fg-tertiary">
          {current.who}{' '}
          <span className="whitespace-nowrap">
            Demo data: today is Wednesday 25 November.
          </span>
        </p>
      </div>

      {/* All six stay mounted, so what you did on one screen is still
          there when you come back to it. */}
      <div hidden={view !== 'rota'}>
        <CoordinatorView my={my} />
      </div>
      <div hidden={view !== 'shifts'}>
        <ShiftsView my={my} setMy={setMy} />
      </div>
      <div hidden={view !== 'setup'}>
        <SetupView go={setView} />
      </div>
      <div hidden={view !== 'availability'}>
        <AvailabilityView />
      </div>
      <div hidden={view !== 'import'}>
        <ImportView go={setView} />
      </div>
      <div hidden={view !== 'draft'}>
        <DraftView />
      </div>
    </div>
  )
}
