// Dewey and Library Friends — landing page + routing, ported from the
// prototype home view. Screens: home (hero, drill gym, boss challenge,
// quest map, friends), story quest, drill (checkout or generic), and the
// lost-card boss challenge. All progress lives in one AppState persisted
// to localStorage on every update.
import { useCallback, useEffect, useMemo, useState } from 'react'
import CheckoutDrill from './components/CheckoutDrill'
import GenericDrill from './components/GenericDrill'
import { ChallengePlayer, QuestPlayer, Stars, type ChallengeResult } from './components/Story'
import { MetricsTiles } from './components/DrillChrome'
import { critterSVG } from './components/critter'
import { characters, quests } from './data/content'
import { GENERIC_DRILLS, fmtTime } from './drills/builders'
import { DRILL_BATCHES, DRILL_CARDS } from './drills/cards'
import type { RepResult } from './drills/types'
import {
  drillStatsFor,
  loadState,
  recordRep,
  recordSession,
  resetState,
  saveState,
  type AppState,
} from './lib/progress'
import { characterById, speak, stopSpeaking, unlockNarration } from './lib/speak'

type Screen =
  | { kind: 'home' }
  | { kind: 'quest'; questId: string; runId: number }
  | { kind: 'drill'; drillId: string; runId: number }
  | { kind: 'challenge'; runId: number }

const WELCOME =
  '“Hello, hello! I\'m Dewey. Here\'s how the gym works: pick a desk routine — checkout, holds, check-in, renewals, paying bills, any of the user-records, items, special-functions or cash-management routines — and repeat it ten times in a row inside a replica of the staff screen. The patrons and books change every rep, but the steps never do. At first a glowing ring shows you exactly where to go next — then it fades away, until it\'s just you and the desk. That\'s muscle memory!”'

/* Gym batch subheads (prototype copy), aligned with DRILL_BATCHES;
   the first, desk-critical batch has no subhead. */
const BATCH_SUBHEADS: ({ heading: string; copy: string } | null)[] = [
  null,
  {
    heading: '🗂️ User records batch',
    copy: 'The guide\'s “Working with User Records” chapter, drill by drill. These windows have their own geography — Basic, Demographics, Addresses and Privilege tabs across the top — and their own traps: duplicate barcodes, near-match patrons, unsaved changes, and records that can\'t be removed until the reason is addressed.',
  },
  {
    heading: '📚 Items batch',
    copy: 'The guide\'s “Working with Items” chapter, drill by drill. These windows live in the Items group of the wizard list — brief records for items not yet catalogued, fresh barcodes, and the three different doors for an item that isn\'t where it should be: missing, lost, and claims returned. Telling those three apart is half the job.',
  },
  {
    heading: '✨ Special functions & in-transit batch',
    copy: 'The guide\'s “Special Circulation Functions” chapter: items used inside the library, impermanent materials that never come back, and books travelling between branches. New wizard-list groups — Special and In-Transit — join the replica windows.',
  },
  {
    heading: '💵 Cash management batch',
    copy: 'The guide\'s “Cash Management” chapter: selling catalogued and ad hoc items, adding a patron\'s bills to a sale, voids versus refunds versus opening the drawer, and the till summaries that prove it all balanced.',
  },
  {
    heading: '📎 Appendices batch — the guide, complete',
    copy: 'Appendix A\'s circulation sets and Appendix B\'s refunding paid bills finish the guide\'s scenario list. With these two, every routine in the training guide has a drill in the gym — twenty-seven routines in all.',
  },
]

const CHECKOUT_PHASES: [string, string][] = [
  ['Reps 1–3 · Guided', 'The glowing focus ring is always on your next step, and Hazel narrates every move.'],
  ['Reps 4–6 · Fading', 'No ring unless you pause or slip — then it pops back to point the way.'],
  ['Reps 7–8 · On your own', 'The ring only appears after a long pause or a mistake. Hazel mostly watches.'],
  ['Reps 9–10 · Timed', 'No ring at all. Just you, the desk, and the clock.'],
]

const BOSS_PHASES: [string, string, string?][] = [
  ['1 · Find them', 'Search patron records by name, then verify a detail like date of birth or street before opening the record.', 'Fern guards the privacy side.'],
  ['2 · Block the card', 'Report the card lost so the old barcode stops working, and sort a replacement.'],
  ['3 · Find the book', 'The title they remember is slightly wrong — adjust with keywords or the author when the first search finds nothing.', 'Professor Barnaby\'s favourite trick.'],
  ['4 · Place the hold', 'Title-level hold, correct pickup branch, confirm, and explain the queue.', 'Fidget saves their place.'],
]

