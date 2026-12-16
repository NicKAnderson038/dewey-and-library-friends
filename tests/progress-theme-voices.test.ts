import { describe, expect, it } from 'vitest'
import { characters } from '../src/data/characters'
import {
  completeQuest,
  emptyProgress,
  loadProgress,
  resetProgress,
  saveProgress,
  totalStars,
  type StorageLike,
} from '../src/lib/progress'
import {
  loadThemePreference,
  resolveTheme,
  saveThemePreference,
} from '../src/lib/theme'
import { pickVoice, type VoiceLike } from '../src/lib/voices'

function fakeStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  }
}

describe('progress save / load / reset', () => {
  it('starts empty and round-trips through storage', () => {
    const storage = fakeStorage()
    expect(loadProgress(storage)).toEqual(emptyProgress)
    const progress = completeQuest(emptyProgress, 'cataloguing-search', 2, 'Catalogue Detective')
    saveProgress(storage, progress)
    expect(loadProgress(storage)).toEqual(progress)
    expect(totalStars(loadProgress(storage))).toBe(2)
  })

  it('keeps the best star count and adds each badge once', () => {
    let p = completeQuest(emptyProgress, 'holds', 3, 'Hold Whisperer')
    p = completeQuest(p, 'holds', 1, 'Hold Whisperer')
    expect(p.stars['holds']).toBe(3)
    expect(p.badges).toEqual(['Hold Whisperer'])
  })

  it('start-fresh clears stored progress', () => {
    const storage = fakeStorage()
    saveProgress(storage, completeQuest(emptyProgress, 'holds', 3, 'Hold Whisperer'))
    expect(resetProgress(storage)).toEqual(emptyProgress)
    expect(loadProgress(storage)).toEqual(emptyProgress)
  })

  it('corrupt stored data falls back to empty progress', () => {
    const storage = fakeStorage()
    storage.setItem('dewey-progress', '{not json')
    expect(loadProgress(storage)).toEqual(emptyProgress)
  })
})

describe('theme auto vs manual override', () => {
  it('auto follows the system', () => {
    expect(resolveTheme('auto', true)).toBe('dark')
    expect(resolveTheme('auto', false)).toBe('light')
  })

  it('manual choice overrides the system', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })

  it('manual choice persists; auto clears it', () => {
    const storage = fakeStorage()
    expect(loadThemePreference(storage)).toBe('auto')
    saveThemePreference(storage, 'dark')
    expect(loadThemePreference(storage)).toBe('dark')
    saveThemePreference(storage, 'auto')
    expect(loadThemePreference(storage)).toBe('auto')
  })
})

describe('British voice selection', () => {
  const voices: VoiceLike[] = [
    { name: 'Microsoft Zira', lang: 'en-US' },
    { name: 'Google UK English Female', lang: 'en-GB' },
    { name: 'Google UK English Male', lang: 'en-GB' },
    { name: 'Daniel', lang: 'en-GB' },
  ]

  it('picks a British female voice', () => {
    expect(pickVoice(voices, 'female')?.name).toContain('Female')
  })

  it('picks a British male voice (not fooled by "female")', () => {
    const picked = pickVoice(voices, 'male')
    expect(picked?.lang).toBe('en-GB')
    expect(picked?.name.toLowerCase()).not.toContain('female')
  })

  it('falls back to any British voice when gender is unavailable', () => {
    const only = [{ name: 'Serena', lang: 'en-GB' }]
    expect(pickVoice(only, 'male')?.name).toBe('Serena')
  })

  it('falls back to English, then to any voice, then undefined', () => {
    expect(pickVoice([{ name: 'Zira', lang: 'en-US' }], 'female')?.name).toBe('Zira')
    expect(pickVoice([{ name: 'Amelie', lang: 'fr-FR' }], 'female')?.name).toBe('Amelie')
    expect(pickVoice([], 'female')).toBeUndefined()
  })
})

describe('characters', () => {
  it('all seven friends are present with bios and roles', () => {
    expect(characters).toHaveLength(7)
    const species = characters.map((c) => c.species)
    for (const expected of [
      'Snowshoe cat',
      'Polar bear',
      'Ferret',
      'Small fox',
      'Wolf',
      'Black cat',
      'Bushy-tailed tree squirrel',
    ]) {
      expect(species).toContain(expected)
    }
    for (const c of characters) {
      expect(c.bio.length).toBeGreaterThan(80)
      expect(c.role).toBeTruthy()
      expect(['female', 'male']).toContain(c.voiceGender)
    }
  })

  it('Dewey the snowshoe cat is the main guide', () => {
    const dewey = characters.find((c) => c.id === 'dewey')
    expect(dewey?.species).toBe('Snowshoe cat')
    expect(dewey?.role).toBe('Main guide')
  })

  it('both British voice genders are represented', () => {
    expect(characters.some((c) => c.voiceGender === 'female')).toBe(true)
    expect(characters.some((c) => c.voiceGender === 'male')).toBe(true)
  })
})
