export interface Progress {
  /** questId -> stars earned (best run) */
  stars: Record<string, number>
  badges: string[]
}

export const PROGRESS_KEY = 'dewey-progress'
export const emptyProgress: Progress = { stars: {}, badges: [] }

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export function loadProgress(storage: StorageLike): Progress {
  try {
    const raw = storage.getItem(PROGRESS_KEY)
    if (!raw) return { stars: {}, badges: [] }
    const parsed = JSON.parse(raw) as Partial<Progress>
    return {
      stars: parsed.stars ?? {},
      badges: parsed.badges ?? [],
    }
  } catch {
    return { stars: {}, badges: [] }
  }
}

export function saveProgress(storage: StorageLike, progress: Progress): void {
  storage.setItem(PROGRESS_KEY, JSON.stringify(progress))
}

export function resetProgress(storage: StorageLike): Progress {
  storage.removeItem(PROGRESS_KEY)
  return { stars: {}, badges: [] }
}

/** Record a finished quest; keeps the best star count, adds the badge once. */
export function completeQuest(
  progress: Progress,
  questId: string,
  stars: number,
  badge: string,
): Progress {
  return {
    stars: {
      ...progress.stars,
      [questId]: Math.max(progress.stars[questId] ?? 0, stars),
    },
    badges: progress.badges.includes(badge)
      ? progress.badges
      : [...progress.badges, badge],
  }
}

export const totalStars = (progress: Progress): number =>
  Object.values(progress.stars).reduce((sum, n) => sum + n, 0)
