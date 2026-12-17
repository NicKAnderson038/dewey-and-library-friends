import { describe, expect, it } from 'vitest'
import {
  PROGRESS_KEY,
  drillStatsFor,
  freshState,
  loadState,
  recordRep,
  recordSession,
  resetState,
  saveState,
  type StorageLike,
} from '../src/lib/progress'

function memoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  }
}

describe('progress persistence', () => {
  it('starts fresh when nothing is saved', () => {
    expect(loadState(memoryStorage())).toEqual(freshState())
  })

  it('round-trips stars, voices, theme, drill and challenge metrics', () => {
    const storage = memoryStorage()
    const state = freshState()
    state.stars = { checkout: 3 }
    state.done = { checkout: true }
    state.voices = true
    state.theme = 'dark'
    state.drill = recordRep(state.drill, { ms: 42000, errors: 0, streak: 1 })
    state.drills.holds = recordSession(drillStatsFor(state, 'holds'), [
      { ms: 30000, clean: false },
      { ms: 20000, clean: true },
    ])
    state.challenge = {
      plays: 2,
      bestStars: 3,
      bestTimeMs: 90000,
      lastTimeMs: 95000,
      lastSlips: 1,
      badge: true,
      lastScenarioId: 'okafor',
    }
    saveState(storage, state)
    expect(loadState(storage)).toEqual(state)
  })

  it('loads prototype-shaped saved state (same storage key/shape)', () => {
    const storage = memoryStorage()
    storage.setItem(
      PROGRESS_KEY,
      JSON.stringify({
        stars: { holds: 2 },
        done: { holds: true },
        voices: true,
        theme: 'light',
        drill: { sessions: 1, totalReps: 10, bestStreak: 6, bestRepMs: 21000, lastAvgMs: 34000 },
        drills: {},
        challenge: { plays: 1, bestStars: 2, bestTimeMs: 120000, badge: true },
      }),
    )
    const state = loadState(storage)
    expect(state.stars.holds).toBe(2)
    expect(state.voices).toBe(true)
    expect(state.theme).toBe('light')
    expect(state.drill.bestStreak).toBe(6)
    expect(state.challenge.badge).toBe(true)
  })

  it('falls back to fresh state on corrupt JSON', () => {
    const storage = memoryStorage()
    storage.setItem(PROGRESS_KEY, '{not json')
    expect(loadState(storage)).toEqual(freshState())
  })

  it('reset clears saved progress', () => {
    const storage = memoryStorage()
    const state = freshState()
    state.stars = { checkout: 3 }
    saveState(storage, state)
    expect(resetState(storage)).toEqual(freshState())
    expect(loadState(storage)).toEqual(freshState())
  })
})

describe('drill metrics', () => {
  it('recordRep tracks totals, best streak and fastest rep', () => {
    let stats = drillStatsFor(freshState(), 'checkout')
    stats = recordRep(stats, { ms: 50000, errors: 2, streak: 0 })
    stats = recordRep(stats, { ms: 30000, errors: 0, streak: 1 })
    stats = recordRep(stats, { ms: 40000, errors: 0, streak: 2 })
    expect(stats.totalReps).toBe(3)
    expect(stats.bestStreak).toBe(2)
    expect(stats.bestRepMs).toBe(30000)
  })

  it('recordSession counts the session and averages rep times', () => {
    const stats = recordSession(drillStatsFor(freshState(), 'bills'), [
      { ms: 20000, clean: true },
      { ms: 40000, clean: false },
    ])
    expect(stats.sessions).toBe(1)
    expect(stats.lastAvgMs).toBe(30000)
  })

  it('drillStatsFor reads checkout from drill and others from drills', () => {
    const state = freshState()
    state.drill.totalReps = 10
    state.drills.holds = { sessions: 1, totalReps: 10, totalErrors: 3, bestStreak: 4, bestRepMs: 1, lastAvgMs: 2, lastClean: 7 }
    expect(drillStatsFor(state, 'checkout').totalReps).toBe(10)
    expect(drillStatsFor(state, 'holds').bestStreak).toBe(4)
    expect(drillStatsFor(state, 'checkin').totalReps).toBe(0)
  })
})
