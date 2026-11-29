'use client'

import { useState } from 'react'
import { Check, Download, Link2, Plus, Table2, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  Btn,
  Kicker,
  ME,
  RotaGrid,
  SideCard,
  filled,
  gap,
  person,
  type MyAnswers,
  type RotaView,
  type ShiftRow,
  type Slot,
} from './rota-demo-bits'

/* ================================================================
   DEMO ONLY — what the coordinator sees: the rota four weeks ahead,
   setting one up, bringing in a poll, and the draft for next month.
   ================================================================ */

const you = (note = 'you'): Slot => person(ME, note)

/** The live rota. The viewer's own answers change four of the cells. */
function buildRota(my: MyAnswers): ShiftRow[] {
  const myThursday: Slot =
    my.thursday === 'cant'
      ? gap('You asked for cover')
      : my.thursday === 'confirmed'
        ? you()
        : { kind: 'person', name: ME, note: 'not confirmed', unconfirmed: true }

  return [
    {
      day: 'Tuesday',
      time: '17:30–19:00',
      cells: [
        { past: true, slots: [person('Karim'), person('Inès'), person('Tom')] },
        { slots: [person('Karim'), person('Inès'), person('Tom')] },
        { slots: [person('Karim'), person('Inès'), my.coversTom ? you('once') : gap('Tom is away')] },
        { slots: [person('Karim'), person('Inès'), person('Tom')] },
      ],
    },
    {
      day: 'Wednesday',
      time: '17:30–19:00',
      cells: [
        { today: true, slots: [person('Sofia'), person('Marc'), person('Jo', 'once')] },
        { slots: [person('Sofia'), person('Marc'), my.tookWednesday ? you('once') : gap()] },
        { slots: [person('Sofia'), person('Marc'), gap()] },
        { slots: [person('Sofia'), person('Marc'), gap()] },
      ],
    },
    {
      day: 'Thursday',
      time: '17:30–19:00',
      cells: [
        {
          slots: [
            person('Léa'),
            { kind: 'person', name: 'Karim', note: 'not confirmed', unconfirmed: true },
            myThursday,
          ],
        },
        { slots: [person('Karim'), you(), gap('Léa asked for cover')] },
        { slots: [person('Léa'), person('Karim'), you()] },
        { slots: [person('Léa'), person('Karim'), you()] },
      ],
    },
    {
      day: 'Saturday',
      time: '10:00–11:30',
      cells: [
        { slots: my.tookSaturday ? [you('once'), gap(), gap()] : [gap(), gap(), gap()] },
        { slots: [person('Jo', 'once'), gap(), gap()] },
        { slots: [person('Tom', 'once'), person('Aline', 'once'), gap()] },
        { slots: [gap(), gap(), gap()] },
      ],
    },
  ]
}

const WEEKS = ['23 to 29 Nov', '30 Nov to 6 Dec', '7 to 13 Dec', '14 to 20 Dec']

