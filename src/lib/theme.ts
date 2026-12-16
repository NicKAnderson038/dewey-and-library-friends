import type { StorageLike } from './progress'

export type ThemeName = 'light' | 'dark'
/** 'auto' follows the system; light/dark is a remembered manual choice. */
export type ThemePreference = 'auto' | ThemeName

export const THEME_KEY = 'dewey-theme'

export function loadThemePreference(storage: StorageLike): ThemePreference {
  const raw = storage.getItem(THEME_KEY)
  return raw === 'light' || raw === 'dark' ? raw : 'auto'
}

export function saveThemePreference(
  storage: StorageLike,
  pref: ThemePreference,
): void {
  if (pref === 'auto') storage.removeItem(THEME_KEY)
  else storage.setItem(THEME_KEY, pref)
}

/** Manual choice wins; auto follows the system preference. */
export function resolveTheme(
  pref: ThemePreference,
  systemPrefersDark: boolean,
): ThemeName {
  if (pref !== 'auto') return pref
  return systemPrefersDark ? 'dark' : 'light'
}
