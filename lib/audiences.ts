/**
 * The three kinds of visitor the "Who it's for" pages speak to, in menu
 * order. Each has a page at /for/<audience>; names and texts live in the
 * `nav` (menu) and `marketing` (pages) catalogs.
 */
export const AUDIENCES = ['individuals', 'associations', 'enterprises'] as const

export type Audience = (typeof AUDIENCES)[number]

export function isAudience(value: unknown): value is Audience {
  return typeof value === 'string' && (AUDIENCES as readonly string[]).includes(value)
}

/** The points each audience page lists (`marketing.audience.<name>.points.p1` …). */
export const AUDIENCE_POINTS: Record<Audience, readonly string[]> = {
  individuals: ['p1', 'p2', 'p3', 'p4'],
  associations: ['p1', 'p2', 'p3', 'p4'],
  enterprises: ['p1', 'p2', 'p3', 'p4'],
}
