// Unified app state, persisted in localStorage. Shape and key match the
// prototype (dewey-and-library-friends-v1) so saved progress carries over:
// quest stars/done, voice + theme prefs, checkout-drill stats, per-drill
// stats for the 26 generic drills, and boss-challenge stats.

export interface DrillStats {
  sessions: number
  totalReps: number
  totalErrors: number
  bestStreak: number
  bestRepMs: number | null
  lastAvgMs: number | null
  lastClean: number
}

export interface ChallengeStats {
  plays: number
  bestStars: number
  bestTimeMs: number | null
  lastTimeMs: number | null
  lastSlips: number | null
  badge: boolean
  lastScenarioId: string | null
}

export interface AppState {
  stars: Record<string, number>
  done: Record<string, boolean>
  voices: boolean
  theme: 'light' | 'dark' | null
  /** checkout drill stats */
  drill: DrillStats
  /** generic drill stats by drill id */
  drills: Record<string, DrillStats>
  challenge: ChallengeStats
}

export const PROGRESS_KEY = 'dewey-and-library-friends-v1'

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export const freshDrillStats = (): DrillStats => ({
  sessions: 0,
  totalReps: 0,
  totalErrors: 0,
  bestStreak: 0,
  bestRepMs: null,
  lastAvgMs: null,
  lastClean: 0,
})

export const freshChallengeStats = (): ChallengeStats => ({
  plays: 0,
  bestStars: 0,
  bestTimeMs: null,
  lastTimeMs: null,
  lastSlips: null,
  badge: false,
  lastScenarioId: null,
})

export const freshState = (): AppState => ({
  stars: {},
  done: {},
  voices: false,
  theme: null,
  drill: freshDrillStats(),
  drills: {},
  challenge: freshChallengeStats(),
})

export function loadState(storage: StorageLike): AppState {
  const base = freshState()
  try {
    const saved = JSON.parse(storage.getItem(PROGRESS_KEY) ?? 'null') as
      | Partial<AppState>
      | null
    if (!saved || typeof saved !== 'object') return base
    const drills: Record<string, DrillStats> = {}
    for (const [id, stats] of Object.entries(saved.drills ?? {})) {
      drills[id] = { ...freshDrillStats(), ...stats }
    }
    return {
      ...base,
      ...saved,
      drill: { ...freshDrillStats(), ...(saved.drill ?? {}) },
      drills,
      challenge: { ...freshChallengeStats(), ...(saved.challenge ?? {}) },
    }
  } catch {
    return base
  }
}

export function saveState(storage: StorageLike, state: AppState): void {
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(state))
  } catch {
    // storage full/blocked: the app still works, progress just won't persist
  }
}

export function resetState(storage: StorageLike): AppState {
  storage.removeItem(PROGRESS_KEY)
  return freshState()
}

export const drillStatsFor = (state: AppState, id: string): DrillStats =>
  id === 'checkout' ? state.drill : (state.drills[id] ?? freshDrillStats())

/** Fold one finished rep into a drill's lifetime stats (pure). */
export function recordRep(
  stats: DrillStats,
  rep: { ms: number; errors: number; streak: number },
): DrillStats {
  return {
    ...stats,
    totalReps: stats.totalReps + 1,
    totalErrors: stats.totalErrors + rep.errors,
    bestStreak: Math.max(stats.bestStreak, rep.streak),
    bestRepMs: stats.bestRepMs == null ? rep.ms : Math.min(stats.bestRepMs, rep.ms),
  }
}

/** Fold a finished 10-rep session into a drill's lifetime stats (pure). */
export function recordSession(
  stats: DrillStats,
  results: { ms: number; clean: boolean }[],
): DrillStats {
  const total = results.reduce((n, x) => n + x.ms, 0)
  return {
    ...stats,
    sessions: stats.sessions + 1,
    lastAvgMs: Math.round(total / results.length),
    lastClean: results.filter((x) => x.clean).length,
  }
}
