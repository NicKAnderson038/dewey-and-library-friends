export type VoiceGender = 'female' | 'male'

export interface Character {
  id: string
  name: string
  species: string
  role: string
  voiceGender: VoiceGender
  /** speechSynthesis pitch/rate flavour per character */
  pitch: number
  rate: number
  questId: string | null
  bio: string[]
  favourite: string
  motto: string
}

export interface QuestOption {
  icon: string
  label: string
  sub?: string
  correct?: boolean
  hint?: string
}

export interface QuestStep {
  guide: string
  wizard: string
  narration: string
  patron?: string
  screenTitle: string
  screenSub?: string
  screenCard?: string
  alertCard?: string
  kind: 'choice' | 'input'
  options?: QuestOption[]
  inputLabel?: string
  inputPlaceholder?: string
  inputChips?: string[]
  accept?: string[]
  inputHint?: string
  success: string
}

export interface Quest {
  id: string
  title: string
  skill: string
  blurb: string
  guide: string
  badge: string
  recap: string[]
  steps: QuestStep[]
}
