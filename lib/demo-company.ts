// DEMO ONLY (branch demo/rotas). The made-up company for the corporate
// volunteering demo. One source for two readers: prisma/seed-demo-rota.ts
// writes it to the staging database, and the impact section on the
// organisation page reads the same numbers, so the two always agree.
// No imports on purpose: the seed script loads this file directly.

export const DEMO_COMPANY_SLUG = 'kessler-morand'
export const DEMO_COMPANY_NAME = 'Kessler Morand SA'
export const DEMO_COMPANY_PERIOD = '1 January to 29 November 2026'

export interface Employee {
  key: string // 'me' is the viewer (Matthew)
  name: string
  team: string
  office: 'Lausanne' | 'Bern'
  bio: string
  joined: string
  role?: 'admin'
  /** false = hours on other organisations' projects are not counted. */
  shares?: boolean
}

export const EMPLOYEES: Employee[] = [
  // Joined date is after Matthew's own real hours on staging (19 May 2026), so
  // those are not counted as shared hours and the totals here stay exact.
  { key: 'me', name: 'Matthew', team: 'Office and finance', office: 'Lausanne', bio: '', joined: '2026-06-01' },
  { key: 'claire', name: 'Claire Baumann', team: 'Structures', office: 'Lausanne', role: 'admin', joined: '2026-02-03', bio: 'Structural engineer at Kessler Morand. I organise the team days.' },
  { key: 'sandrine', name: 'Sandrine Perret', team: 'Office and finance', office: 'Lausanne', role: 'admin', joined: '2026-02-03', bio: 'Office manager at Kessler Morand, Lausanne.' },
  { key: 'daniel', name: 'Daniel Graf', team: 'Energy and buildings', office: 'Bern', joined: '2026-02-10', bio: 'Building physicist. Bern office.' },
  { key: 'priya', name: 'Priya Nair', team: 'Energy and buildings', office: 'Lausanne', joined: '2026-02-10', bio: 'Energy engineer. I started the free energy checks.' },
  { key: 'luca', name: 'Luca Bernasconi', team: 'Structures', office: 'Lausanne', joined: '2026-02-11', bio: 'Draughtsman. On Saturdays I repair bikes at the Atelier Vélo du Vallon.' },
  { key: 'jonas', name: 'Jonas Zürcher', team: 'Water', office: 'Bern', joined: '2026-02-17', bio: 'Hydrologist. Bern office.' },
  { key: 'amira', name: 'Amira Khelifi', team: 'Water', office: 'Lausanne', shares: false, joined: '2026-02-17', bio: 'Water engineer.' },
  { key: 'pierre', name: 'Pierre-Alain Cornu', team: 'Structures', office: 'Lausanne', joined: '2026-02-24', bio: 'Site engineer. I bring the soldering iron to the repair hour.' },
  { key: 'mei', name: 'Mei Tanaka', team: 'Energy and buildings', office: 'Bern', joined: '2026-03-02', bio: 'Energy engineer. Bern office.' },
  { key: 'stefan', name: 'Stefan Aebi', team: 'Structures', office: 'Bern', shares: false, joined: '2026-03-02', bio: 'Structural engineer. Bern office.' },
  { key: 'elodie', name: 'Élodie Vuille', team: 'Office and finance', office: 'Lausanne', joined: '2026-03-09', bio: 'Accounts.' },
  { key: 'raphael', name: 'Raphaël Jaquet', team: 'Water', office: 'Lausanne', joined: '2026-03-16', bio: 'Trainee, water team.' },
  { key: 'hannah', name: 'Hannah Weber', team: 'Energy and buildings', office: 'Bern', joined: '2026-04-07', bio: 'Building physicist. Bern office.' },
  { key: 'olivier', name: 'Olivier Mermoud', team: 'Structures', office: 'Lausanne', joined: '2026-04-20', bio: 'Structural engineer.' },
]

/** [who, hours, date, note] */
export type DatedLog = [who: string, hours: number, date: string, note?: string]

export interface CompanyStep {
  title: string
  description: string
  hrs: number
  done?: string
  help?: boolean
  skills?: string[]
  people?: string[]
  logs?: DatedLog[]
}

export interface CompanyProject {
  key: string
  title: string
  description: string
  type: string
  status: 'defining' | 'needs_help' | 'in_progress' | 'completed'
  visibility?: 'public' | 'org_members'
  /** Done in paid work time (true) or in the employees' own time. */
  workTime: boolean
  /** One line for the impact report, written by the project lead. */
  result: string
  hrs: number
  started: string
  lead: string
  members: string[]
  steps: CompanyStep[]
  updates?: Array<[date: string, visibility: 'public' | 'members', body: string]>
}

