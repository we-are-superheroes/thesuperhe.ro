/**
 * The few `map` messages the hero map shows in the browser. The marketing
 * pages do not ship the whole `map` catalog; these reach the hero through a
 * provider of its own (Hero in app/(marketing)/page.tsx). A message the hero
 * map or the pieces it borrows from /map start to use must be added here;
 * tests/i18n-catalogs.test.ts checks that every path still exists.
 */
export const HERO_MAP_MESSAGES = [
  'marketing.heroMap',
  'map.page.whereLabel',
  'map.page.wherePlaceholder',
  'map.page.whereSearch',
  'map.page.whereSearching',
  'map.page.whereNoMatch',
  'map.page.whereChoose',
  'map.page.distanceLabel',
  'map.page.distanceOption',
  'map.page.loadFailed',
  'map.page.legend',
  'map.page.zoomIn',
  'map.page.zoomOut',
  'map.page.useMyLocation',
  'map.page.mapUnavailable',
  'map.page.gestureTouch',
  'map.page.gestureCtrl',
  'map.page.gestureCmd',
  'map.badges.hero',
  'map.badges.indie',
  'map.categories',
  'map.card.pinHero',
  'map.card.pinIndie',
] as const
