// DEMO ONLY — data for the rota demo on the `demo/rotas` branch.
// Two organisations: a community bike workshop in Lausanne (twelve made-up
// members, five projects) and a company, Kessler Morand SA (fourteen made-up
// employees, four projects, defined in lib/demo-company.ts). Every row has an id starting `demo-rota-`, so
// it is safe to run again (it clears its own rows first) and easy to remove:
//
//   npx tsx prisma/seed-demo-rota.ts            create / refresh
//   npx tsx prisma/seed-demo-rota.ts --remove   delete everything again
//
// Reads DATABASE_URL from .env.local (the STAGING database). Never point it
// at production.
import { config } from 'dotenv'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import {
  COMPANY_PROJECTS,
  DEMO_COMPANY_NAME,
  DEMO_COMPANY_SLUG,
  EMPLOYEES,
  OUTSIDE_LOGS,
} from '../lib/demo-company'

config({ path: '.env.local', quiet: true })

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const db = new PrismaClient({ adapter })

// Matthew's account on the staging Clerk instance — the viewer of the demo.
const VIEWER_ID = process.env.DEMO_VIEWER_ID ?? 'user_3DH6hkrHIXyUcI2oeGoqJL6pctX'

const PREFIX = 'demo-rota-'
const ORG_ID = `${PREFIX}org`
const COMPANY_ID = `${PREFIX}company`
const CITY = 'Lausanne, Switzerland'

const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000)

/** A point in time: a number is "days ago", a string is a fixed date. */
type When = number | string
const at = (v: When) => (typeof v === 'number' ? daysAgo(v) : new Date(`${v}T12:00:00Z`))

type SkillPick = [name: string, proficiency: 'beginner' | 'intermediate' | 'expert']

interface Person {
  key: string
  name: string
  bio: string
  joinedDaysAgo: number
  skills: SkillPick[]
}

const PEOPLE: Person[] = [
  { key: 'karim', name: 'Karim Benali', joinedDaysAgo: 410, bio: 'Bike courier for six years. I like building wheels.', skills: [['Bike mechanics', 'expert'], ['French', 'expert']] },
  { key: 'ines', name: 'Inès Rochat', joinedDaysAgo: 380, bio: 'Nurse. I came to fix my own bike and I stayed.', skills: [['Bike mechanics', 'intermediate'], ['Community organising', 'intermediate']] },
  { key: 'tom', name: 'Tom Favre', joinedDaysAgo: 402, bio: 'Retired engineer. Ask me about old three-speed hubs.', skills: [['Bike mechanics', 'expert'], ['Welding', 'intermediate'], ['German', 'intermediate']] },
  { key: 'sofia', name: 'Sofia Marques', joinedDaysAgo: 290, bio: 'I teach at a primary school. I run the Wednesday session and the tea.', skills: [['Facilitation', 'expert'], ['Bike mechanics', 'beginner']] },
  { key: 'marc', name: 'Marc Dufour', joinedDaysAgo: 265, bio: 'Carpenter. I built the workbenches and the wheel rack.', skills: [['Carpentry', 'expert'], ['Bike mechanics', 'intermediate']] },
  { key: 'jo', name: 'Jo Keller', joinedDaysAgo: 120, bio: 'Student. I help when my timetable lets me.', skills: [['Social media', 'intermediate'], ['Photography', 'intermediate'], ['English', 'expert']] },
  { key: 'lea', name: 'Léa Monnier', joinedDaysAgo: 340, bio: 'I keep the accounts and I am there on Thursdays.', skills: [['Bookkeeping', 'expert'], ['Fundraising', 'intermediate']] },
  { key: 'nadia', name: 'Nadia Haddad', joinedDaysAgo: 200, bio: 'Social worker. I look after the bikes we give away.', skills: [['Community organising', 'expert'], ['Project management', 'intermediate']] },
  { key: 'aline', name: 'Aline Pittet', joinedDaysAgo: 150, bio: 'Graphic designer. I made the posters. I am still slow at changing a tyre.', skills: [['Graphic design', 'expert'], ['Bike mechanics', 'beginner']] },
  { key: 'hugo', name: 'Hugo Blanc', joinedDaysAgo: 95, bio: 'I work in a bike shop during the week, so Saturdays only.', skills: [['Bike mechanics', 'expert']] },
  { key: 'yann', name: 'Yann Chappuis', joinedDaysAgo: 88, bio: 'Apprentice mechanic. Saturdays.', skills: [['Bike mechanics', 'intermediate'], ['Welding', 'beginner']] },
  { key: 'rose', name: 'Rose Aubert', joinedDaysAgo: 45, bio: 'New here. I ride every day and want to learn to repair things myself.', skills: [['Bike mechanics', 'beginner'], ['Event coordination', 'intermediate']] },
]