const PLANTING_CREW = ['me', 'claire', 'luca', 'pierre', 'priya', 'amira', 'sandrine', 'daniel', 'mei', 'stefan']
const REPAIR_THURSDAYS = ['2026-04-02', '2026-05-07', '2026-06-04', '2026-07-02', '2026-08-06', '2026-09-03', '2026-10-01', '2026-11-05']

export const COMPANY_PROJECTS: CompanyProject[] = [
  {
    key: 'km-hedge',
    title: 'Team day: 180 metres of hedge in Épalinges',
    description:
      'One Friday in March, ten of us planted a hedge along the edge of a field, together with the farmer and a local nature group. 540 plants: hawthorn, blackthorn, dog rose and hazel. The company gave the day as paid volunteering time.\nWe went back in October to replace the plants that did not survive the summer. Next year the hedge needs water in dry weeks, and that is where we still need people.',
    type: 'Biodiversity',
    status: 'in_progress',
    workTime: true,
    result: '180 m of hedge planted, 540 plants. 61 replaced in October.',
    hrs: 6,
    started: '2026-02-09',
    lead: 'claire',
    members: PLANTING_CREW.filter((k) => k !== 'claire'),
    steps: [
      { title: 'Find a field and a partner', description: 'The nature group knew a farmer who wanted a hedge and had no time to plant one.', hrs: 5, done: '2026-02-18', people: ['claire'], logs: [['claire', 5, '2026-02-16', 'Two visits and a lot of phone calls']] },
      { title: 'Order plants and tools', description: '540 plants from the cantonal nursery. Spades and gloves borrowed from the commune.', hrs: 3, done: '2026-02-27', people: ['sandrine'], logs: [['sandrine', 3, '2026-02-27']] },
      { title: 'Planting day, Friday 20 March', description: '08:30 to 15:30 with a lunch break. Minibus from the Lausanne office at 08:00.', hrs: 6, done: '2026-03-20', people: PLANTING_CREW, logs: PLANTING_CREW.map((who): DatedLog => [who, 6, '2026-03-20']) },
      { title: 'Replace the plants that died', description: 'About one plant in nine did not survive. Half a day in October.', hrs: 4, done: '2026-10-16', people: ['luca', 'pierre', 'amira', 'me'], logs: [['luca', 4, '2026-10-16'], ['pierre', 4, '2026-10-16'], ['amira', 4, '2026-10-16'], ['me', 4, '2026-10-16', '61 plants replaced']] },
      { title: 'Water the hedge in dry weeks next summer', description: 'Two people for two hours, when the farmer calls. Probably four or five times between June and August.', hrs: 2, help: true },
    ],
    updates: [
      ['2026-10-19', 'public', '61 of the 540 plants were replaced on Friday. The farmer says that is a good result after a summer like this one. The hazel did best.'],
      ['2026-03-23', 'public', 'Planted: 180 metres in one day. Thank you to everyone who came, and to the farmer for the soup.'],
    ],
  },
  {
    key: 'km-energy',
    title: 'Free energy checks for local clubs',
    description:
      'Many clubs meet in old buildings. The heating bill is high and there is no money for a consultant. Two of our engineers visit for half a day, measure, and write two pages: what to repair first, what it costs and what it saves.\nSix buildings so far: two scout huts, a football clubhouse, a parish hall, a music school and a youth centre. Three of them have already done the first thing on their list.',
    type: 'Built Environment',
    status: 'needs_help',
    workTime: true,
    result: '6 club buildings checked. 3 have already acted on their list.',
    hrs: 4,
    started: '2026-03-02',
    lead: 'priya',
    members: ['daniel', 'mei', 'jonas', 'me'],
    steps: [
      { title: 'Write the checklist and the two-page report', description: 'The same list for every building, so that a second engineer can do a visit without asking the first one.', hrs: 10, done: '2026-03-10', people: ['priya', 'daniel'], logs: [['priya', 6, '2026-03-05'], ['daniel', 4, '2026-03-09']] },
      {
        title: 'Visit the buildings',
        description: 'Half a day, always two people. Bring the thermal camera and the ladder. We need one more pair for the Bern side.',
        hrs: 4,
        help: true,
        people: ['priya', 'daniel', 'mei', 'jonas', 'me'],
        logs: [
          ['priya', 4, '2026-04-14', 'Scout hut'], ['daniel', 4, '2026-04-14'],
          ['mei', 4, '2026-05-12', 'Football clubhouse'], ['priya', 4, '2026-05-12'],
          ['daniel', 4, '2026-06-09', 'Parish hall'], ['me', 4, '2026-06-09'],
          ['mei', 4, '2026-09-15', 'Music school'], ['priya', 4, '2026-09-15'],
          ['daniel', 4, '2026-10-06', 'Second scout hut'], ['jonas', 4, '2026-10-06'],
          ['priya', 4, '2026-11-10', 'Youth centre'], ['mei', 4, '2026-11-10'],
        ],
      },
      { title: 'Write the report for each building', description: 'Two pages, no jargon. The club committee must be able to read it in ten minutes.', hrs: 3, people: ['priya', 'daniel', 'mei'], logs: [['priya', 3, '2026-04-21'], ['mei', 3, '2026-05-19'], ['daniel', 3, '2026-06-16'], ['priya', 3, '2026-09-22'], ['daniel', 3, '2026-10-13'], ['mei', 3, '2026-11-17'], ['priya', 3, '2026-11-18']] },
      { title: 'Go back after one year', description: 'Ask each club what they did and look at the new heating bill.', hrs: 2 },
    ],
    updates: [
      ['2026-11-18', 'public', 'The youth centre was building number six. Their boiler is from 1994 and runs all night. The first thing on their list costs nothing: a timer.'],
    ],
  },
  {
    key: 'km-water',
    title: 'Help for the river volunteers with their measurements',
    description:
      'A volunteer group checks the water in a small river near Lausanne every month. They asked for help to understand their numbers. Two of our water engineers checked the method, rebuilt the data sheet and now look at the results four times a year.',
    type: 'Water & Conservation',
    status: 'in_progress',
    workTime: true,
    result: '7 months of river measurements checked for the volunteer group.',
    hrs: 2,
    started: '2026-05-11',
    lead: 'jonas',
    members: ['amira', 'raphael'],
    steps: [
      { title: 'Check how the group measures', description: 'One morning at the river with the volunteers.', hrs: 5, done: '2026-05-22', people: ['jonas', 'amira'], logs: [['jonas', 5, '2026-05-20'], ['amira', 5, '2026-05-22']] },
      { title: 'Rebuild the data sheet', description: 'One sheet for all sites, with a warning when a value looks wrong.', hrs: 6, done: '2026-06-18', people: ['amira'], logs: [['amira', 6, '2026-06-18']] },
      { title: 'Look at the results every three months', description: 'Two hours each. We write half a page for the group.', hrs: 2, people: ['jonas', 'amira'], logs: [['jonas', 2, '2026-07-08'], ['amira', 2, '2026-07-08'], ['jonas', 2, '2026-10-07'], ['amira', 2, '2026-10-07']] },
    ],
  },
  {
    key: 'km-repair',
    title: 'Repair hour in the Lausanne office',
    description:
      'First Thursday of the month, 12:00 to 13:00, in the canteen. Bring something broken: a lamp, a jacket with a broken zip, a bike with bad brakes. Pierre-Alain brings his soldering iron. 41 things repaired since April.\nThe Bern office has asked for the same. It needs one person there to start it.',
    type: 'Repair & Reuse',
    status: 'in_progress',
    visibility: 'org_members',
    workTime: false,
    result: '41 things repaired in 8 lunch breaks.',
    hrs: 1,
    started: '2026-03-23',
    lead: 'pierre',
    members: ['luca', 'sandrine', 'amira', 'elodie'],
    steps: [
      {
        title: 'Run the monthly repair hour',
        description: 'Set up two tables at 11:45. Tools are in the grey cupboard next to the printer.',
        hrs: 1,
        people: ['pierre', 'luca', 'sandrine', 'amira'],
        logs: [
          ...REPAIR_THURSDAYS.map((d): DatedLog => ['pierre', 1.5, d]),
          ...REPAIR_THURSDAYS.slice(3).map((d): DatedLog => ['luca', 1.5, d]),
          ...REPAIR_THURSDAYS.slice(4).map((d): DatedLog => ['sandrine', 1.5, d]),
          ...REPAIR_THURSDAYS.slice(5).map((d): DatedLog => ['amira', 1.5, d]),
        ],
      },
      { title: 'Start one in the Bern office', description: 'One person to book the room and tell people. We can lend tools for the first one.', hrs: 2, help: true },
    ],
    updates: [
      ['2026-11-06', 'members', 'Yesterday: two lamps, one toaster, a rucksack strap and three bikes. The toaster did not survive.'],
    ],
  },
]

