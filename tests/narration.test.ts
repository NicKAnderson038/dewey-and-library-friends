import { existsSync, readFileSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { templateToRegExp } from '../src/lib/narration'

interface NarrationLine {
  template: string
  guide: string
  gender: 'female' | 'male'
  category: string
  spoken: string
}

const lines = JSON.parse(
  readFileSync(new URL('../scripts/narration-lines.json', import.meta.url), 'utf8'),
) as NarrationLine[]
const manifest = JSON.parse(
  readFileSync(new URL('../public/audio/manifest.json', import.meta.url), 'utf8'),
) as { version: number; lines: [string, string, string][] }

describe('pre-rendered narration manifest', () => {
  it('covers every inventoried spoken line exactly once', () => {
    expect(manifest.lines).toHaveLength(lines.length)
    const keys = new Set(manifest.lines.map(([t, g]) => t + '|' + g))
    for (const line of lines) {
      expect(keys.has(line.template + '|' + line.gender)).toBe(true)
    }
  })

  it('has a real MP3 file on disk for every line, in the guide gender', () => {
    for (const [, gender, file] of manifest.lines) {
      expect(file).toMatch(new RegExp(`^/audio/${gender[0]}/[0-9a-f]{20}\\.mp3$`))
      const path = new URL('../public' + file, import.meta.url)
      expect(existsSync(path)).toBe(true)
      expect(statSync(path).size).toBeGreaterThan(512)
    }
  })

  it('inventories welcome, bios, quests, challenge, drills and summaries', () => {
    const categories = new Set(lines.map((l) => l.category))
    for (const c of [
      'welcome',
      'bio',
      'quest-narration',
      'quest-hint',
      'challenge-narration',
      'challenge-hint',
      'drill-instruction',
      'drill-short',
      'drill-hint',
      'summary',
    ]) {
      expect(categories.has(c)).toBe(true)
    }
    expect(lines.filter((l) => l.category === 'bio')).toHaveLength(7)
  })

  it('renders templated lines with fixed generic phrasing, no placeholders', () => {
    for (const line of lines) {
      expect(line.spoken).not.toMatch(/\{\w+\}/)
      expect(line.spoken.length).toBeGreaterThan(0)
    }
    const templated = lines.filter((l) => l.template.includes('{'))
    expect(templated.length).toBeGreaterThan(0)
    expect(templated.some((l) => l.spoken.includes('your patron'))).toBe(true)
  })
})

describe('narration template matching', () => {
  it('matches live lines with real names, titles and dates substituted', () => {
    const re = templateToRegExp(
      '{name} wants {title} reserved. Any copy will do — whichever comes back first.',
    )
    expect(
      re.test(
        "Marta Kowalski wants The Baker's Secret reserved. Any copy will do — whichever comes back first.",
      ),
    ).toBe(true)
    expect(re.test('Marta Kowalski wants a hold placed.')).toBe(false)
  })

  it('matches possessives and amounts', () => {
    expect(
      templateToRegExp("Scan {name}'s card, then pay {money}.").test(
        "Scan Marta's card, then pay $12.50.",
      ),
    ).toBe(true)
  })
})
