import type { VoiceGender } from './types'

export interface VoiceLike {
  name: string
  lang: string
}

// Common British voice names across platforms (best-effort heuristics;
// actual availability depends on the visitor's device).
const FEMALE_HINTS = ['female','zira','samantha','serena','kate','stephanie','fiona','moira','tessa','veena','karen','catherine','hazel','susan','libby','mia','sonia','aria','jenny','emma','amy','joanna','salli','kendra','kimberly','ivy','nicole','alice','amelie']
const MALE_HINTS = ['male','david','daniel','george','arthur','brian','ryan','thomas','oliver','james','christopher','eric','guy','matthew','justin','joey','russell']

const isBritish = (v: VoiceLike) => v.lang.toLowerCase().replace('_', '-').startsWith('en-gb')
const matchesGender = (v: VoiceLike, gender: VoiceGender) => {
  const name = v.name.toLowerCase()
  const hints = gender === 'female' ? FEMALE_HINTS : MALE_HINTS
  // 'female' contains 'male', so check female first for male matching.
  if (gender === 'male' && name.includes('female')) return false
  return hints.some((h) => name.includes(h))
}

/**
 * Pick a British-accented voice of the requested gender.
 * Fallback chain: en-GB + gender -> any en-GB -> any English -> first voice.
 * Returns undefined only when the device offers no voices at all.
 */
export function pickVoice<T extends VoiceLike>(
  voices: T[],
  gender: VoiceGender,
): T | undefined {
  if (voices.length === 0) return undefined
  return (
    voices.find((v) => isBritish(v) && matchesGender(v, gender)) ??
    voices.find(isBritish) ??
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ??
    voices[0]
  )
}