/** Hours employees gave to another organisation's public projects (the
 *  bike workshop). Counted for the company only when the employee shares. */
export const OUTSIDE_ORG = 'Atelier Vélo du Vallon'
export const OUTSIDE_LOGS: Array<{ who: string; project: string; step: number; hours: number; date: string; note?: string }> = [
  { who: 'luca', project: 'bikes-on', step: 2, hours: 3, date: '2026-09-12' },
  { who: 'luca', project: 'bikes-on', step: 2, hours: 3, date: '2026-10-10', note: 'Two bikes' },
  { who: 'luca', project: 'bikes-on', step: 2, hours: 3, date: '2026-11-14' },
  { who: 'sandrine', project: 'workshop', step: 3, hours: 1.5, date: '2026-10-07' },
  { who: 'sandrine', project: 'workshop', step: 3, hours: 1.5, date: '2026-10-21' },
  { who: 'sandrine', project: 'workshop', step: 3, hours: 1.5, date: '2026-11-04' },
  { who: 'sandrine', project: 'workshop', step: 3, hours: 1.5, date: '2026-11-18' },
  { who: 'claire', project: 'lights', step: 4, hours: 2.5, date: '2026-11-10', note: 'Tuesday' },
  { who: 'me', project: 'lights', step: 4, hours: 2.5, date: '2026-11-12', note: 'Thursday' },
  { who: 'me', project: 'workshop', step: 3, hours: 1.5, date: '2026-11-19', note: 'Busy evening: 11 bikes' },
]

