import { describe, expect, it } from 'vitest'
import { characters, quests } from '../src/data/content'
import { pickVoice, type VoiceLike } from '../src/lib/voices'

describe('content', () => {
  it('has seven friends with bios, favourites and mottos', () => {
    expect(characters).toHaveLength(7)
    for (const c of characters) {
      expect(c.bio.length).toBeGreaterThan(0)
      expect(c.favourite).toBeTruthy()
      expect(c.motto).toBeTruthy()
    }
  })

  it('has five quests, each guided by a known friend', () => {
    expect(quests).toHaveLength(5)
    const ids = new Set(characters.map((c) => c.id))
    for (const q of quests) expect(ids.has(q.guide)).toBe(true)
  })

  it('every quest choice step has exactly one correct option with hints on wrong ones', () => {
    for (const quest of quests) {
      for (const step of quest.steps) {
        if (step.kind !== 'choice' || !step.options) continue
        expect(step.options.filter((o) => o.correct)).toHaveLength(1)
        for (const wrong of step.options.filter((o) => !o.correct)) {
          expect(wrong.hint).toBeTruthy()
        }
      }
    }
  })
})

describe('British voice picking', () => {
  const voices: VoiceLike[] = [
    { name: 'Microsoft Zira', lang: 'en-US' },
    { name: 'Google UK English Female', lang: 'en-GB' },
    { name: 'Google UK English Male', lang: 'en-GB' },
    { name: 'Daniel', lang: 'en-GB' },
  ]

  it('picks a female en-GB voice for female characters', () => {
    expect(pickVoice(voices, 'female')?.name).toBe('Google UK English Female')
  })

  it('picks a male en-GB voice for male characters', () => {
    expect(pickVoice(voices, 'male')?.name).toBe('Google UK English Male')
  })

  it('falls back to any en-GB voice, then any English voice', () => {
    expect(pickVoice([{ name: 'Daniel', lang: 'en-GB' }], 'female')?.name).toBe('Daniel')
    expect(pickVoice([{ name: 'Zira', lang: 'en-US' }], 'male')?.name).toBe('Zira')
    expect(pickVoice([], 'male')).toBeUndefined()
  })
})