const uid = (key: string) => (key === 'me' ? VIEWER_ID : `${PREFIX}${key}`)
const employeeId = (key: string) => (key === 'me' ? VIEWER_ID : `${PREFIX}km-${key}`)

interface StepSeed {
  title: string
  description: string
  hrs: number
  done?: When // when it was completed
  help?: boolean
  skills?: string[]
  people?: string[] // first one coordinates
  logs?: Array<[who: string, hours: number, when: When, note?: string]>
}

interface ProjectSeed {
  key: string
  title: string
  description: string
  type: string
  status: 'defining' | 'needs_help' | 'in_progress' | 'completed'
  visibility?: 'public' | 'org_members'
  address?: string
  hrs: number
  startedDaysAgo: When
  lead: string
  members: Array<[who: string, joined: When]>
  steps: StepSeed[]
  updates?: Array<[when: When, visibility: 'public' | 'members', body: string]>
}

const PROJECTS: ProjectSeed[] = [
  {
    key: 'workshop',
    title: 'Community bike workshop',
    description:
      'We open the workshop four times a week so that anyone can come and repair their own bike. We have the tools, the stands and a lot of used parts. You bring the bike.\nVolunteers show you how to do it. They do not do it for you. It is free, and there is a donation box by the door.\nEach session needs three volunteers. With two we can still open, but it gets busy. Tuesday to Thursday we open 17:30 to 19:00, and on Saturday 10:00 to 11:30.',
    type: 'Repair & Reuse',
    status: 'needs_help',
    address: 'Rue du Vallon 14, 1005 Lausanne',
    hrs: 2,
    startedDaysAgo: 412,
    lead: 'me',
    members: [['karim', 410], ['tom', 402], ['ines', 380], ['lea', 340], ['sofia', 290], ['marc', 265], ['nadia', 200], ['aline', 150], ['jo', 120], ['hugo', 95], ['yann', 88], ['rose', 45]],
    steps: [
      { title: 'Find a room and sign the lease', description: 'The city lets us use the old caretaker workshop for a small rent. Three-year lease.', hrs: 12, done: 395, people: ['me', 'lea'], logs: [['me', 9, 398], ['lea', 4, 396, 'Read the lease, set up the bank account']] },
      { title: 'Build workbenches and a wheel rack', description: 'Four work places with a stand each, and a rack on the back wall for about 60 wheels.', hrs: 20, done: 350, skills: ['Carpentry'], people: ['marc', 'tom'], logs: [['marc', 16, 356, 'Benches done, rack still needs fixing to the wall'], ['tom', 6, 352]] },
      { title: 'Run the open sessions', description: 'Tuesday, Wednesday and Thursday evening, and Saturday morning. Three volunteers each time. The rota is in the Rota tab.', hrs: 2, help: true, skills: ['Bike mechanics'], people: ['me', 'karim', 'ines', 'tom', 'sofia', 'marc', 'lea'], logs: [['karim', 3, 5, 'Tuesday and Thursday'], ['sofia', 1.5, 4], ['ines', 1.5, 5]] },
      { title: 'Find more people for Saturdays', description: 'Saturday is the day most visitors ask for, and the day we have no regular volunteers. Hugo and Yann come when they can.', hrs: 3, help: true, skills: ['Community organising', 'Social media'], people: ['jo'] },
      { title: 'Sort the donated parts', description: 'Put brake parts, gear parts and cables into labelled boxes so people can find them without asking.', hrs: 6, skills: ['Bike mechanics'], people: ['yann', 'rose'], logs: [['yann', 2, 12, 'Brakes are done']] },
    ],
    updates: [
      [3, 'members', 'Nobody is down for Saturday yet. If you can do one Saturday this month, please take a place in the rota. Two people is enough to open.'],
      [16, 'public', 'We are closed on Thursday 24 December and open again on Tuesday 29. On the 29th there will be soup.'],
      [41, 'public', 'Thank you to the school on Rue de la Borde for the 14 bikes. Nine can be repaired. We are using the other five for parts.'],
    ],
  },
  {
    key: 'lights',
    title: 'Free light check at the station',
    description:
      'Two evenings in November we stood outside the station with a table and a box of lights. We checked lights and brakes for free, and fitted a donated light to any bike that had none.\nWe checked 87 bikes. 31 of them had no working light at the back.',
    type: 'Transport & Mobility',
    status: 'completed',
    address: 'Place de la Gare, 1003 Lausanne',
    hrs: 3,
    startedDaysAgo: 62,
    lead: 'ines',
    members: [['karim', 58], ['jo', 55], ['aline', 55], ['rose', 40], ['me', 50]],
    steps: [
      { title: 'Ask the city for a permit', description: 'We need a permit to put a table on the square. It takes about three weeks.', hrs: 2, done: 44, people: ['ines'], logs: [['ines', 2, 46]] },
      { title: 'Collect lights', description: 'Ask the three bike shops nearby for old stock. We also bought 40 sets with money from the donation box.', hrs: 4, done: 30, people: ['karim', 'rose'], logs: [['karim', 3, 33, 'Two shops said yes'], ['rose', 2, 31]] },
      { title: 'Make a poster and a sign for the table', description: 'A3 poster for the station and the workshop door.', hrs: 3, done: 28, skills: ['Graphic design'], people: ['aline'], logs: [['aline', 3.5, 29]] },
      { title: 'Two evenings at the station', description: 'Tuesday 10 and Thursday 12 November, 17:00 to 19:30. Four people each evening.', hrs: 5, done: 17, skills: ['Bike mechanics'], people: ['ines', 'karim', 'jo', 'me'], logs: [['ines', 5, 17], ['karim', 5, 17], ['jo', 2.5, 19, 'Tuesday only']] },
    ],
    updates: [
      [15, 'public', 'Done. 87 bikes checked over two evenings and 52 lights fitted. We will do it again in February when it is still dark at six.'],
    ],
  },
  {
    key: 'bikes-on',
    title: 'Bikes for people who have just arrived',
    description:
      'People give us bikes they no longer use. We repair them and pass them on to people who are new in the city and have no other way to get around. Each bike goes out with a lock and lights.\n23 bikes so far this year. We always need children\'s bikes, and adult bikes with a low frame.',
    type: 'Repair & Reuse',
    status: 'in_progress',
    hrs: 3,
    startedDaysAgo: 198,
    lead: 'nadia',
    members: [['tom', 190], ['hugo', 90], ['yann', 85], ['lea', 170]],
    steps: [
      { title: 'Agree how bikes are handed over', description: 'The reception centre sends us a name and a height. We do not ask for anything else.', hrs: 3, done: 180, people: ['nadia'], logs: [['nadia', 3, 182]] },
      { title: 'Repair the donated bikes', description: 'About three hours for each bike. Brakes, tyres, chain, lights. A second person checks every bike before it leaves.', hrs: 3, help: true, skills: ['Bike mechanics'], people: ['tom', 'hugo', 'yann'], logs: [['tom', 12, 9, 'Four bikes'], ['hugo', 6, 8], ['yann', 4.5, 8], ['tom', 9, 37]] },
      { title: 'Buy locks', description: 'A bike with no lock is gone in a week. We need about 30 for next year.', hrs: 2, skills: ['Fundraising'], people: ['lea'] },
      { title: 'Collect bikes from people who cannot bring them', description: 'Someone with a car or a trailer, about one Saturday a month.', hrs: 3, help: true },
    ],
    updates: [
      [8, 'public', 'Four more bikes went out on Saturday. We have no children\'s bikes left. If you have one in your cellar, bring it on any open evening.'],
    ],
  },
  {
    key: 'cargo',
    title: 'A cargo bike the neighbourhood can borrow',
    description:
      'The workshop has one cargo bike. It is a long-tail and carries 80 kg. The idea is that neighbours can borrow it for a day when they move a washing machine or do a big shop, and not hire a van.\nIt is not ready yet. We need a way to book it, insurance, and a dry place to keep it.',
    type: 'Transport & Mobility',
    status: 'defining',
    hrs: 2,
    startedDaysAgo: 34,
    lead: 'marc',
    members: [['sofia', 30], ['jo', 21]],
    steps: [
      { title: 'Ask the insurer what a shared bike costs', description: 'Theft and damage. Also ask what happens if the person who borrows it has an accident.', hrs: 2, people: ['marc'], logs: [['marc', 1, 20, 'They will call back']] },
      { title: 'A simple booking calendar', description: 'One bike, one booking for each day. It can be a page on the door at the start.', hrs: 4, help: true, skills: ['Web development'] },
      { title: 'Build a shelter in the yard', description: 'A roof and something solid to lock the bike to. The landlord has agreed.', hrs: 10, skills: ['Carpentry'], people: ['marc'] },
      { title: 'Write the rules for borrowing', description: 'One page. Who can borrow it, for how long, and what to do when something breaks.', hrs: 2, people: ['sofia'] },
    ],
  },
  {
    key: 'parts-store',
    title: 'Clear out the back room',
    description:
      'The back room is full of wheels and frames that nobody has sorted since 2023. We do it in one Saturday afternoon. Keep what works, take the rest to the metal recycling. A skip is booked. Pizza afterwards.',
    type: 'Repair & Reuse',
    status: 'in_progress',
    visibility: 'org_members',
    hrs: 4,
    startedDaysAgo: 12,
    lead: 'tom',
    members: [['yann', 11], ['hugo', 10], ['marc', 9], ['rose', 6], ['me', 8]],
    steps: [
      { title: 'Book the skip', description: 'For Saturday 12 December. It is collected on the Monday.', hrs: 1, done: 7, people: ['tom'], logs: [['tom', 0.5, 7]] },
      { title: 'Decide what we keep', description: 'Tom and Hugo mark the good wheels and frames with green tape the evening before.', hrs: 2, skills: ['Bike mechanics'], people: ['tom', 'hugo'] },
      { title: 'Carry, sort and sweep', description: 'Saturday 12 December from 13:00. Bring gloves. The more people come, the sooner we eat.', hrs: 4, help: true, people: ['yann', 'marc', 'rose', 'me'] },
    ],
    updates: [
      [6, 'members', 'The skip is booked for Saturday 12 December. Six people so far. Please bring gloves, we only have four pairs.'],
    ],
  },
]

