/* ================================================================
   The colours of a project card, by project type: the gradient shown
   when a project has no cover photo, and the flat square in the
   card's header row. Shared by the browse page and the home page.
   Plain class names, no I/O.
   ================================================================ */

/** Project type name → image key. Types that are not listed use `rewild`. */
export const TYPE_IMG_KEY: Record<string, string> = {
  'Community Energy': 'energy',
  'Urban Rewilding': 'rewild',
  'Repair & Reuse': 'circular',
  'Policy Advocacy': 'policy',
  'Food & Agriculture': 'food',
  'Transport & Mobility': 'mobility',
  'Water & Conservation': 'water',
  'Education & Awareness': 'education',
  'Biodiversity': 'rewild',
  'Waste Reduction': 'circular',
  'Climate Finance': 'energy',
  'Research & Data': 'policy',
  'Built Environment': 'mobility',
  'Ocean & Marine': 'water',
}

export const DEFAULT_IMG_KEY = 'rewild'

/** Image key → cover gradient (each mirrors the design's `.img-*` classes). */
export const IMG_CLASS: Record<string, string> = {
  energy: '[background:radial-gradient(circle_at_60%_40%,#4A7FD4_0%,transparent_60%),linear-gradient(135deg,#0E1A2B,#2E5FAA)]',
  rewild: '[background:radial-gradient(circle_at_70%_60%,#4a8b6e_0%,transparent_60%),linear-gradient(135deg,#1a3d2c,#6b9d7e)]',
  circular: '[background:radial-gradient(circle_at_30%_50%,#f4a535_0%,transparent_70%),linear-gradient(160deg,#5C3600,#B86E00)]',
  policy: '[background:radial-gradient(circle_at_50%_30%,#B2D0F5_0%,transparent_65%),linear-gradient(160deg,#152236,#1B3A6B)]',
  food: '[background:radial-gradient(circle_at_25%_70%,#7DD3B0_0%,transparent_70%),linear-gradient(135deg,#1A5C40,#3DAF7C)]',
  mobility: '[background:radial-gradient(circle_at_70%_30%,#FAD08F_0%,transparent_60%),linear-gradient(160deg,#2E1A00,#8A5200)]',
  water: '[background:radial-gradient(circle_at_30%_50%,#7AAEE8_0%,transparent_65%),linear-gradient(135deg,#060D18,#1B3A6B)]',
  education: '[background:radial-gradient(circle_at_60%_50%,#F7BD64_0%,transparent_60%),linear-gradient(135deg,#2A3A52,#5A7090)]',
}

/**
 * One flat colour per image key, for the square in the card header:
 * taken from the gradient above. Decoration only — the type name
 * beside it carries the meaning.
 */
export const TYPE_SQUARE_CLASS: Record<string, string> = {
  energy: 'bg-[#4A7FD4]',
  rewild: 'bg-[#6b9d7e]',
  circular: 'bg-[#B86E00]',
  policy: 'bg-[#B2D0F5]',
  food: 'bg-[#3DAF7C]',
  mobility: 'bg-[#8A5200]',
  water: 'bg-[#7AAEE8]',
  education: 'bg-[#5A7090]',
}

/** The image key for a project type name (or for none). */
export function imgKeyForType(typeName: string | null | undefined): string {
  return (typeName && TYPE_IMG_KEY[typeName]) || DEFAULT_IMG_KEY
}
