'use client'

import { useState } from 'react'
import { Award, Check, FileSpreadsheet, FileText, Loader2, Lock, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  DEMO_COMPANY_NAME,
  DEMO_COMPANY_PERIOD,
  OUTSIDE_ORG,
  companyStats,
  type CompanyStats,
} from '@/lib/demo-company'

/* ================================================================
   DEMO ONLY (branch demo/rotas) — impact reporting for the made-up
   company on its organisation page. The numbers come from the same
   file that seeds the database (lib/demo-company.ts), so they match
   the real hours shown elsewhere on the page. The report buttons
   make no files: they show what the reports would contain.
   ================================================================ */

const h = (n: number) => n.toLocaleString('en-GB', { maximumFractionDigits: 1 })
const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0)

const CARD = 'rounded-2xl border border-white/[0.08] bg-bg-surface'
const SMALL_HEAD = 'text-xs font-semibold uppercase tracking-widest text-fg-tertiary'

export function CompanyImpact({ isAdmin }: { isAdmin: boolean }) {
  const s = companyStats()
  const maxQuarter = Math.max(1, ...s.byQuarter)
  const maxTeam = Math.max(1, ...s.byTeam.map((t) => t.hours))
  const ownProjects = s.byProject.filter((p) => !p.outside).length

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 className="flex items-center gap-3 font-display text-2xl font-normal tracking-tight">
          Impact report
          <span className="inline-flex -translate-y-0.5 items-center gap-1.5 rounded-full border border-neutral-700 bg-bg-surface-2 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-fg-tertiary">
            <Lock className="size-2.5" /> Members only
          </span>
        </h2>
        <span className="hidden h-px flex-1 self-center bg-white/[0.08] sm:block" />
        <span className="text-sm text-fg-tertiary">{DEMO_COMPANY_PERIOD}</span>
      </div>

      <div className="flex flex-col gap-4">
        {/* Headline numbers */}
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] lg:grid-cols-4">
          <Tile
            big={`${s.participants} of ${s.headcount}`}
            label="employees took part"
            fine={`${pct(s.participants, s.headcount)}% of the company`}
          />
          <Tile big={`${h(s.total)} h`} accent label="given this year" fine={`${ownProjects} company projects and ${OUTSIDE_ORG}`} />
          <Tile
            big={`${h(s.workTime)} h`}
            label="in paid work time"
            fine={`and ${h(s.ownTime)} h in their own time`}
          />
          <Tile
            big={`${h(s.total / Math.max(1, s.participants))} h`}
            label="for each person who took part"
            fine="About two and a half working days"
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* By quarter */}
          <div className={cn(CARD, 'flex flex-col gap-4 p-6')}>
            <span className={SMALL_HEAD}>Hours by quarter</span>
            <div className="flex h-[150px] items-end gap-4">
              {s.byQuarter.map((q, i) => (
                <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="text-sm tabular-nums text-fg-secondary">{h(q)}</span>
                  <span
                    className="w-full max-w-[72px] rounded-t-md bg-gradient-to-t from-amber-500 to-amber-400"
                    style={{ height: `${Math.max(2, Math.round((q / maxQuarter) * 100))}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-4 border-t border-white/[0.08] pt-2 text-center text-xs text-fg-tertiary">
              {['Jan to Mar', 'Apr to Jun', 'Jul to Sep', 'Oct and Nov'].map((label) => (
                <span key={label} className="flex-1">
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* By team and office */}
          <div className={cn(CARD, 'flex flex-col gap-4 p-6')}>
            <span className={SMALL_HEAD}>By team</span>
            <div className="flex flex-col gap-3">
              {s.byTeam.map((t) => (
                <div key={t.team} className="flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="text-fg-primary">{t.team}</span>
                    <span className="whitespace-nowrap text-xs text-fg-tertiary">
                      {t.active} of {t.people} took part ·{' '}
                      <b className="font-semibold tabular-nums text-fg-secondary">{h(t.hours)} h</b>
                    </span>
                  </div>
                  <span className="h-2 overflow-hidden rounded-full bg-bg-surface-3">
                    <i
                      className="block h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400"
                      style={{ width: `${Math.round((t.hours / maxTeam) * 100)}%` }}
                    />
                  </span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-white/[0.08] pt-3 text-xs text-fg-tertiary">
              {s.byOffice.map((o) => (
                <span key={o.office}>
                  <b className="font-semibold text-fg-secondary">{o.office}</b> · {o.active} of {o.people}{' '}
                  people · {h(o.hours)} h
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Results by project */}
        <div className={cn(CARD, 'flex flex-col p-6')}>
          <span className={cn(SMALL_HEAD, 'mb-1')}>What the hours did</span>
          {s.byProject.map((p) => (
            <div
              key={p.title}
              className="flex flex-wrap items-start gap-x-6 gap-y-2 border-b border-white/[0.08] py-4 last:border-b-0 last:pb-0"
            >
              <div className="flex min-w-[240px] flex-1 flex-col gap-1">
                <span className="font-medium text-fg-primary">{p.title}</span>
                <span className="text-sm leading-relaxed text-fg-secondary">{p.result}</span>
              </div>
              <div className="flex items-center gap-4 text-xs text-fg-tertiary">
                <span
                  className={cn(
                    'whitespace-nowrap rounded-full border px-2.5 py-1 font-semibold uppercase tracking-wider',
                    p.workTime
                      ? 'border-amber-500/40 bg-amber-500/[0.12] text-amber-500'
                      : 'border-neutral-700 text-fg-tertiary',
                  )}
                >
                  {p.workTime ? 'Work time' : 'Own time'}
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Users className="size-3.5" /> {p.people}
                </span>
                <b className="w-16 text-right font-display text-xl font-normal tabular-nums text-fg-primary">
                  {h(p.hours)} h
                </b>
              </div>
            </div>
          ))}
          <p className="mt-4 border-t border-white/[0.08] pt-4 text-xs leading-relaxed text-fg-tertiary">
            Hours come from what people log on each step. The result lines are written by the
            project leads. Hours on other organisations&rsquo; projects are counted only for the{' '}
            {s.sharing} of {s.headcount} employees who chose to share them.
          </p>
        </div>

        {isAdmin && <Reports stats={s} />}
      </div>
    </section>
  )
}

function Tile({
  big,
  label,
  fine,
  accent,
}: {
  big: string
  label: string
  fine: string
  accent?: boolean
}) {
  return (
    <div className="flex flex-col gap-0.5 bg-bg-surface px-5 py-5">
      <b className={cn('font-display text-3xl font-normal leading-tight', accent && 'text-amber-500')}>
        {big}
      </b>
      <span className="text-sm text-fg-secondary">{label}</span>
      <span className="mt-1 text-xs text-fg-tertiary">{fine}</span>
    </div>
  )
}

/* ── Reports (admins) ────────────────────────────────────────────── */

type ReportKey = 'summary' | 'employees' | 'teams' | 'certificates'

const REPORTS: Array<{
  key: ReportKey
  icon: typeof FileText
  title: string
  format: string
  text: string
  ready: string
}> = [
  {
    key: 'summary',
    icon: FileText,
    title: 'Year summary',
    format: 'PDF',
    text: 'Two pages for your annual or sustainability report: people, hours, projects and results.',
    ready: '2 pages',
  },
  {
    key: 'employees',
    icon: FileSpreadsheet,
    title: 'Employee contributions',
    format: 'Excel',
    text: 'One row for each employee: hours and number of projects. For HR and for the yearly review.',
    ready: '15 rows',
  },
  {
    key: 'teams',
    icon: Users,
    title: 'Team and office summary',
    format: 'PDF',
    text: 'Who took part and how many hours, by team and by office. For team leads.',
    ready: '1 page',
  },
  {
    key: 'certificates',
    icon: Award,
    title: 'Volunteering certificates',
    format: 'PDF',
    text: 'One page for each employee who took part, with their hours and projects.',
    ready: '11 certificates',
  },
]

function Reports({ stats }: { stats: CompanyStats }) {
  const [state, setState] = useState<Partial<Record<ReportKey, 'working' | 'ready'>>>({})
  const [open, setOpen] = useState<ReportKey | null>(null)

  const generate = (key: ReportKey) => {
    setState((prev) => ({ ...prev, [key]: 'working' }))
    window.setTimeout(() => {
      setState((prev) => ({ ...prev, [key]: 'ready' }))
      setOpen(key)
    }, 1400)
  }

  return (
    <div className={cn(CARD, 'flex flex-col gap-4 p-6')}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className={SMALL_HEAD}>Reports</span>
        <span className="text-xs text-fg-tertiary">Admins only · period: {DEMO_COMPANY_PERIOD}</span>
      </div>

      <div className="flex flex-col gap-2">
        {REPORTS.map((r) => {
          const st = state[r.key]
          const Icon = r.icon
          return (
            <div key={r.key} className="flex flex-col rounded-xl border border-white/[0.08] bg-bg-surface-2">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-bg-base text-fg-secondary">
                  <Icon className="size-4" />
                </span>
                <div className="flex min-w-[220px] flex-1 flex-col gap-0.5">
                  <span className="flex items-center gap-2 text-sm font-medium text-fg-primary">
                    {r.title}
                    <span className="rounded border border-neutral-700 px-1.5 py-px font-mono text-[10px] text-fg-tertiary">
                      {r.format}
                    </span>
                  </span>
                  <span className="text-xs leading-relaxed text-fg-tertiary">{r.text}</span>
                </div>
                {st === 'ready' ? (
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-green-300">
                      <Check className="size-3.5" strokeWidth={3} /> Ready · {r.ready}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpen(open === r.key ? null : r.key)}
                      className="min-h-9 cursor-pointer rounded-lg border border-neutral-700 px-3.5 text-sm text-fg-secondary transition-colors hover:border-neutral-600 hover:text-fg-primary"
                    >
                      {open === r.key ? 'Hide preview' : 'Show preview'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={st === 'working'}
                    onClick={() => generate(r.key)}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg bg-gradient-to-br from-amber-500 to-amber-400 px-4 text-sm font-semibold text-amber-950 disabled:cursor-default disabled:opacity-70"
                  >
                    {st === 'working' && <Loader2 className="size-3.5 animate-spin" />}
                    {st === 'working' ? 'Preparing…' : 'Generate'}
                  </button>
                )}
              </div>
              {st === 'ready' && open === r.key && (
                <div className="border-t border-white/[0.08] p-4">
                  <Preview report={r.key} stats={stats} />
                </div>
              )}
            </div>
          )
        })}
      </div>

      <p className="text-xs leading-relaxed text-fg-tertiary">
        This is a demo: no file is made yet. The previews show what each report will contain.
      </p>
    </div>
  )
}

function Preview({ report, stats: s }: { report: ReportKey; stats: CompanyStats }) {
  const SHEET = 'rounded-lg border border-white/[0.08] bg-bg-base p-5 sm:p-7'

  if (report === 'summary') {
    return (
      <div className={cn(SHEET, 'flex flex-col gap-4')}>
        <span className={SMALL_HEAD}>Page 1 of 2</span>
        <h3 className="font-display text-2xl leading-tight">
          Volunteering at {DEMO_COMPANY_NAME}, 2026
        </h3>
        <p className="max-w-[68ch] text-sm leading-relaxed text-fg-secondary">
          Between {DEMO_COMPANY_PERIOD}, {s.participants} of our {s.headcount} employees gave{' '}
          {h(s.total)} hours to climate and nature projects near our offices. {h(s.workTime)} of
          these hours were in paid work time, under our rule of two volunteering days a year. The
          other {h(s.ownTime)} hours were given in people&rsquo;s own time.
        </p>
        <ul className="flex flex-col gap-2">
          {s.byProject.map((p) => (
            <li key={p.title} className="flex items-start gap-2.5 text-sm leading-relaxed text-fg-secondary">
              <Check className="mt-1 size-3.5 shrink-0 text-amber-500" strokeWidth={3} />
              <span>
                <b className="font-semibold text-fg-primary">{p.title}.</b> {p.result} ({h(p.hours)} h,{' '}
                {p.people} {p.people === 1 ? 'person' : 'people'})
              </span>
            </li>
          ))}
        </ul>
        <p className="text-xs leading-relaxed text-fg-tertiary">
          Page 2: hours by quarter and by team, and how the hours are counted.
        </p>
      </div>
    )
  }

  if (report === 'employees') {
    return (
      <div className={cn(SHEET, 'overflow-x-auto p-0 sm:p-0')}>
        <table className="w-full min-w-[520px] border-separate border-spacing-0 text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-fg-tertiary">
              {['Employee', 'Team', 'Office', 'Projects', 'Hours'].map((c, i) => (
                <th key={c} scope="col" className={cn('border-b border-white/[0.08] px-4 py-2.5 font-semibold', i > 2 && 'text-right')}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {s.byEmployee.map((e) => (
              <tr key={e.name} className={cn(e.hours === 0 && 'text-fg-tertiary')}>
                <td className="border-b border-white/[0.08] px-4 py-2 text-fg-primary">{e.name}</td>
                <td className="border-b border-white/[0.08] px-4 py-2 text-fg-secondary">{e.team}</td>
                <td className="border-b border-white/[0.08] px-4 py-2 text-fg-secondary">{e.office}</td>
                <td className="border-b border-white/[0.08] px-4 py-2 text-right tabular-nums">{e.projects}</td>
                <td className="border-b border-white/[0.08] px-4 py-2 text-right tabular-nums">{h(e.hours)}</td>
              </tr>
            ))}
            <tr className="font-semibold">
              <td className="px-4 py-2.5" colSpan={4}>
                Total
              </td>
              <td className="px-4 py-2.5 text-right tabular-nums text-amber-500">{h(s.total)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    )
  }

  if (report === 'teams') {
    return (
      <div className={cn(SHEET, 'flex flex-col gap-3')}>
        <h3 className="font-display text-xl leading-tight">Who took part, by team and office</h3>
        {[...s.byTeam.map((t) => ({ name: t.team, ...t })), ...s.byOffice.map((o) => ({ name: `${o.office} office`, ...o }))].map(
          (g) => (
            <div key={g.name} className="grid grid-cols-[1fr_auto_auto] items-baseline gap-4 border-b border-white/[0.08] pb-2 text-sm last:border-b-0">
              <span className="text-fg-primary">{g.name}</span>
              <span className="text-fg-secondary">
                {g.active} of {g.people} people ({pct(g.active, g.people)}%)
              </span>
              <span className="w-16 text-right tabular-nums text-fg-secondary">{h(g.hours)} h</span>
            </div>
          ),
        )}
      </div>
    )
  }

  const top = s.byEmployee[0]
  return (
    <div className={cn(SHEET, 'flex flex-col items-center gap-3 text-center')}>
      <Award className="size-7 text-amber-500" />
      <span className={SMALL_HEAD}>Certificate 1 of {s.participants}</span>
      <h3 className="font-display text-2xl leading-tight">{top.name}</h3>
      <p className="max-w-[52ch] text-sm leading-relaxed text-fg-secondary">
        gave {h(top.hours)} hours as a volunteer on {top.projects} projects in 2026, as an employee
        of {DEMO_COMPANY_NAME}.
      </p>
      <span className="text-xs text-fg-tertiary">Issued through The Superhero · 29 November 2026</span>
    </div>
  )
}
