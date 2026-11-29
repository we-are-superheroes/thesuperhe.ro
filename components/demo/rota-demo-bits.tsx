'use client'

import { cn } from '@/lib/utils'
import { gradientFor, initialOf } from '@/lib/avatar'

/* ================================================================
   DEMO ONLY (branch demo/rotas) — shared pieces for the rota demo.
   Everything here is hardcoded: no database, no server actions.
   ================================================================ */

/** The viewer. In the demo this is always Matthew. */
export const ME = 'Matthew'

export type RotaView = 'setup' | 'rota' | 'shifts' | 'availability' | 'import' | 'draft'

/** What the viewer has done in the volunteer screens. Shared with the
 *  coordinator rota so a tap on one screen shows up on the other. */
export interface MyAnswers {
  thursday: 'unconfirmed' | 'confirmed' | 'cant'
  tookSaturday: boolean
  tookWednesday: boolean
  coversTom: boolean
}

export type Slot =
  | { kind: 'person'; name: string; note?: string; unconfirmed?: boolean; moved?: boolean }
  | { kind: 'gap'; label: string }

export interface Cell {
  slots: Slot[]
  past?: boolean
  today?: boolean
  closed?: string
}

export interface ShiftRow {
  day: string
  time: string
  cells: Cell[]
}

export const person = (name: string, note?: string): Slot => ({ kind: 'person', name, note })
export const gap = (label = 'Open place'): Slot => ({ kind: 'gap', label })

export function filled(cell: Cell): number {
  return cell.slots.filter((s) => s.kind === 'person').length
}

export function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-amber-500 before:h-px before:w-5 before:bg-amber-500">
      {children}
    </div>
  )
}

export function Btn({
  go,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { go?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3.5 text-sm transition-colors duration-fast disabled:cursor-default disabled:opacity-60',
        go
          ? 'bg-amber-500 font-semibold text-fg-on-accent hover:bg-amber-400'
          : 'border border-neutral-700 font-medium text-fg-secondary hover:border-neutral-600 hover:text-fg-primary',
        className,
      )}
    />
  )
}

export function Avatar({ name, dashed }: { name: string; dashed?: boolean }) {
  if (dashed) {
    return (
      <span className="flex size-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-dashed border-current text-[10px] font-bold text-fg-tertiary">
        {initialOf(name)}
      </span>
    )
  }
  return (
    <span
      className="flex size-[18px] shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-blue-900"
      style={{ background: gradientFor(name) }}
    >
      {initialOf(name)}
    </span>
  )
}

/** One shift on one week: who is down for it, and how many are missing. */
export function RotaCell({ cell, needs = 3 }: { cell: Cell; needs?: number }) {
  if (cell.closed) {
    return (
      <div className="flex min-h-[124px] items-center justify-center rounded-lg border border-dotted border-neutral-700 px-3 text-center text-[13px] text-fg-tertiary">
        {cell.closed}
      </div>
    )
  }

  const count = filled(cell)
  const missing = needs - count
  const empty = count === 0
  const short = !empty && missing > 0

  const tag = empty
    ? 'Nobody yet'
    : short
      ? `${missing} more needed`
      : cell.past
        ? 'Done'
        : cell.today
          ? 'Today · covered'
          : 'Covered'

  return (
    <div
      className={cn(
        'flex min-h-[124px] flex-col gap-[5px] rounded-lg border px-3 py-2.5',
        empty
          ? 'border-2 border-dashed border-current bg-red-500/10 text-red-300'
          : short
            ? 'border-amber-500 bg-amber-500/[0.09]'
            : 'border-white/[0.08] bg-bg-base',
        cell.today && !short && !empty && 'border-white/[0.15] ring-1 ring-inset ring-border-strong',
        cell.past && 'opacity-55',
      )}
    >
      <div
        className={cn(
          'mb-0.5 flex items-center justify-between gap-2',
          empty ? 'text-red-300' : short ? 'text-amber-500' : 'text-fg-tertiary',
        )}
      >
        <span className="text-[11px] font-semibold uppercase tracking-wider">{tag}</span>
        <span className="font-mono text-xs font-medium">
          {count}/{needs}
        </span>
      </div>
      {cell.slots.map((slot, i) =>
        slot.kind === 'gap' ? (
          <span key={i} className="flex items-center gap-[7px] text-[13px] text-fg-tertiary">
            <span className="size-[18px] shrink-0 rounded-full border-[1.5px] border-dashed border-current" />
            {slot.label}
          </span>
        ) : (
          <span
            key={i}
            className={cn(
              'flex items-center gap-[7px] text-[13px] leading-tight',
              slot.moved || slot.name === ME ? 'font-semibold text-fg-primary' : 'text-fg-secondary',
            )}
          >
            <Avatar name={slot.name} dashed={slot.unconfirmed} />
            {slot.name}
            {slot.note && (
              <span
                className={cn(
                  'ml-auto whitespace-nowrap pl-1 text-[11px] font-normal',
                  slot.moved || slot.note === 'you' ? 'font-semibold text-amber-500' : 'text-fg-tertiary',
                )}
              >
                {slot.note}
              </span>
            )}
          </span>
        ),
      )}
    </div>
  )
}

/** Shifts down the side, weeks across. Scrolls sideways on a phone. */
export function RotaGrid({
  weeks,
  rows,
  showNeeds,
  label,
}: {
  weeks: React.ReactNode[]
  rows: ShiftRow[]
  showNeeds?: boolean
  label: string
}) {
  return (
    <div className="overflow-x-auto pb-1" role="group" aria-label={label}>
      <div className="grid min-w-[760px] grid-cols-[104px_repeat(4,minmax(0,1fr))] gap-2">
        <span />
        {weeks.map((w, i) => (
          <span key={i} className="px-0.5 pb-1.5 text-xs text-fg-tertiary">
            {w}
          </span>
        ))}
        {rows.map((row) => (
          <RowFragment key={row.day} row={row} showNeeds={showNeeds} />
        ))}
      </div>
    </div>
  )
}

function RowFragment({ row, showNeeds }: { row: ShiftRow; showNeeds?: boolean }) {
  return (
    <>
      <div className="flex flex-col gap-0.5 pt-2.5">
        <span className="font-semibold">{row.day}</span>
        <span className="font-mono text-xs font-medium text-fg-tertiary">{row.time}</span>
        {showNeeds && <span className="text-xs text-fg-tertiary">needs 3</span>}
      </div>
      {row.cells.map((cell, i) => (
        <RotaCell key={i} cell={cell} />
      ))}
    </>
  )
}

export function SideCard({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2.5 rounded-xl border border-white/[0.08] bg-bg-surface p-4',
        className,
      )}
    >
      {children}
    </div>
  )
}

/** Frame for the screens a volunteer sees on a phone. */
export function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[390px] flex-col gap-4 rounded-2xl border border-white/[0.08] bg-bg-base px-5 py-6">
      {children}
    </div>
  )
}