const HERO_FRIENDS = ['barnaby', 'hazel', 'willow', 'fidget', 'fern', 'miso']

function Critter({ id, className }: { id: string; className?: string }) {
  return (
    <span
      className={className}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: critterSVG(id) }}
    />
  )
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState(window.localStorage))
  const [screen, setScreen] = useState<Screen>({ kind: 'home' })
  const [bioId, setBioId] = useState<string | null>(null)
  const [resetOpen, setResetOpen] = useState(false)
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  )

  /* persist every update */
  useEffect(() => {
    saveState(window.localStorage, state)
  }, [state])

  /* theme: null follows the system (CSS media query recolors); a manual
     choice is stamped on <html data-theme> and overrides it */
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  useEffect(() => {
    if (state.theme) document.documentElement.dataset.theme = state.theme
    else delete document.documentElement.dataset.theme
  }, [state.theme])
  const effectiveTheme = state.theme ?? (systemDark ? 'dark' : 'light')
  const dark = effectiveTheme === 'dark'

  const closeModals = useCallback(() => {
    setBioId(null)
    setResetOpen(false)
    stopSpeaking()
  }, [])
  useEffect(() => {
    if (!bioId && !resetOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModals()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [bioId, resetOpen, closeModals])

  /* ---------- navigation ---------- */
  const goHome = useCallback(() => {
    stopSpeaking()
    setScreen({ kind: 'home' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])
  const navTo = useCallback(
    (anchor: string) => {
      if (screen.kind === 'home') {
        document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' })
      } else {
        stopSpeaking()
        setScreen({ kind: 'home' })
        setTimeout(
          () => document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' }),
          60,
        )
      }
    },
    [screen.kind],
  )
  const startQuest = useCallback((questId: string) => {
    closeModals()
    setScreen({ kind: 'quest', questId, runId: Date.now() })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [closeModals])
  const startDrill = useCallback((drillId: string) => {
    closeModals()
    setScreen({ kind: 'drill', drillId, runId: Date.now() })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [closeModals])
  const startChallenge = useCallback(() => {
    closeModals()
    setScreen({ kind: 'challenge', runId: Date.now() })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [closeModals])

  /* ---------- progress folds ---------- */
  const foldDrill = useCallback(
    (drillId: string, fold: (stats: ReturnType<typeof drillStatsFor>) => ReturnType<typeof drillStatsFor>) =>
      setState((s) =>
        drillId === 'checkout'
          ? { ...s, drill: fold(s.drill) }
          : { ...s, drills: { ...s.drills, [drillId]: fold(drillStatsFor(s, drillId)) } },
      ),
    [],
  )
  const onRep = useCallback(
    (drillId: string) => (result: RepResult, streak: number) =>
      foldDrill(drillId, (stats) =>
        recordRep(stats, { ms: result.ms, errors: result.errors, streak }),
      ),
    [foldDrill],
  )
  const onSession = useCallback(
    (drillId: string) => (results: RepResult[]) =>
      foldDrill(drillId, (stats) => recordSession(stats, results)),
    [foldDrill],
  )
  const onQuestFinish = useCallback((questId: string, stars: number) => {
    setState((s) => ({
      ...s,
      stars: { ...s.stars, [questId]: Math.max(s.stars[questId] ?? 0, stars) },
      done: { ...s.done, [questId]: true },
    }))
  }, [])
  const onChallengeFinish = useCallback((r: ChallengeResult) => {
    setState((s) => ({
      ...s,
      challenge: {
        plays: s.challenge.plays + 1,
        bestStars: Math.max(s.challenge.bestStars, r.stars),
        bestTimeMs:
          s.challenge.bestTimeMs == null ? r.ms : Math.min(s.challenge.bestTimeMs, r.ms),
        lastTimeMs: r.ms,
        lastSlips: r.slips,
        badge: true,
        lastScenarioId: r.scenarioId,
      },
    }))
  }, [])

  /* ---------- derived home stats ---------- */
  const totalStars =
    quests.reduce((n, q) => n + (state.stars[q.id] ?? 0), 0) + state.challenge.bestStars
  const maxStars = quests.length * 3 + 3
  const doneCount = quests.filter((q) => state.done[q.id]).length
  const bossDone = state.challenge.plays > 0
  const progressLabel =
    doneCount === quests.length && bossDone
      ? '🏆 Library Friend status: achieved!'
      : 'Your adventure so far'
  const progressNote =
    doneCount === 0 && !bossDone
      ? 'No quests yet — Dewey believes in you!'
      : doneCount < quests.length
        ? `${doneCount} of ${quests.length} quests finished${bossDone ? ' · boss challenge beaten 👑' : ''} · ${totalStars} stars in the jar. Keep going!`
        : !bossDone
          ? `Every quest finished with ${totalStars} stars — one boss challenge still waits below! 👑`
          : `Every quest and the boss challenge finished with ${totalStars} stars — you're officially a Library Friend! 🎉`

  const cardById = useMemo(() => new Map(DRILL_CARDS.map((c) => [c.id, c])), [])
  const bio = bioId ? characterById(bioId) : null
  const bioQuest = bio?.questId ? quests.find((q) => q.id === bio.questId) : undefined
  const challenge = state.challenge

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <a
            className="brand"
            href="#"
            aria-label="Dewey and Library Friends — back to the map"
            onClick={(e) => {
              e.preventDefault()
              goHome()
            }}
          >
            <Critter id="dewey" className="mini" />
            <span>
              <b>Dewey and Library Friends</b>
              <span className="tagline">a cosy library training adventure</span>
            </span>
          </a>
          <button className="nav-btn" type="button" onClick={() => navTo('drill-gym')}>
            Drill gym
          </button>
          <button className="nav-btn" type="button" onClick={() => navTo('boss-challenge')}>
            Boss challenge
          </button>
          <button className="nav-btn" type="button" onClick={() => navTo('quest-map')}>
            Quest map
          </button>
          <button className="nav-btn" type="button" onClick={() => navTo('friends')}>
            Meet the friends
          </button>
          <span className="pill" title="Stars you've earned">
            <span className="star" aria-hidden="true">★</span>
            <span>{totalStars} / {maxStars}</span>
          </span>
          <button
            className="icon-btn"
            type="button"
            aria-pressed={state.voices}
            title="Read the story aloud in British voices"
            onClick={() => {
              const on = !state.voices
              setState((s) => ({ ...s, voices: on }))
              if (on) {
                unlockNarration()
                speak(WELCOME, 'dewey')
              }
              else stopSpeaking()
            }}
          >
            <span aria-hidden="true">{state.voices ? '🔊' : '🔇'}</span>
            <span>{state.voices ? 'Voices on' : 'Voices off'}</span>
          </button>
          <button
            className="icon-btn"
            type="button"
            aria-pressed={dark}
            title={
              state.theme
                ? `Theme: ${state.theme} (your choice — tap to switch)`
                : `Theme follows your system (tap to choose ${dark ? 'light' : 'dark'})`
            }
            onClick={() =>
              setState((s) => ({ ...s, theme: effectiveTheme === 'dark' ? 'light' : 'dark' }))
            }
          >
            <span aria-hidden="true">{dark ? '☀️' : '🌙'}</span>
            <span>{dark ? 'Light' : 'Dark'}</span>
          </button>
          <button
            className="icon-btn"
            type="button"
            title="Clear saved stars and start again"
            onClick={() => setResetOpen(true)}
          >
            ↺ Start fresh
          </button>
        </div>
      </header>

      <main className="wrap">
        {screen.kind === 'quest' &&
          (() => {
            const quest = quests.find((q) => q.id === screen.questId)
            return quest ? (
              <QuestPlayer
                key={screen.runId}
                quest={quest}
                voicesOn={state.voices}
                onFinish={onQuestFinish}
                onBack={goHome}
                onStartQuest={startQuest}
              />
            ) : null
          })()}

        {screen.kind === 'drill' &&
          (screen.drillId === 'checkout' ? (
            <CheckoutDrill
              key={screen.runId}
              voicesOn={state.voices}
              lifetimeReps={drillStatsFor(state, 'checkout').totalReps}
              onRep={onRep('checkout')}
              onSession={onSession('checkout')}
              onBack={goHome}
              onAgain={() => startDrill('checkout')}
            />
          ) : (
            <GenericDrill
              key={screen.runId}
              drillId={screen.drillId}
              voicesOn={state.voices}
              lifetimeReps={drillStatsFor(state, screen.drillId).totalReps}
              onRep={onRep(screen.drillId)}
              onSession={onSession(screen.drillId)}
              onBack={goHome}
              onAgain={() => startDrill(screen.drillId)}
            />
          ))}

        {screen.kind === 'challenge' && (
          <ChallengePlayer
            key={screen.runId}
            voicesOn={state.voices}
            lastScenarioId={challenge.lastScenarioId}
            plays={challenge.plays + 1}
            bestTimeMs={challenge.bestTimeMs}
            onFinish={onChallengeFinish}
            onBack={goHome}
            onAgain={startChallenge}
          />
        )}

        {screen.kind === 'home' && (
          <>
            <div className="hero">
              <div>
                <h1>Welcome to the <span className="hl">Bluebell Library!</span></h1>
                <p className="lede">
                  New to the library system? Perfect — you're in the right place. This is a gym
                  for your fingers: repeat the same desk routines over and over with Dewey and
                  friends until your paws know the way by heart. No tests, no failing, just reps.
                </p>
                <div className="hero-bubble bubble">
                  <span className="who">Dewey the snowshoe cat says…</span>
                  <span>{WELCOME}</span>
                  <br />
                  <button
                    className="listen-btn"
                    type="button"
                    onClick={() => { unlockNarration(); speak(WELCOME, 'dewey') }}
                  >
                    🔊 Listen to Dewey
                  </button>
                </div>
                <div className="hero-cta">
                  <button className="btn" type="button" onClick={() => startDrill('checkout')}>
                    🏋️ Start the checkout drill
                  </button>
                  <button className="btn secondary" type="button" onClick={startChallenge}>
                    👑 Boss challenge: lost card + hold
                  </button>
                  <a className="btn secondary" href="#quest-map">🗺️ Story quests</a>
                  <a className="btn secondary" href="#friends">🐾 Meet the friends</a>
                </div>
              </div>
              <div className="stage" aria-hidden="true">
                <div
                  className="dewey-big"
                  dangerouslySetInnerHTML={{ __html: critterSVG('dewey') }}
                />
                <div className="friends-row">
                  {HERO_FRIENDS.map((id) => (
                    <span
                      key={id}
                      className="critter-wrap"
                      title={characterById(id).name}
                      dangerouslySetInnerHTML={{ __html: critterSVG(id) }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="progress-strip" aria-live="polite">
              <span className="big">{progressLabel}</span>
              <div
                className="progress-track"
                role="progressbar"
                aria-label="Quests completed"
                aria-valuemin={0}
                aria-valuemax={quests.length}
                aria-valuenow={doneCount}
              >
                <div
                  className="progress-fill"
                  style={{ width: `${(doneCount / quests.length) * 100}%` }}
                />
              </div>
              <span className="note">{progressNote}</span>
            </div>

            <section className="block" id="drill-gym">
              <div className="section-head">
                <h2>🏋️ The muscle-memory gym</h2>
                <p>
                  Twenty-seven routines inside replicas of the plain staff-client windows from the
                  training guide — the guide's whole scenario list: the five desk-critical ones
                  first, then user records, items, special functions, cash management, and the
                  appendices. Same steps, fresh patron every time — the ring helps less and less
                  until your hands just know.
                </p>
              </div>

              {DRILL_BATCHES.map((batch, batchIndex) => {
                const subhead = BATCH_SUBHEADS[batchIndex]
                return (
                  <div key={batch.heading}>
                    {subhead && (
                      <div className="gym-subhead">
                        <h3>{subhead.heading}</h3>
                        <p>{subhead.copy}</p>
                      </div>
                    )}
                    {batch.ids.map((id) => {
                      const card = cardById.get(id)
                      if (!card) return null
                      const guide = id === 'checkout' ? 'hazel' : GENERIC_DRILLS[id]?.guide
                      const stats = drillStatsFor(state, id)
                      return (
                        <article className="drill-card" key={id}>
                          <figure className="guide" style={{ margin: 0 }}>
                            {guide && <Critter id={guide} />}
                            <figcaption>{card.caption}</figcaption>
                          </figure>
                          <div>
                            <h3>{card.title}</h3>
                            <p className="lede2">{card.blurb}</p>
                            {id === 'checkout' && (
                              <ul className="phase-list">
                                {CHECKOUT_PHASES.map(([tag, text]) => (
                                  <li key={tag}>
                                    <span className="phase-tag">{tag}</span>
                                    <span>{text}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                            <MetricsTiles
                              totalReps={stats.totalReps}
                              bestStreak={stats.bestStreak}
                              bestRepMs={stats.bestRepMs}
                              lastAvgMs={stats.lastAvgMs}
                            />
                            <div className="drill-actions">
                              <button
                                className="btn"
                                type="button"
                                onClick={() => startDrill(id)}
                              >
                                ▶ Start 10 reps
                              </button>
                              <span className="drill-note">{card.note}</span>
                            </div>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                )
              })}

              <article className="drill-card challenge-card" id="boss-challenge">
                <figure className="guide" style={{ margin: 0 }}>
                  <span
                    className="challenge-guides"
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{
                      __html: critterSVG('fern') + critterSVG('fidget'),
                    }}
                  />
                  <figcaption>with Fern the fox &amp; Fidget the ferret</figcaption>
                </figure>
                <div>
                  <span className="boss-tag">👑 Boss level · combines three skills</span>
                  <h3>The Lost Card &amp; the Long-Awaited Book</h3>
                  <p className="lede2">
                    A guest arrives at the desk with no library card — it's lost — and a book they
                    desperately want reserved. Find their record by name without picking the
                    near-match, verify who they are, block the lost card so its old barcode can't
                    be used, track down the book when the first catalogue search comes up empty,
                    then place a title-level hold for the right pickup branch and read back their
                    place in the queue.
                  </p>
                  <ul className="phase-list">
                    {BOSS_PHASES.map(([tag, text, small]) => (
                      <li key={tag}>
                        <span className="phase-tag">{tag}</span>
                        <span>
                          {text}
                          {small && <small>{small}</small>}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="metrics" aria-live="polite">
                    <div className="metric">
                      <b>{challenge.plays}</b>
                      <span>{challenge.plays === 1 ? 'boss run finished' : 'boss runs finished'}</span>
                    </div>
                    <div className="metric">
                      <b>
                        {challenge.bestStars ? (
                          <span className="stars">
                            <Stars n={challenge.bestStars} />
                          </span>
                        ) : (
                          '—'
                        )}
                      </b>
                      <span>best stars</span>
                    </div>
                    <div className="metric">
                      <b>{challenge.bestTimeMs == null ? '—' : fmtTime(challenge.bestTimeMs)}</b>
                      <span>fastest rescue</span>
                    </div>
                    <div className="metric">
                      <b>{challenge.badge ? '🏅' : '—'}</b>
                      <span>{challenge.badge ? 'Lost-Card Legend badge' : 'badge waiting'}</span>
                    </div>
                  </div>
                  <div className="drill-actions">
                    <button className="btn" type="button" onClick={startChallenge}>
                      👑 Start the boss challenge
                    </button>
                    <span className="drill-note">
                      The glowing focus ring guides every step, wrong picks get a gentle hint — and
                      a different guest and book turn up every run.
                    </span>
                  </div>
                </div>
              </article>
            </section>

            <section className="block" id="quest-map">
              <div className="section-head">
                <h2>🗺️ The quest map</h2>
                <p>
                  Prefer a story first? Five little adventures covering the jobs that trip people
                  up most — then come back to the gym and drill them.
                </p>
              </div>
              <div className="map">
                {quests.map((q, i) => {
                  const guide = characterById(q.guide)
                  const earned = state.stars[q.id] ?? 0
                  return (
                    <article className="quest-card" key={q.id}>
                      <span className="quest-num" aria-hidden="true">{i + 1}</span>
                      <figure className="guide" style={{ margin: 0 }}>
                        <Critter id={guide.id} />
                        <figcaption>with {guide.name}</figcaption>
                      </figure>
                      <div>
                        <h3>{q.title}</h3>
                        <span className="skill">{q.skill}</span>
                        <p>{q.blurb}</p>
                        <div className="quest-meta">
                          <span className="stars" aria-label={`${earned} of 3 stars earned`}>
                            <Stars n={earned} />
                          </span>
                          {state.done[q.id] && (
                            <span className="done-tag">✓ {q.badge}</span>
                          )}
                          <button
                            className="btn small"
                            type="button"
                            onClick={() => startQuest(q.id)}
                          >
                            {state.done[q.id] ? '↻ Play again' : '▶ Start quest'}
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>

            <section className="block" id="friends">
              <div className="section-head">
                <h2>🐾 Meet the library friends</h2>
                <p>
                  Every friend looks after a corner of the library. Tap anyone to read their story
                  and hear their voice.
                </p>
              </div>
              <div className="friends-grid">
                {characters.map((c) => (
                  <button
                    key={c.id}
                    className="friend-card"
                    type="button"
                    aria-label={`Read about ${c.name}`}
                    onClick={() => setBioId(c.id)}
                  >
                    <Critter id={c.id} />
                    <h3>{c.name}</h3>
                    <div className="species">{c.species}</div>
                    <span className="role">{c.role}</span>
                    <div className="tap">Tap to say hello →</div>
                  </button>
                ))}
              </div>
            </section>

            <footer>
              <Critter id="miso" />
              <p>
                Dewey and Library Friends is a practice playground with pretend patrons and
                pretend books,
                <br />
                so you can make every mistake safely before the real desk gets busy.
              </p>
            </footer>
          </>
        )}
      </main>

      {bio && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModals()
          }}
        >
          <div className="modal" role="dialog" aria-modal="true" aria-label={bio.name}>
            <button
              className="modal-close"
              type="button"
              aria-label="Close"
              autoFocus
              onClick={closeModals}
            >
              ✕
            </button>
            <Critter id={bio.id} />
            <h3>{bio.name}</h3>
            <div className="species">{bio.species} · {bio.role}</div>
            <div className="bio">
              {bio.bio.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <div className="facts">
              <div className="fact">
                <b>Favourite things</b>
                {bio.favourite}
              </div>
              <div className="fact">
                <b>Motto</b>
                {bio.motto}
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="btn secondary small"
                type="button"
                onClick={() => {
                  unlockNarration()
                  speak(
                    `Hello! I'm ${bio.name}, the ${bio.species.toLowerCase()}. ${bio.motto.replace(/[“”]/g, '')}`,
                    bio.id,
                  )
                }}
              >
                🔊 Hear {bio.name.split(' ').pop()} say hello
              </button>
              {bioQuest && (
                <button
                  className="btn small"
                  type="button"
                  onClick={() => startQuest(bioQuest.id)}
                >
                  ▶ Play: {bioQuest.title}
                </button>
              )}
              {bio.id === 'hazel' && (
                <button
                  className="btn small"
                  type="button"
                  onClick={() => startDrill('checkout')}
                >
                  🏋️ Checkout drill — 10 reps
                </button>
              )}
              {bio.id === 'hazel' && (
                <button
                  className="btn small"
                  type="button"
                  onClick={() => startDrill('renewals')}
                >
                  🔁 Renewals drill — 10 reps
                </button>
              )}
              {bio.id === 'fidget' && (
                <button className="btn small" type="button" onClick={() => startDrill('holds')}>
                  📌 Placing holds drill — 10 reps
                </button>
              )}
              {bio.id === 'willow' && (
                <button className="btn small" type="button" onClick={() => startDrill('checkin')}>
                  📥 Check-in drill — 10 reps
                </button>
              )}
              {bio.id === 'fern' && (
                <button className="btn small" type="button" onClick={() => startDrill('bills')}>
                  🧾 Paying bills drill — 10 reps
                </button>
              )}
              {(bio.id === 'fern' || bio.id === 'fidget' || bio.id === 'barnaby') && (
                <button className="btn small" type="button" onClick={startChallenge}>
                  👑 Boss challenge: lost card + hold
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {resetOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModals()
          }}
        >
          <div className="modal" role="dialog" aria-modal="true" aria-label="Start fresh?">
            <button
              className="modal-close"
              type="button"
              aria-label="Close"
              autoFocus
              onClick={closeModals}
            >
              ✕
            </button>
            <Critter id="dewey" />
            <h3>Start fresh?</h3>
            <div className="bio">
              <p>
                This clears your stars, badges, finished quests, drill metrics and
                boss-challenge results from this browser, so the adventure begins again from the
                very first page. Dewey will keep the kettle on either way.
              </p>
            </div>
            <div className="modal-actions">
              <button
                className="btn"
                type="button"
                onClick={() => {
                  const fresh = resetState(window.localStorage)
                  setState({ ...fresh, voices: state.voices, theme: state.theme })
                  closeModals()
                  goHome()
                }}
              >
                ↺ Yes, start fresh
              </button>
              <button className="btn secondary" type="button" onClick={closeModals}>
                Keep my stars
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
