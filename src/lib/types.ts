export type VoiceGender = 'female' | 'male'

export interface Character {
  id: string
  name: string
  species: string
  role: string
  bio: string
  voiceGender: VoiceGender
  /** key into the Animal component's artwork variants */
  art: 'snowshoe-cat' | 'polar-bear' | 'ferret' | 'fox' | 'wolf' | 'black-cat' | 'squirrel'
}

export interface Choice {
  label: string
  correct: boolean
  /** gentle hint shown when this (wrong) choice is picked */
  hint?: string
}

export interface QuestStep {
  id: string
  /** story scene text narrated by the guide */
  scene: string
  prompt: string
  choices: Choice[]
  /** id of the next step, or null when this step completes the quest */
  next: string | null
}

export interface Quest {
  id: string
  title: string
  guideId: string
  summary: string
  badge: string
  steps: QuestStep[]
}

export interface CatalogItem {
  title: string
  author: string
  isbn: string
  keywords: string[]
  shelf: string
}
