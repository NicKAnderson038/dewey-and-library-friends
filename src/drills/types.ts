// Typed public surface for the muscle-memory drills. The queue builders in
// ./builders.ts are a faithful port of the prototype's data-driven builders;
// everything the React engines consume is described here.

export interface DrillPhase {
  id: 'guided' | 'fading' | 'solo' | 'timed'
  label: string
  /** ms of pause before the focus ring appears; 0 = always, Infinity = never */
  ringDelay: number
}

export interface DrillOption {
  icon?: string
  label: string
  sub?: string
  correct?: boolean
  hint?: string
  amt?: string
}

export interface TrayItem {
  icon: string
  what: string
  note?: string
  code?: string
  chipLabel?: string
}

export interface ToolbarHelper {
  id: string
  icon: string
  label: string
  hint?: string
  correct?: boolean
}

export type DrillStepKind =
  | 'wizard'
  | 'scan'
  | 'amount'
  | 'entry'
  | 'calendar'
  | 'choice'
  | 'multi'
  | 'confirm'
  | 'dialog'
  | 'say'
  | 'tab'
  | 'helper'

export interface DrillStep {
  kind: DrillStepKind
  pane: string
  wizard?: string
  activeWizard?: string
  instruction: string
  short?: string
  hint?: string
  feedbackAfter?: string
  panel?: string
  tray?: TrayItem[]
  options?: DrillOption[]
  helpers?: ToolbarHelper[]
  tabs?: { active: string; target?: string | null }
  scan?: {
    label: string
    code: string
    button: string
    placeholder: string
    legend?: string | null
    wrong?: Record<string, string>
    genericHint: string
  }
  amount?: { label: string; button: string; expected: number }
  entry?: {
    label: string
    button: string
    legend?: string
    placeholder?: string
    accept: string[]
    exact?: boolean
    emptyHint?: string
    genericHint?: string
  }
  calendar?: {
    year: number
    month: number
    monthName: string
    day: number
    label: string
    legend?: string
    wrongHint?: string
  }
  multi?: {
    rows: { label: string; sub?: string; amt?: string; correct?: boolean }[]
    button: string
    emptyHint: string
    wrongHint: string
  }
  confirm?: { label: string; wrongLabel: string; wrongHint: string }
  dialogTitle?: string
  dialogBody?: string
}

export interface DrillRep {
  rep: number
  label: string
  trap?: string | null
  steps: DrillStep[]
}

export interface DrillDef {
  title: string
  guide: string
  guideLabel: string
  build: (used: Record<string, boolean>) => DrillRep[]
  toolbar?: ToolbarHelper[]
  doneLine: string
}

export interface RepResult {
  rep: number
  label: string
  ms: number
  errors: number
  hints: number
  trap?: string | null
  clean: boolean
}

/* ---------- lost-card boss challenge ---------- */

export interface ChallengeScenario {
  id: string
  guest: string
  nearGuest: string
  dob: string
  nearDob: string
  street: string
  nearStreet: string
  cardEnding: string
  nearCardEnding: string
  spokenTitle: string
  actualTitle: string
  author: string
  keywordSearch: string
  acceptName: string[]
  acceptTitle: string[]
  decoys: { title: string; author: string; note: string }[]
  copies: string
  specificCopy: string
  pickup: string
  queueAhead: number
  queueWord: string
  [key: string]: unknown
}

export interface ChallengeStep {
  id: string
  guide: string
  wizard: string
  activeWizard?: string | null
  kind: 'wizard' | 'input' | 'choice'
  phase: string
  narration: string
  patron?: string
  screenTitle: string
  screenSub?: string
  screenCard?: string
  alertCard?: string
  inputLabel?: string
  inputPlaceholder?: string
  inputChips?: string[]
  accept?: string[]
  inputHint?: string
  options?: DrillOption[]
  hint: string
  success: string
}