async function remove() {
  // Projects first: the org → project FK has no cascade.
  await db.project.deleteMany({ where: { id: { startsWith: PREFIX } } })
  await db.organisation.deleteMany({ where: { id: { in: [ORG_ID, COMPANY_ID] } } })
  await db.user.deleteMany({ where: { id: { startsWith: PREFIX } } })
}

async function create() {
  const viewer = await db.user.findUnique({ where: { id: VIEWER_ID }, select: { id: true } })
  if (!viewer) throw new Error(`Viewer account ${VIEWER_ID} not found in this database`)

  const [skills, types] = await Promise.all([
    db.skill.findMany({ select: { id: true, name: true } }),
    db.projectType.findMany({ select: { id: true, name: true } }),
  ])
  const skillId = new Map(skills.map((s) => [s.name, s.id]))
  const typeId = new Map(types.map((t) => [t.name, t.id]))

  await db.organisation.create({
    data: {
      id: ORG_ID,
      name: 'Atelier Vélo du Vallon',
      slug: 'atelier-velo-du-vallon',
      type: 'nonprofit',
      status: 'active',
      listed: true,
      // Pictures are files in public/demo/ (free photos from Pixabay).
      logoUrl: '/demo/org-logo.jpg',
      bannerUrl: '/demo/org-banner.jpg',
      description:
        'A volunteer bike workshop in the Vallon, Lausanne. Come and repair your own bike with our tools. We also repair donated bikes and pass them on. Open since October 2025, about 40 visitors a week.',
      createdAt: daysAgo(412),
    },
  })

  for (const p of PEOPLE) {
    await db.user.create({
      data: {
        id: uid(p.key),
        // Reserved test domain, and e-mail switched off: nothing is ever sent.
        email: `${p.key}@demo-rota.example.org`,
        name: p.name,
        bio: p.bio,
        location: CITY,
        emailNotifications: false,
        createdAt: daysAgo(p.joinedDaysAgo),
        skills: {
          create: p.skills
            .filter(([name]) => skillId.has(name))
            .map(([name, proficiency]) => ({ skillId: skillId.get(name)!, proficiency })),
        },
      },
    })
  }

  await db.userOrganisation.createMany({
    data: [
      { userId: VIEWER_ID, orgId: ORG_ID, role: 'owner', joinedAt: daysAgo(412) },
      ...PEOPLE.map((p) => ({
        userId: uid(p.key),
        orgId: ORG_ID,
        role: p.key === 'lea' || p.key === 'tom' ? ('admin' as const) : ('member' as const),
        joinedAt: daysAgo(p.joinedDaysAgo),
      })),
    ],
  })

  await createProjects(ORG_ID, PROJECTS, uid, skillId, typeId)
  await createCompany(skillId, typeId)
}

