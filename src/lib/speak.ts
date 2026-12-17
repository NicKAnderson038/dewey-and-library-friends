import { characters } from '../data/content'
import { speakLine, stopNarration, unlockNarration } from './narration'

export const characterById = (id: string) =>
  characters.find((c) => c.id === id) ?? characters[0]

/**
 * Speak in the character's British voice: pre-rendered MP3 narration
 * (female/male per character), falling back to the device's
 * speechSynthesis voice for anything not in the manifest.
 */
export function speak(text: string, characterId = 'dewey'): void {
  const ch = characterById(characterId)
  speakLine(text, ch.voiceGender, ch.pitch, ch.rate)
}

export function stopSpeaking(): void {
  stopNarration()
}

/** Call inside tap handlers (voices toggle, Listen buttons) for iOS. */
export { unlockNarration }
