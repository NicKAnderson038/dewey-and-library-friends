import { characters } from '../data/content'
import { pickVoice } from './voices'

export const characterById = (id: string) =>
  characters.find((c) => c.id === id) ?? characters[0]

/** Speak in the character's British voice (male/female per character). */
export function speak(text: string, characterId = 'dewey'): void {
  if (!('speechSynthesis' in window)) return
  const ch = characterById(characterId)
  window.speechSynthesis.cancel()
  const clean = text.replace(/["“”]/g, '').replace(/\s+/g, ' ').trim()
  const u = new SpeechSynthesisUtterance(clean)
  const voice = pickVoice(window.speechSynthesis.getVoices(), ch.voiceGender)
  if (voice) {
    u.voice = voice
    u.lang = voice.lang
  } else {
    u.lang = 'en-GB'
  }
  u.pitch = ch.pitch
  u.rate = ch.rate
  window.speechSynthesis.speak(u)
}

export function stopSpeaking(): void {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel()
}