function downloadCsv(rows: ShiftRow[]) {
  const lines = [['Shift', 'Time', 'Week', 'Person', 'Note']]
  for (const row of rows) {
    row.cells.forEach((cell, w) => {
      for (const slot of cell.slots) {
        lines.push([
          row.day,
          row.time,
          WEEKS[w],
          slot.kind === 'person' ? slot.name : '',
          slot.kind === 'person' ? (slot.note ?? '') : slot.label,
        ])
      }
    })
  }
  const csv = lines.map((l) => l.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\r\n')
  // BOM so Excel reads the accents correctly.
  const url = URL.createObjectURL(new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'open-sessions-rota.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export function CoordinatorView({ my }: { my: MyAnswers }) {
  const [copied, setCopied] = useState(false)
  const [askedSaturday, setAskedSaturday] = useState(false)
  const [askedCover, setAskedCover] = useState(false)
  const [nudged, setNudged] = useState(false)

  const rows = buildRota(my)
  const thisWeek = rows.reduce((sum, r) => sum + filled(r.cells[0]), 0)
  const saturday = filled(rows[3].cells[0])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
    } catch {
      /* clipboard blocked — the button still confirms */
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <Kicker>Open sessions</Kicker>
          <h2 className="font-display text-2xl leading-tight tracking-tight">
            This week, {thisWeek} of 12 places are filled.{' '}
            {saturday === 0 ? 'Saturday has nobody yet.' : `Saturday still needs ${3 - saturday}.`}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn onClick={copyLink} className="min-h-9 px-3 text-[13px]">
            {copied ? <Check className="size-3.5" /> : <Link2 className="size-3.5" />}
            {copied ? 'Link copied' : 'Copy sign-up link'}
          </Btn>
          <Btn onClick={() => downloadCsv(rows)} className="min-h-9 px-3 text-[13px]">
            <Download className="size-3.5" />
            Export to Excel
          </Btn>
        </div>
      </div>

      <div className="flex flex-col gap-6 xl:flex-row">
        <section className="flex min-w-0 flex-1 flex-col gap-3">
          <RotaGrid
            label="Rota for the next four weeks"
            showNeeds
            rows={rows}
            weeks={WEEKS.map((w, i) =>
              i === 0 ? (
                <>
                  <strong className="font-semibold text-fg-primary">This week</strong> · {w}
                </>
              ) : (
                w
              ),
            )}
          />
          <p className="text-xs leading-relaxed text-fg-tertiary">
            Regulars are filled in every week without anyone typing. &ldquo;Once&rdquo; is a
            one-off sign-up. A dashed circle is a place that is open or not yet confirmed.
          </p>
        </section>

        <aside className="flex shrink-0 flex-col gap-3 xl:w-[296px]" aria-label="Needs you">
          <div className="flex items-center gap-3">
            <h3 className="font-display text-xl">Needs you</h3>
            <span className="h-px flex-1 bg-white/[0.08]" />
            <span className="text-[13px] text-fg-tertiary">3</span>
          </div>

          <SideCard>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-red-300">
              In 3 days
            </span>
            <span className="font-display text-[17px] leading-snug">
              {saturday === 0 ? 'Saturday 28 Nov has nobody' : `Saturday 28 Nov has ${saturday} of 3`}
            </span>
            <p className="text-[13px] leading-relaxed text-fg-secondary">
              {askedSaturday
                ? 'Asked 6 people just now. Their names appear in the rota as they answer.'
                : 'No regulars on Saturdays. 6 people have helped on a Saturday before.'}
            </p>
            {!askedSaturday && (
              <Btn go className="min-h-9 self-start" onClick={() => setAskedSaturday(true)}>
                Ask those 6
              </Btn>
            )}
          </SideCard>

          <SideCard>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-500">
              Cover wanted
            </span>
            <span className="font-display text-[17px] leading-snug">
              Léa can&rsquo;t make Thursday 3 Dec
            </span>
            <p className="text-[13px] leading-relaxed text-fg-secondary">
              {askedCover
                ? 'You asked Aline. She is free on Thursdays and has done one shift this month.'
                : 'Offered to the group yesterday. Nobody has taken it yet. You don’t need to do anything unless it stays open.'}
            </p>
            {!askedCover && (
              <Btn className="min-h-9 self-start" onClick={() => setAskedCover(true)}>
                Ask someone directly
              </Btn>
            )}
          </SideCard>

          <SideCard>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-fg-tertiary">
              Tomorrow
            </span>
            <span className="font-display text-[17px] leading-snug">
              Karim hasn&rsquo;t confirmed Thursday
            </span>
            <p className="text-[13px] leading-relaxed text-fg-secondary">
              {nudged ? 'Nudge sent just now, by text.' : 'Reminder sent Tuesday at 17:30.'}
            </p>
            {!nudged && (
              <Btn className="min-h-9 self-start" onClick={() => setNudged(true)}>
                Send a nudge
              </Btn>
            )}
          </SideCard>
        </aside>
      </div>
    </div>
  )
}

/* ── Setting up a rota ───────────────────────────────────────────── */

const FIELD =
  'min-h-10 rounded-lg border border-neutral-700 bg-bg-input px-3 text-sm text-fg-primary outline-none focus:border-amber-500'
const LABEL = 'text-[11px] font-semibold uppercase tracking-widest text-fg-tertiary'
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function OptionCard({
  name,
  title,
  text,
  defaultChecked,
}: {
  name: string
  title: string
  text: string
  defaultChecked?: boolean
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-neutral-700 p-3.5 has-[:checked]:border-amber-500 has-[:checked]:bg-accent-soft">
      <input type="radio" name={name} defaultChecked={defaultChecked} className="mt-1 accent-amber-500" />
      <span className="flex flex-col gap-0.5">
        <b className="font-semibold">{title}</b>
        <span className="text-[13px] leading-relaxed text-fg-secondary">{text}</span>
      </span>
    </label>
  )
}

export function SetupView({ go }: { go: (view: RotaView) => void }) {
  const [shifts, setShifts] = useState([
    { id: 1, day: 'Tuesday', time: '17:30–19:00' },
    { id: 2, day: 'Wednesday', time: '17:30–19:00' },
    { id: 3, day: 'Thursday', time: '17:30–19:00' },
    { id: 4, day: 'Saturday', time: '10:00–11:30' },
  ])

  return (
    <section className="mx-auto flex w-full max-w-[920px] flex-col gap-7 rounded-xl border border-white/[0.08] bg-bg-surface p-5 sm:p-8">
      <div className="flex flex-col gap-2">
        <Kicker>New rota</Kicker>
        <h2 className="font-display text-2xl leading-tight tracking-tight">
          When do you need people?
        </h2>
        <p className="max-w-[62ch] text-sm leading-relaxed text-fg-secondary">
          Describe a normal week. The rota fills in every week after that, and you only deal with
          the exceptions.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className={LABEL} htmlFor="rota-name">
          Name
        </label>
        <input id="rota-name" type="text" defaultValue="Open sessions" className={cn(FIELD, 'max-w-[420px]')} />
      </div>

      <div className="flex flex-col gap-2">
        <span className={LABEL}>A normal week</span>
        {shifts.map((s) => (
          <div
            key={s.id}
            className="flex flex-wrap items-center gap-2 rounded-lg border border-white/[0.08] bg-bg-base p-2.5"
          >
            <select aria-label="Day" defaultValue={s.day} className={cn(FIELD, 'w-36')}>
              {DAYS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
            <input aria-label="Time" type="text" defaultValue={s.time} className={cn(FIELD, 'w-32 font-mono')} />
            <span className="flex flex-1 flex-wrap items-center gap-2 text-fg-secondary">
              needs
              <input aria-label="People needed" type="text" defaultValue="3" className={cn(FIELD, 'w-14 text-center font-mono')} />
              people, at least
              <input aria-label="Minimum to open" type="text" defaultValue="2" className={cn(FIELD, 'w-14 text-center font-mono')} />
              to open
            </span>
            <button
              type="button"
              aria-label={`Remove ${s.day} shift`}
              onClick={() => setShifts((list) => list.filter((x) => x.id !== s.id))}
              className="flex size-10 items-center justify-center rounded-lg text-fg-tertiary hover:text-fg-primary"
            >
              <X className="size-4" />
            </button>
          </div>
        ))}
        <Btn
          className="self-start border-dashed"
          onClick={() =>
            setShifts((list) => [...list, { id: Date.now(), day: 'Friday', time: '17:30–19:00' }])
          }
        >
          <Plus className="size-3.5" strokeWidth={2.5} />
          Add a shift
        </Btn>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <fieldset className="flex flex-col gap-2">
          <legend className={cn(LABEL, 'mb-2')}>It runs</legend>
          <OptionCard
            name="runs"
            defaultChecked
            title="All year"
            text="Repeats every week until you pause it. Mark holidays as closed."
          />
          <OptionCard
            name="runs"
            title="For a season"
            text="Between two dates, then it closes itself. For a toad rescue or a festival."
          />
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className={cn(LABEL, 'mb-2')}>Places are filled by</legend>
          <OptionCard
            name="fill"
            defaultChecked
            title="Regulars, then whoever is free"
            text="People keep the same shift each week. Places left over are open to everyone."
          />
          <OptionCard
            name="fill"
            title="Sign-up each time"
            text="Nobody has a fixed shift. Every place is open until someone takes it."
          />
        </fieldset>
      </div>

      <div className="flex flex-col gap-2">
        <span className={LABEL}>Already have this in a spreadsheet or a poll?</span>
        <div className="flex flex-wrap items-center gap-4 rounded-lg border border-dashed border-neutral-700 p-4">
          <Table2 className="size-5 shrink-0 text-fg-tertiary" />
          <span className="min-w-[200px] flex-1 text-sm leading-relaxed text-fg-secondary">
            Paste your sheet or drop the file. We pick out the names, days and times, and you check
            them before anything is sent.
          </span>
          <Btn onClick={() => go('import')}>See an example</Btn>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className={cn(LABEL, 'mb-1')}>So you don&rsquo;t have to chase</span>
        {[
          'Ask each person to confirm 2 days before, by e-mail or text',
          'When someone can’t come, offer their place to the others first',
          'Tell me only when a shift is still below its minimum 3 days before',
        ].map((text) => (
          <label key={text} className="flex min-h-9 items-center gap-2.5 text-sm text-fg-secondary">
            <input type="checkbox" defaultChecked className="size-4 accent-amber-500" />
            {text}
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
        <span className="text-[13px] text-fg-tertiary">
          Volunteers don&rsquo;t need an account to confirm or take a place.
        </span>
        <Btn go onClick={() => go('rota')}>
          Create the rota
        </Btn>
      </div>
    </section>
  )
}

/* ── Bringing in a Doodle or a form ──────────────────────────────── */

type Answer = 'yes' | 'maybe' | 'no'

const IMPORT_COLUMNS = [
  { raw: 'Tue 1 Dec 17:30', mapped: 'Tue 1 Dec' },
  { raw: 'Wed 2 Dec 17:30', mapped: 'Wed 2 Dec' },
  { raw: 'Thu 3 Dec 17:30', mapped: 'Thu 3 Dec' },
  { raw: 'Sat 5 Dec morning', mapped: 'Sat 5 Dec, 10:00', check: true },
  { raw: 'Tue 8 Dec 17:30', mapped: 'Tue 8 Dec' },
]

const IMPORT_ROWS: Array<{ raw: string; match: string; check?: boolean; answers: Answer[] }> = [
  { raw: 'Karim B.', match: 'Karim, already a volunteer', answers: ['yes', 'no', 'no', 'no', 'yes'] },
  { raw: 'Léa', match: 'Léa, already a volunteer', answers: ['no', 'no', 'yes', 'maybe', 'maybe'] },
  { raw: 'sofia.m@…', match: 'Sofia, matched by e-mail', answers: ['no', 'yes', 'no', 'no', 'no'] },
  { raw: 'Hugo', match: 'Hugo, already a volunteer', answers: ['no', 'no', 'no', 'yes', 'no'] },
  { raw: 'Rosie', match: 'New, or is this Rose?', check: true, answers: ['no', 'no', 'no', 'yes', 'no'] },
]

function AnswerMark({ answer }: { answer: Answer }) {
  if (answer === 'yes') {
    return (
      <span role="img" aria-label="Yes" className="inline-flex size-6 items-center justify-center rounded-md bg-amber-500 text-fg-on-accent">
        <Check className="size-3.5" strokeWidth={3} />
      </span>
    )
  }
  if (answer === 'maybe') {
    return (
      <span role="img" aria-label="If need be" className="inline-flex size-6 items-center justify-center rounded-md border-2 border-dashed border-amber-500 text-xs font-bold text-amber-500">
        ?
      </span>
    )
  }
  return <span className="text-fg-faint">–</span>
}

export function ImportView({ go }: { go: (view: RotaView) => void }) {
  const [saturdayOk, setSaturdayOk] = useState(false)
  const [rosie, setRosie] = useState<null | 'same' | 'new'>(null)
  const toCheck = (saturdayOk ? 0 : 1) + (rosie ? 0 : 1)

  return (
    <section className="flex flex-col gap-6 rounded-xl border border-white/[0.08] bg-bg-surface p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Kicker>Bring in availability</Kicker>
          <h2 className="font-display text-2xl leading-tight tracking-tight">
            We read 11 people and 16 dates.{' '}
            {toCheck === 2
              ? 'Two things to check.'
              : toCheck === 1
                ? 'One thing left to check.'
                : 'Everything is matched.'}
          </h2>
          <p className="max-w-[70ch] text-sm leading-relaxed text-fg-secondary">
            Paste the results table from your poll, or drop the file it exports. Nothing changes in
            the rota until you say so.
          </p>
        </div>
        <p className="text-[13px] text-fg-tertiary">
          Works with Doodle, Google Forms, Microsoft Forms, or any table.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-white/[0.08] bg-bg-base px-4 py-3">
        <Table2 className="size-[18px] shrink-0 text-fg-tertiary" />
        <span className="flex-1 font-mono text-[13px] font-medium text-fg-secondary">
          Workshop December.xlsx
        </span>
        <span className="text-[13px] text-fg-tertiary">From Doodle · 12 rows, 17 columns</span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-white/[0.08] bg-bg-base">
        <table className="w-full min-w-[760px] border-separate border-spacing-0 text-[13px]">
          <thead>
            <tr>
              <th scope="col" className="border-b border-white/[0.08] px-3 py-2.5 text-left align-bottom font-normal">
                <span className="mb-1.5 block font-mono text-[11px] font-medium text-fg-tertiary">
                  In your file
                </span>
                <span className="text-xs text-fg-tertiary">matched to</span>
              </th>
              {IMPORT_COLUMNS.map((col) => {
                const open = col.check && !saturdayOk
                return (
                  <th key={col.raw} scope="col" className="border-b border-white/[0.08] px-3 py-2.5 align-bottom font-normal">
                    <span className="mb-1.5 block font-mono text-[11px] font-medium text-fg-tertiary">
                      {col.raw}
                    </span>
                    <span
                      className={cn(
                        'inline-block whitespace-nowrap rounded-full px-2.5 py-[3px] text-xs',
                        open
                          ? 'border-2 border-dashed border-amber-500 font-semibold text-amber-500'
                          : 'border border-neutral-700 bg-bg-surface-2 text-fg-secondary',
                      )}
                    >
                      {col.mapped}
                      {open && '?'}
                    </span>
                  </th>
                )
              })}
              <th scope="col" className="border-b border-white/[0.08] px-3 py-2.5 align-bottom text-xs font-normal text-fg-tertiary">
                11 more dates
              </th>
            </tr>
          </thead>
          <tbody>
            {IMPORT_ROWS.map((row) => {
              const open = row.check && !rosie
              const match = row.check && rosie ? (rosie === 'same' ? 'Rose, already a volunteer' : 'Rosie, added as new') : row.match
              return (
                <tr key={row.raw}>
                  <td className="border-b border-white/[0.08] px-3 py-2.5">
                    <b className="block font-semibold">{row.raw}</b>
                    <span className={cn('text-xs', open ? 'font-semibold text-amber-500' : 'text-fg-tertiary')}>
                      {match}
                    </span>
                  </td>
                  {row.answers.map((a, i) => (
                    <td key={i} className="border-b border-white/[0.08] px-3 py-2.5 text-center">
                      <AnswerMark answer={a} />
                    </td>
                  ))}
                  <td className="border-b border-white/[0.08]" />
                </tr>
              )
            })}
            <tr>
              <td colSpan={7} className="px-3 py-2.5 text-xs text-fg-tertiary">
                6 more people, all matched
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div
          className={cn(
            'flex flex-col gap-2.5 rounded-lg p-4',
            saturdayOk ? 'border border-white/[0.08]' : 'border-2 border-dashed border-amber-500',
          )}
        >
          <span className="font-semibold">&ldquo;Sat 5 Dec morning&rdquo; has no time</span>
          <span className="text-[13px] leading-relaxed text-fg-secondary">
            Your only Saturday shift is 10:00–11:30, so we matched all four Saturdays to it.
          </span>
          {saturdayOk ? (
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-green-300">
              <Check className="size-3.5" strokeWidth={3} />
              Checked
            </span>
          ) : (
            <Btn go className="min-h-9 self-start" onClick={() => setSaturdayOk(true)}>
              That&rsquo;s right
            </Btn>
          )}
        </div>
        <div
          className={cn(
            'flex flex-col gap-2.5 rounded-lg p-4',
            rosie ? 'border border-white/[0.08]' : 'border-2 border-dashed border-amber-500',
          )}
        >
          <span className="font-semibold">Is &ldquo;Rosie&rdquo; the Rose you already have?</span>
          <span className="text-[13px] leading-relaxed text-fg-secondary">
            The poll gave a first name only. Rose helped twice in October.
          </span>
          {rosie ? (
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-green-300">
              <Check className="size-3.5" strokeWidth={3} />
              {rosie === 'same' ? 'Same person' : 'Rosie added'}
            </span>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Btn go className="min-h-9" onClick={() => setRosie('same')}>
                Yes, same person
              </Btn>
              <Btn className="min-h-9" onClick={() => setRosie('new')}>
                No, add Rosie
              </Btn>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
        <span className="inline-flex flex-wrap items-center gap-3 text-[13px] text-fg-tertiary">
          <span aria-hidden className="size-4 rounded bg-amber-500" />
          Yes
          <span aria-hidden className="size-4 rounded border-2 border-dashed border-amber-500" />
          If need be: used only when nobody else is free
        </span>
        <Btn go disabled={toCheck > 0} onClick={() => go('draft')}>
          Use these answers
        </Btn>
      </div>
    </section>
  )
}

/* ── The draft for next month, filled from the answers ───────────── */

const moved = (name: string): Slot => ({ kind: 'person', name, note: 'moved', moved: true })
const DRAFT_WEEKS = ['30 Nov to 6 Dec', '7 to 13 Dec', '14 to 20 Dec', '21 to 27 Dec']

const DRAFT: ShiftRow[] = [
  {
    day: 'Tuesday',
    time: '17:30–19:00',
    cells: [
      { slots: [person('Karim'), person('Inès'), person('Tom')] },
      { slots: [person('Karim'), person('Inès'), moved('Aline')] },
      { slots: [person('Karim'), person('Inès'), person('Tom')] },
      { slots: [person('Karim'), person('Inès'), person('Tom')] },
    ],
  },
  {
    day: 'Wednesday',
    time: '17:30–19:00',
    cells: [0, 1, 2, 3].map(() => ({
      slots: [person('Sofia'), person('Marc', 'no answer'), person('Jo')],
    })),
  },
  {
    day: 'Thursday',
    time: '17:30–19:00',
    cells: [
      { slots: [person('Léa'), you(), person('Aline')] },
      { slots: [person('Léa'), you(), moved('Tom')] },
      { slots: [person('Léa'), you(), person('Aline')] },
      { slots: [], closed: 'Closed on 24 Dec' },
    ],
  },
  {
    day: 'Saturday',
    time: '10:00–11:30',
    cells: [
      { slots: [person('Hugo'), person('Yann'), person('Rose')] },
      { slots: [person('Hugo'), person('Yann'), gap('Nobody free')] },
      { slots: [person('Yann'), gap('Nobody free'), gap('Nobody free')] },
      { slots: [person('Hugo'), person('Yann'), gap('Nobody free')] },
    ],
  },
]

export function DraftView() {
  const [published, setPublished] = useState(false)
  const [askedMore, setAskedMore] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <Kicker>{published ? 'Published · everyone has been told' : 'Draft · not sent yet'}</Kicker>
          <h2 className="font-display text-2xl leading-tight tracking-tight">
            December is filled: 41 of 45 places. Four Saturday places are left.
          </h2>
          <p className="text-[13px] leading-relaxed text-fg-tertiary">
            {published
              ? '12 people got their December shifts by e-mail or text. Each one can confirm or ask for cover from the message.'
              : 'Made from 11 answers. Nobody is told anything until you publish.'}
          </p>
        </div>
        <Btn go disabled={published} onClick={() => setPublished(true)}>
          {published && <Check className="size-4" strokeWidth={3} />}
          {published ? 'Published' : 'Publish and tell everyone'}
        </Btn>
      </div>

      <div className="flex flex-col gap-6 xl:flex-row">
        <section className="min-w-0 flex-1">
          <RotaGrid label="Draft rota for December" rows={DRAFT} weeks={DRAFT_WEEKS} />
        </section>

        <aside className="flex shrink-0 flex-col gap-3 xl:w-[320px]" aria-label="About this draft">
          <SideCard className="gap-2">
            <h3 className="font-display text-[17px] leading-snug">What changed from a normal week</h3>
            <p className="text-[13px] leading-relaxed text-fg-secondary">
              Tom can&rsquo;t come on Tuesday 8 Dec. Aline can&rsquo;t on Thursday 10 Dec. They
              swap that week, so both shifts stay full.
            </p>
          </SideCard>

          <SideCard className="gap-2">
            <h3 className="font-display text-[17px] leading-snug">Rules it followed</h3>
            <ul className="flex flex-col gap-1.5">
              {[
                'Regulars keep their usual shift when they can',
                'Nobody does more than they asked for',
                'Shifts are shared as evenly as possible',
                '“If stuck” answers are a last resort',
              ].map((rule) => (
                <li key={rule} className="flex items-start gap-2.5 text-[13px] leading-snug text-fg-secondary">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-amber-500" strokeWidth={3} />
                  {rule}
                </li>
              ))}
            </ul>
          </SideCard>

          <SideCard className="gap-2">
            <h3 className="font-display text-[17px] leading-snug">Who does how much</h3>
            <dl className="grid grid-cols-[20px_1fr] gap-x-2.5 gap-y-1 text-[13px] leading-snug text-fg-secondary">
              <dt className="font-mono font-medium text-fg-primary">4</dt>
              <dd>Karim, Inès, Tom, Sofia, Marc, Jo, Yann</dd>
              <dt className="font-mono font-medium text-fg-primary">3</dt>
              <dd>Léa, {ME}, Aline, Hugo</dd>
              <dt className="font-mono font-medium text-fg-primary">1</dt>
              <dd>Rose, free on one date only</dd>
            </dl>
          </SideCard>

          <SideCard className="gap-2 border-amber-500">
            <h3 className="font-display text-[17px] leading-snug">Four places nobody can take</h3>
            <p className="text-[13px] leading-relaxed text-fg-secondary">
              {askedMore
                ? 'Asked everyone who has helped on a Saturday before. New answers go into the draft by themselves.'
                : 'Only Hugo and Yann are free on Saturdays, and Hugo is away on the 19th. No rule change fixes this: it needs more people.'}
            </p>
            {!askedMore && (
              <Btn className="min-h-9 self-start" onClick={() => setAskedMore(true)}>
                Ask more people for Saturdays
              </Btn>
            )}
          </SideCard>
        </aside>
      </div>
    </div>
  )
}