/* ── Numbers for the impact section ──────────────────────────────── */

export interface CompanyStats {
  total: number
  workTime: number
  ownTime: number
  outside: number
  headcount: number
  participants: number
  sharing: number
  byQuarter: number[] // Q1..Q4
  byTeam: Array<{ team: string; hours: number; people: number; active: number }>
  byOffice: Array<{ office: string; hours: number; people: number; active: number }>
  byProject: Array<{ title: string; hours: number; people: number; result: string; workTime: boolean; outside?: boolean }>
  byEmployee: Array<{ name: string; team: string; office: string; hours: number; projects: number }>
}

export function companyStats(): CompanyStats {
  const perPerson = new Map<string, { hours: number; projects: Set<string> }>()
  const byQuarter = [0, 0, 0, 0]
  let workTime = 0
  let ownTime = 0
  let outside = 0

  const add = (who: string, hours: number, date: string, project: string) => {
    const p = perPerson.get(who) ?? { hours: 0, projects: new Set<string>() }
    p.hours += hours
    p.projects.add(project)
    perPerson.set(who, p)
    byQuarter[Math.floor((Number(date.slice(5, 7)) - 1) / 3)] += hours
  }

  const byProject: CompanyStats['byProject'] = COMPANY_PROJECTS.map((proj) => {
    const logs = proj.steps.flatMap((s) => s.logs ?? [])
    const hours = logs.reduce((n, [, h]) => n + h, 0)
    for (const [who, h, date] of logs) add(who, h, date, proj.key)
    if (proj.workTime) workTime += hours
    else ownTime += hours
    return {
      title: proj.title,
      hours,
      people: new Set(logs.map(([who]) => who)).size,
      result: proj.result,
      workTime: proj.workTime,
    }
  })

  const sharers = new Set(EMPLOYEES.filter((e) => e.shares !== false).map((e) => e.key))
  const counted = OUTSIDE_LOGS.filter((l) => sharers.has(l.who))
  for (const l of counted) {
    add(l.who, l.hours, l.date, `outside-${l.project}`)
    outside += l.hours
  }
  ownTime += outside
  byProject.push({
    title: `Projects of ${OUTSIDE_ORG}`,
    hours: outside,
    people: new Set(counted.map((l) => l.who)).size,
    result: 'Bike repairs and open evenings at a neighbourhood workshop, in the employees’ own time.',
    workTime: false,
    outside: true,
  })

  const group = <K extends 'team' | 'office'>(field: K) => {
    const names = [...new Set(EMPLOYEES.map((e) => e[field]))]
    return names
      .map((name) => {
        const people = EMPLOYEES.filter((e) => e[field] === name)
        return {
          name,
          hours: people.reduce((n, e) => n + (perPerson.get(e.key)?.hours ?? 0), 0),
          people: people.length,
          active: people.filter((e) => perPerson.has(e.key)).length,
        }
      })
      .sort((a, b) => b.hours - a.hours)
  }

  return {
    total: workTime + ownTime,
    workTime,
    ownTime,
    outside,
    headcount: EMPLOYEES.length,
    participants: perPerson.size,
    sharing: sharers.size,
    byQuarter,
    byTeam: group('team').map(({ name, ...rest }) => ({ team: name, ...rest })),
    byOffice: group('office').map(({ name, ...rest }) => ({ office: name, ...rest })),
    byProject: byProject.sort((a, b) => b.hours - a.hours),
    byEmployee: EMPLOYEES.map((e) => ({
      name: e.name,
      team: e.team,
      office: e.office,
      hours: perPerson.get(e.key)?.hours ?? 0,
      projects: perPerson.get(e.key)?.projects.size ?? 0,
    })).sort((a, b) => b.hours - a.hours),
  }
}
