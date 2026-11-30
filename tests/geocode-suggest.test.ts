import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchSuggestions, rememberedSuggestions, suggestUrl } from '@/lib/geocode-suggest'

describe('suggestUrl', () => {
  it('is null for text too short to look up', () => {
    expect(suggestUrl(' f ', 'en')).toBeNull()
  })

  it('gives the same URL however the same town is typed', () => {
    const plain = suggestUrl('la chaux', 'fr')
    expect(suggestUrl('  La   CHAUX ', 'fr')).toBe(plain)
    expect(plain).toBe('/api/geocode?q=la+chaux&lang=fr')
  })

  it('rounds the map position to whole degrees', () => {
    expect(suggestUrl('bern', 'de', { lat: 46.948, lng: 7.447 })).toBe(
      '/api/geocode?q=bern&lang=de&near=47%2C7',
    )
  })
})

describe('fetchSuggestions', () => {
  afterEach(() => vi.unstubAllGlobals())

  const hit = { name: 'Bern', context: 'Switzerland', lat: 46.9, lng: 7.4 }

  it('remembers an answer for the next time', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ hits: [hit] })))
    const url = '/api/geocode?q=bern&lang=en'
    expect(rememberedSuggestions(url)).toBeUndefined()
    expect(await fetchSuggestions(url)).toEqual([hit])
    expect(rememberedSuggestions(url)).toEqual([hit])
  })

  it('is null, and remembers nothing, when the lookup fails', async () => {
    const url = '/api/geocode?q=down&lang=en'
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ hits: null }, { status: 503 })))
    expect(await fetchSuggestions(url)).toBeNull()
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new Error('offline'))))
    expect(await fetchSuggestions(url)).toBeNull()
    expect(rememberedSuggestions(url)).toBeUndefined()
  })
})
