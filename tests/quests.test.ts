import { describe, expect, it } from 'vitest'
import { characters } from '../src/data/characters'
import { quests } from '../src/data/quests'
import { searchCatalog } from '../src/lib/search'

describe('quest integrity', () => {
  it('cataloguing quest comes first', () => {
    expect(quests[0].id).toBe('cataloguing-search')
  })

  it('covers cataloguing, check-out, check-in, holds, patron lookup', () => {
    expect(quests.map((q) => q.id)).toEqual([
      'cataloguing-search',
      'check-out',
      'check-in',
      'holds',
      'patron-lookup',
    ])
  })

  it('every step link resolves and every quest is completable', () => {
    for (const quest of quests) {
      const ids = new Set(quest.steps.map((s) => s.id))
      expect(ids.size).toBe(quest.steps.length)
      for (const step of quest.steps) {
        if (step.next !== null) expect(ids.has(step.next)).toBe(true)
        // exactly one correct choice; wrong choices carry a gentle hint
        expect(step.choices.filter((c) => c.correct)).toHaveLength(1)
        for (const choice of step.choices) {
          if (!choice.correct) expect(choice.hint).toBeTruthy()
        }
      }
      // walk the chain from the first step; must terminate at null
      let current: string | null = quest.steps[0].id
      const seen = new Set<string>()
      while (current !== null) {
        expect(seen.has(current)).toBe(false)
        seen.add(current)
        current = quest.steps.find((s) => s.id === current)!.next
      }
      expect(seen.size).toBe(quest.steps.length)
    }
  })

  it('every quest guide is a real character', () => {
    const ids = new Set(characters.map((c) => c.id))
    for (const quest of quests) expect(ids.has(quest.guideId)).toBe(true)
  })
})

describe('cataloguing search behaviour', () => {
  it('exact title search misses when the title is slightly wrong (singular)', () => {
    expect(searchCatalog('title', 'The Midnight Library Cat')).toEqual([])
  })

  it('exact title search hits when the title is exactly right', () => {
    const hits = searchCatalog('title', 'The Midnight Library Cats')
    expect(hits).toHaveLength(1)
    expect(hits[0].author).toBe('Priya Anand')
  })

  it('keyword search rescues the missed title', () => {
    const hits = searchCatalog('keyword', 'midnight library cat')
    expect(hits.map((h) => h.title)).toContain('The Midnight Library Cats')
  })

  it('author search rescues it too', () => {
    expect(searchCatalog('author', 'anand')).toHaveLength(1)
  })

  it('ISBN search rescues it too (hyphens tolerated)', () => {
    expect(searchCatalog('isbn', '978-0000000001')).toHaveLength(1)
  })

  it('empty query finds nothing', () => {
    expect(searchCatalog('keyword', '   ')).toEqual([])
  })
})
