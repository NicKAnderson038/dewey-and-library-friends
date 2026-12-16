import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animal } from './components/Animal'
import { characterById, characters } from './data/characters'
import { quests } from './data/quests'
import {
  completeQuest,
  loadProgress,
  resetProgress,
  saveProgress,
  totalStars,
  type Progress,
} from './lib/progress'
import {
  loadThemePreference,
  resolveTheme,
  saveThemePreference,
  type ThemePreference,
} from './lib/theme'
import type { Character, Quest } from './lib/types'
import { pickVoice } from './lib/voices'
import styles from './App.module.css'

type Screen =
  | { kind: 'home' }
  | { kind: 'quest'; quest: Quest; stepId: string; mistakes: number }
  | { kind: 'done'; quest: Quest; stars: number }

const MAX_STARS = 3

export default function App() {
  const [screen, setScreen] = useState<Screen>({ kind: 'home' })
  const [progress, setProgress] = useState<Progress>(() =>
    loadProgress(window.localStorage),
  )
  const [themePref, setThemePref] = useState<ThemePreference>(() =>
    loadThemePreference(window.localStorage),
  )
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  )
  const [voiceOn, setVoiceOn] = useState(false)
  const [bioOf, setBioOf] = useState<Character | null>(null)
  const [hint, setHint] = useState<string | null>(null)
  const voiceOnRef = useRef(voiceOn)
  voiceOnRef.current = voiceOn

  // Theme: auto follows the system live; manual choice overrides + persists.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = resolveTheme(themePref, systemDark)
    saveThemePreference(window.localStorage, themePref)
  }, [themePref, systemDark])

  const speak = useCallback((text: string, guide: Character) => {
    if (!voiceOnRef.current || !('speechSynthesis' in window)) return
    const utterance = new SpeechSynthesisUtterance(text)
    const voice = pickVoice(window.speechSynthesis.getVoices(), guide.voiceGender)
    if (voice) {
      utterance.voice = voice
      utterance.lang = voice.lang
    } else {
      utterance.lang = 'en-GB'
    }
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
  }, [])

  const startQuest = (quest: Quest) => {
    setHint(null)
    setScreen({ kind: 'quest', quest, stepId: quest.steps[0].id, mistakes: 0 })
    speak(quest.steps[0].scene, characterById(quest.guideId))
  }

  const choose = (quest: Quest, stepId: string, mistakes: number, choiceIndex: number) => {
    const step = quest.steps.find((s) => s.id === stepId)
    if (!step) return
    const choice = step.choices[choiceIndex]
    if (!choice.correct) {
      // Gentle hint, no failing — try again.
      setHint(choice.hint ?? 'Not quite — try another way!')
      setScreen({ kind: 'quest', quest, stepId, mistakes: mistakes + 1 })
      return
    }
    setHint(null)
    if (step.next === null) {
      const stars = Math.max(1, MAX_STARS - Math.floor(mistakes / 2))
      const next = completeQuest(progress, quest.id, stars, quest.badge)
      setProgress(next)
      saveProgress(window.localStorage, next)
      setScreen({ kind: 'done', quest, stars })
      speak(
        `Quest complete! You earned ${stars} stars and the ${quest.badge} badge.`,
        characterById(quest.guideId),
      )
    } else {
      const nextStep = quest.steps.find((s) => s.id === step.next)
      setScreen({ kind: 'quest', quest, stepId: step.next, mistakes })
      if (nextStep) speak(nextStep.scene, characterById(quest.guideId))
    }
  }

  const startFresh = () => {
    if (!window.confirm('Start fresh? Stars and badges will be cleared.')) return
    setProgress(resetProgress(window.localStorage))
    setScreen({ kind: 'home' })
  }

  const themeLabel =
    themePref === 'auto' ? 'Theme: Auto' : themePref === 'dark' ? 'Theme: Dark' : 'Theme: Light'
  const cycleTheme = () =>
    setThemePref((p) => (p === 'auto' ? 'light' : p === 'light' ? 'dark' : 'auto'))

  const dewey = characterById('dewey')
  const earned = useMemo(() => totalStars(progress), [progress])

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.topbar}>
          <span className={styles.brand}>Dewey and Library Friends</span>
          <div className={styles.controls}>
            <button
              className={styles.controlButton}
              onClick={() => {
                const next = !voiceOn
                setVoiceOn(next)
                if (!next && 'speechSynthesis' in window) window.speechSynthesis.cancel()
              }}
              aria-pressed={voiceOn}
            >
              {voiceOn ? '🔊 Voice on' : '🔇 Voice off'}
            </button>
            <button className={styles.controlButton} onClick={cycleTheme}>
              {themeLabel}
            </button>
          </div>
        </header>

        {screen.kind === 'home' && (
          <>
            <section className={styles.hero}>
              <div className={styles.heroArt}>
                <Animal art={dewey.art} title="Dewey the snowshoe cat" />
              </div>
              <h1 className={styles.title}>Welcome to the library!</h1>
              <p className={styles.lede}>
                I’m Dewey, your guide. Pick a quest from the map and learn the
                ropes with my friends — wrong turns just earn you a hint, never
                a fail.
              </p>
              <p className={styles.stars}>
                ⭐ {earned} / {quests.length * MAX_STARS} stars
              </p>
              {progress.badges.length > 0 && (
                <div className={styles.badges} style={{ justifyContent: 'center' }}>
                  {progress.badges.map((b) => (
                    <span key={b} className={styles.badge}>🏅 {b}</span>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className={styles.sectionTitle}>Quest map</h2>
              <div className={styles.grid}>
                {quests.map((quest) => {
                  const guide = characterById(quest.guideId)
                  const stars = progress.stars[quest.id] ?? 0
                  return (
                    <button
                      key={quest.id}
                      className={styles.card}
                      onClick={() => startQuest(quest)}
                    >
                      <span className={styles.cardArt}>
                        <Animal art={guide.art} title={guide.name} />
                      </span>
                      <span className={styles.cardTitle}>{quest.title}</span>
                      <span className={styles.cardMeta}>{quest.summary}</span>
                      <span className={styles.cardMeta}>
                        with {guide.name} · badge: {quest.badge}
                      </span>
                      <span className={styles.cardStars} aria-label={`${stars} of ${MAX_STARS} stars`}>
                        {'★'.repeat(stars)}{'☆'.repeat(MAX_STARS - stars)}
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>

            <section>
              <h2 className={styles.sectionTitle}>Meet the Library Friends</h2>
              <div className={styles.grid}>
                {characters.map((c) => (
                  <button key={c.id} className={styles.card} onClick={() => setBioOf(c)}>
                    <span className={styles.cardArt}>
                      <Animal art={c.art} title={c.name} />
                    </span>
                    <span className={styles.cardTitle}>{c.name}</span>
                    <span className={styles.cardMeta}>
                      {c.species} · {c.role}
                    </span>
                    <span className={styles.cardMeta}>Tap to read my story →</span>
                  </button>
                ))}
              </div>
            </section>

            <footer className={styles.footer}>
              <button className={styles.controlButton} onClick={startFresh}>
                Start fresh (clear progress)
              </button>
            </footer>
          </>
        )}

        {screen.kind === 'quest' &&
          (() => {
            const guide = characterById(screen.quest.guideId)
            const step = screen.quest.steps.find((s) => s.id === screen.stepId)
            if (!step) return null
            return (
              <section className={styles.quest}>
                <h2 className={styles.sectionTitle}>{screen.quest.title}</h2>
                <div className={styles.guideRow}>
                  <div className={styles.guideArt}>
                    <Animal art={guide.art} title={guide.name} />
                  </div>
                  <p className={styles.scene}>{step.scene}</p>
                </div>
                <p className={styles.prompt}>{step.prompt}</p>
                <div className={styles.choices}>
                  {step.choices.map((choice, i) => (
                    <button
                      key={choice.label}
                      className={styles.choice}
                      onClick={() => choose(screen.quest, screen.stepId, screen.mistakes, i)}
                    >
                      {choice.label}
                    </button>
                  ))}
                </div>
                {hint && (
                  <p className={styles.hint} role="status">
                    💡 {guide.name} says: {hint}
                  </p>
                )}
                <p>
                  <button className={styles.controlButton} onClick={() => setScreen({ kind: 'home' })}>
                    ← Back to quest map
                  </button>
                </p>
              </section>
            )
          })()}

        {screen.kind === 'done' &&
          (() => {
            const guide = characterById(screen.quest.guideId)
            return (
              <section className={styles.hero}>
                <div className={styles.heroArt}>
                  <Animal art={guide.art} title={guide.name} />
                </div>
                <h2 className={styles.title}>Quest complete!</h2>
                <p className={styles.cardStars} style={{ fontSize: '2rem' }}>
                  {'★'.repeat(screen.stars)}{'☆'.repeat(MAX_STARS - screen.stars)}
                </p>
                <p className={styles.lede}>
                  {guide.name} awards you the <strong>{screen.quest.badge}</strong> badge.
                  Progress is saved in your browser.
                </p>
                <p>
                  <button className={styles.primaryButton} onClick={() => setScreen({ kind: 'home' })}>
                    Back to the quest map
                  </button>
                </p>
              </section>
            )
          })()}
      </div>

      {bioOf && (
        <div className={styles.overlay} onClick={() => setBioOf(null)}>
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-label={`About ${bioOf.name}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalArt}>
              <Animal art={bioOf.art} title={bioOf.name} />
            </div>
            <h2 className={styles.title}>{bioOf.name}</h2>
            <p className={styles.cardMeta}>
              {bioOf.species} · {bioOf.role}
            </p>
            <p className={styles.bio}>{bioOf.bio}</p>
            <button className={styles.primaryButton} onClick={() => setBioOf(null)}>
              Nice to meet you!
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
