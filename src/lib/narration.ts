// Pre-rendered British narration (MP3) with speechSynthesis fallback.
//
// Every spoken line in the app was inventoried at build time
// (scripts/narration-inventory.mjs): fixed lines map to one MP3 each,
// templated lines (patron names, titles, dates, amounts change per rep)
// map to one MP3 whose rendering uses a fixed generic phrase ("your
// patron", "the book", "the date shown") while the on-screen text keeps
// the exact values. Female characters use Piper en_GB-cori, male
// characters en_GB-alan (scripts/generate-narration.py).
//
// The manifest (public/audio/manifest.json) is fetched lazily the first
// time voices are switched on — never preloaded with the app shell — and
// each MP3 is fetched only when its line is first spoken, then kept by
// the service worker's runtime cache. Anything unmatched (or a missing
// file) falls back to the device's British speechSynthesis voice.
import type { VoiceGender } from './types'
import { pickVoice } from './voices'

export type ManifestLine = [template: string, gender: VoiceGender, file: string]

const MANIFEST_URL = '/audio/manifest.json'

let manifestPromise: Promise<ManifestLine[]> | null = null
let exact = new Map<string, string>() // template|gender -> file
let patterns: { re: RegExp; gender: VoiceGender; file: string }[] = []
let manifestReady = false

/** Compile a narration template ("{name} wants {title} reserved…") to a
 * matcher for the live line with real names/titles substituted in. */
export function templateToRegExp(template: string): RegExp {
  return new RegExp(
    '^' +
      template
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\\{\w+\\}/g, '.+?') +
      '$',
  )
}

export function preloadNarration(): void {
  if (manifestPromise || typeof fetch === 'undefined') return
  manifestPromise = fetch(MANIFEST_URL)
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((data: { lines: ManifestLine[] }) => {
      const lines = data.lines ?? []
      exact = new Map(lines.map(([t, g, f]) => [t + '|' + g, f]))
      patterns = lines
        .filter(([t]) => t.includes('{'))
        .sort((a, b) => b[0].length - a[0].length)
        .map(([t, g, f]) => ({ re: templateToRegExp(t), gender: g, file: f }))
      manifestReady = true
      return lines
    })
    .catch(() => {
      manifestPromise = null // allow a later retry; fallback covers us
      return []
    })
}

/** Find the MP3 for a spoken line, preferring the character's gender. */
export function findNarrationFile(
  text: string,
  gender: VoiceGender,
): string | undefined {
  if (!manifestReady) return undefined
  const other: VoiceGender = gender === 'female' ? 'male' : 'female'
  return (
    exact.get(text + '|' + gender) ??
    exact.get(text + '|' + other) ??
    patterns.find((p) => p.gender === gender && p.re.test(text))?.file ??
    patterns.find((p) => p.re.test(text))?.file
  )
}

/* ---------------- playback (iOS-safe) ---------------- */

let audio: HTMLAudioElement | null = null
let unlocked = false
let pending: { text: string; gender: VoiceGender; pitch: number; rate: number } | null =
  null

function ensureAudio(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio()
    audio.preload = 'auto'
  }
  return audio
}

/**
 * Unlock audio + speechSynthesis inside a tap/click handler. iOS Safari
 * silently drops the first speak()/play() that isn't synchronous inside
 * a user gesture, which is why voices never worked on iPhone before.
 * Call this from the voices toggle and any Listen/hello button.
 */
export function unlockNarration(): void {
  preloadNarration()
  try {
    const el = ensureAudio()
    if (!unlocked) {
      // A silent blip on the shared element marks it user-activated for
      // the rest of the session, so later step-change narration plays.
      el.src =
        'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA='
      void el.play().then(
        () => {
          unlocked = true
          el.pause()
          if (pending) {
            const p = pending
            pending = null
            speakLine(p.text, p.gender, p.pitch, p.rate)
          }
        },
        () => undefined,
      )
    }
  } catch {
    /* fallback path below still applies */
  }
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.resume()
      const u = new SpeechSynthesisUtterance('')
      u.volume = 0
      window.speechSynthesis.speak(u)
      // Warm the voice list; Safari/Chrome populate it asynchronously.
      window.speechSynthesis.getVoices()
    }
  } catch {
    /* no speechSynthesis on this device */
  }
}

let voicesCache: SpeechSynthesisVoice[] = []
function deviceVoices(): SpeechSynthesisVoice[] {
  if (!('speechSynthesis' in window)) return []
  const now = window.speechSynthesis.getVoices()
  if (now.length) voicesCache = now
  return voicesCache
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.addEventListener?.('voiceschanged', () => deviceVoices())
}

function speakFallback(
  text: string,
  gender: VoiceGender,
  pitch: number,
  rate: number,
): void {
  if (!('speechSynthesis' in window)) return
  const synth = window.speechSynthesis
  synth.cancel()
  synth.resume() // Safari sometimes starts the engine paused
  const u = new SpeechSynthesisUtterance(text)
  const voice = pickVoice(deviceVoices(), gender)
  if (voice) {
    u.voice = voice // never leave null: iOS handles a null voice poorly
    u.lang = voice.lang
  } else {
    u.lang = 'en-GB'
  }
  u.pitch = pitch
  u.rate = rate
  synth.speak(u)
}

export function speakLine(
  text: string,
  gender: VoiceGender,
  pitch = 1,
  rate = 1,
): void {
  const clean = text.replace(/["“”]/g, '').replace(/\s+/g, ' ').trim()
  if (!clean) return
  preloadNarration()
  stopNarration()
  // Rep summaries append a stopwatch time ("Clean rep! 0:08.3."); the
  // MP3 covers the words, the time stays on screen.
  const lookup = clean.replace(/\s+\d+:\d+\.\d+\.$/, '')
  const file = findNarrationFile(lookup, gender)
  if (!file) {
    // Manifest not loaded yet or line not inventoried: device voice now,
    // MP3 from the next line on once the manifest lands.
    speakFallback(clean, gender, pitch, rate)
    return
  }
  const el = ensureAudio()
  el.src = file
  void el.play().then(
    () => {
      unlocked = true
    },
    () => {
      // Autoplay policy (no gesture yet this session) or missing file:
      // queue for the next tap if never unlocked, else fall back.
      if (!unlocked) {
        pending = { text: clean, gender, pitch, rate }
        window.addEventListener('pointerdown', unlockNarration, { once: true })
      } else {
        speakFallback(clean, gender, pitch, rate)
      }
    },
  )
}

export function stopNarration(): void {
  pending = null
  if (audio) {
    audio.pause()
    audio.removeAttribute('src')
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}