type IdMap = Map<string, string>

async function createProjects(
  orgId: string,
  projects: ProjectSeed[],
  uid: (key: string) => string,
  skillId: IdMap,
  typeId: IdMap,
) {
  for (const p of projects) {
    const projectId = `${PREFIX}${p.key}`
    await db.project.create({
      data: {
        id: projectId,
        orgId,
        coverImageUrl: `/demo/${p.key}.jpg`,
        projectTypeId: typeId.get(p.type) ?? null,
        title: p.title,
        description: p.description,
        status: p.status,
        visibility: p.visibility ?? 'public',
        location: CITY,
        address: p.address ?? null,
        language: 'fr',
        country: 'CH',
        remoteOk: false,
        timeCommitmentHrs: p.hrs,
        createdAt: at(p.startedDaysAgo),
      },
    })

    // Project-level memberships: the lead, then everyone else.
    await db.contribution.createMany({
      data: [
        { userId: uid(p.lead), projectId, role: 'lead', status: 'active', joinedAt: at(p.startedDaysAgo) },
        ...p.members.map(([who, joined]) => ({
          userId: uid(who),
          projectId,
          role: 'contributor' as const,
          status: 'active' as const,
          joinedAt: at(joined),
        })),
      ],
    })

    for (const [i, s] of p.steps.entries()) {
      const stepId = `${projectId}-s${i + 1}`
      const people = s.people ?? []
      await db.projectStep.create({
        data: {
          id: stepId,
          projectId,
          title: s.title,
          description: s.description,
          order: i + 1,
          estimatedHrs: s.hrs,
          status: s.done != null ? 'completed' : people.length > 0 ? 'in_progress' : 'open',
          helpWanted: s.done == null && !!s.help,
          completedAt: s.done != null ? at(s.done) : null,
          coordinatorId: people[0] ? uid(people[0]) : null,
          createdAt: at(p.startedDaysAgo),
          skills: {
            create: (s.skills ?? [])
              .filter((name) => skillId.has(name))
              .map((name) => ({ skillId: skillId.get(name)! })),
          },
        },
      })

      const logs = s.logs ?? []
      for (const who of people) {
        const hours = logs.filter(([w]) => w === who).reduce((sum, [, h]) => sum + h, 0)
        await db.contribution.create({
          data: {
            userId: uid(who),
            projectId,
            projectStepId: stepId,
            role: 'contributor',
            status: 'active',
            hoursContributed: hours,
            joinedAt: at(p.startedDaysAgo),
          },
        })
      }
      if (logs.length > 0) {
        await db.timeLog.createMany({
          data: logs.map(([who, hours, when, note]) => ({
            userId: uid(who),
            projectStepId: stepId,
            hours,
            note: note ?? null,
            loggedOn: at(when),
            createdAt: at(when),
          })),
        })
      }
    }

    if (p.updates?.length) {
      await db.projectUpdate.createMany({
        data: p.updates.map(([when, visibility, body]) => ({
          projectId,
          authorId: uid(p.lead),
          body,
          visibility,
          createdAt: at(when),
        })),
      })
    }
  }
}

/** The company: employees, its own projects, and the hours some employees
 *  gave to the bike workshop's public projects. */
async function createCompany(skillId: IdMap, typeId: IdMap) {
  await db.organisation.create({
    data: {
      id: COMPANY_ID,
      name: DEMO_COMPANY_NAME,
      slug: DEMO_COMPANY_SLUG,
      type: 'company',
      status: 'active',
      listed: true,
      logoUrl: '/demo/company-logo.jpg',
      bannerUrl: '/demo/company-banner.jpg',
      description:
        'Consulting engineers for structures, water and energy. 15 people in Lausanne and Bern. Each of us can use two paid days a year for volunteering, and since February 2026 we plan and count those days here.',
      createdAt: at('2026-02-02'),
    },
  })

  const staff = EMPLOYEES.filter((e) => e.key !== 'me')
  for (const e of staff) {
    await db.user.create({
      data: {
        id: employeeId(e.key),
        email: `km-${e.key}@demo-rota.example.org`,
        name: e.name,
        bio: e.bio,
        location: e.office === 'Bern' ? 'Bern, Switzerland' : CITY,
        emailNotifications: false,
        createdAt: at(e.joined),
      },
    })
  }

  await db.userOrganisation.createMany({
    data: EMPLOYEES.map((e) => ({
      userId: employeeId(e.key),
      orgId: COMPANY_ID,
      role: e.key === 'me' ? ('owner' as const) : (e.role ?? ('member' as const)),
      shareContributions: e.shares !== false,
      joinedAt: at(e.joined),
    })),
  })

  await createProjects(
    COMPANY_ID,
    COMPANY_PROJECTS.map((p) => ({
      ...p,
      startedDaysAgo: p.started,
      members: p.members.map((m): [string, When] => [m, p.started]),
    })),
    employeeId,
    skillId,
    typeId,
  )

  // Employees helping on the bike workshop's projects in their own time.
  for (const l of OUTSIDE_LOGS) {
    const userId = employeeId(l.who)
    const projectId = `${PREFIX}${l.project}`
    const projectStepId = `${projectId}-s${l.step}`
    const when = at(l.date)

    const member = await db.contribution.findFirst({
      where: { userId, projectId, projectStepId: null },
      select: { id: true },
    })
    if (!member) {
      await db.contribution.create({
        data: { userId, projectId, role: 'contributor', status: 'active', joinedAt: when },
      })
    }
    const onStep = await db.contribution.findFirst({
      where: { userId, projectStepId },
      select: { id: true },
    })
    if (onStep) {
      await db.contribution.update({
        where: { id: onStep.id },
        data: { hoursContributed: { increment: l.hours } },
      })
    } else {
      await db.contribution.create({
        data: {
          userId,
          projectId,
          projectStepId,
          role: 'contributor',
          status: 'active',
          hoursContributed: l.hours,
          joinedAt: when,
        },
      })
    }
    await db.timeLog.create({
      data: { userId, projectStepId, hours: l.hours, note: l.note ?? null, loggedOn: when, createdAt: when },
    })
  }
}

async function main() {
  const url = process.env.DATABASE_URL ?? ''
  if (!url.includes('gnkwohmimmglcgbiznkj')) {
    throw new Error('DATABASE_URL is not the staging database — refusing to run.')
  }
  await remove()
  if (process.argv.includes('--remove')) {
    console.log('Removed the rota demo data.')
    return
  }
  await create()
  console.log(
    `Seeded 2 organisations, ${PEOPLE.length + EMPLOYEES.length - 1} people and ` +
      `${PROJECTS.length + COMPANY_PROJECTS.length} projects.\n` +
      `  /orgs/atelier-velo-du-vallon\n  /orgs/${DEMO_COMPANY_SLUG}\n  /projects/${PREFIX}workshop`,
  )
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(async () => {
    await db.$disconnect()
  })
