import { useEffect, useRef, useState } from 'react'
import { quests } from '../data/content'
import { CHALLENGE_SCENARIOS, buildChallengeSteps } from '../drills/challenge'
import { fmtTime } from '../drills/builders'
import type { ChallengeScenario } from '../drills/types'
import type { Quest } from '../lib/types'
import { characterById, speak, unlockNarration } from '../lib/speak'
import { critterSVG } from './critter'
import { useRepTimer } from './DrillChrome'

const WIZARDS = ['Catalogue', 'Checkout', 'Check-in', 'Holds', 'Patrons']

export const Stars = ({ n }: { n: number }) => (
  <>
    {[1, 2, 3].map((i) => (
      <span key={i} className={i <= n ? 'on' : undefined}>
        ★
      </span>
    ))}
  </>
)

function Scene({
  guideId,
  narration,
  patron,
  feedback,
  onListen,
  onHint,
  children,
}: {
  guideId: string
  narration: string
  patron?: string
  feedback: string | null
  onListen: () => void
  onHint?: () => void
  children?: React.ReactNode
}) {
  const guide = characterById(guideId)
  return (
    <div className="scene">
      <figure className="guide-wrap" style={{ margin: 0 }}>
        <span dangerouslySetInnerHTML={{ __html: critterSVG(guide.id) }} />
        <figcaption>
          {guide.name} · {guide.species}
        </figcaption>
      </figure>
      <div>
        <div className="bubble">
          <span className="who">{guide.name} says…</span>
          <span>{narration}</span>
          <br />
          <button className="listen-btn" type="button" onClick={onListen}>
            🔊 Listen
          </button>
          {onHint ? (
            <>
              {' '}
              <button className="listen-btn" type="button" onClick={onHint}>
                💡 Ask {guide.name.split(' ').pop()}
              </button>
            </>
          ) : null}
        </div>
        {patron ? (
          <div className="patron-line">
            <b>At the desk:</b>
            {patron}
          </div>
        ) : null}
        <div aria-live="polite">{feedback ? <div className="hint-box">{feedback}</div> : null}</div>
        {children}
      </div>
    </div>
  )
}

function SystemWindow({
  crumb,
  activeWizard,
  targetWizard,
  onWizard,
  title,
  sub,
  shake,
  children,
}: {
  crumb: string
  activeWizard: string | null
  targetWizard?: string | null
  onWizard?: (w: string) => void
  title: string
  sub?: string
  shake?: boolean
  children: React.ReactNode
}) {
  return (
    <div className={shake ? 'system shake' : 'system'}>
      <div className="system-bar">
        <span className="dots3" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>🐾 FriendlyDesk — practice system</span>
        <span className="crumb">{crumb}</span>
      </div>
      <div className="wizards">
        {WIZARDS.map((w) =>
          onWizard ? (
            <button
              key={w}
              type="button"
              className={w === activeWizard ? 'wizard-chip active' : 'wizard-chip'}
              data-ring-target={targetWizard === w ? '1' : undefined}
              onClick={() => onWizard(w)}
            >
              {w}
            </button>
          ) : (
            <span key={w} className={w === activeWizard ? 'wizard-chip active' : 'wizard-chip'}>
              {w}
            </span>
          ),
        )}
      </div>
      <div className="system-body">
        <h3>{title}</h3>
        {sub ? <p className="sub">{sub}</p> : null}
        {children}
      </div>
    </div>
  )
}

/* ================= story quests ================= */

export function QuestPlayer({
  quest,
  voicesOn,
  onFinish,
  onBack,
  onStartQuest,
}: {
  quest: Quest
  voicesOn: boolean
  onFinish: (questId: string, stars: number) => void
  onBack: () => void
  onStartQuest: (questId: string) => void
}) {
  const [stepIndex, setStepIndex] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [tried, setTried] = useState<Set<number>>(new Set())
  const [input, setInput] = useState('')
  const [shake, setShake] = useState(false)
  const advancing = useRef(false)
  const step = quest.steps[stepIndex]
  const guide = characterById(quest.guide)
  const earned = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1
  const next = quests[quests.indexOf(quest) + 1] ?? null

  useEffect(() => {
    if (voicesOn && !done) speak(step.narration + (step.patron ? ' ' + step.patron : ''), step.guide)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex])

  const showHint = (text: string) => {
    setFeedback('💡 ' + text)
    if (voicesOn) speak(text, step.guide)
  }

  const advance = () => {
    if (stepIndex >= quest.steps.length - 1) {
      setDone(true)
      onFinish(quest.id, earned)
      if (voicesOn) speak('Quest complete!', quest.guide)
    } else {
      setFeedback('✅ ' + step.success)
      setStepIndex(stepIndex + 1)
      setTried(new Set())
      setInput('')
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div>
      <div className="quest-top">
        <button className="btn secondary small" type="button" onClick={onBack}>
          ← Quest map
        </button>
        <h2>{quest.title}</h2>
      </div>
      <div className="dots" aria-label="Quest progress">
        {quest.steps.map((_, i) => (
          <span key={i} className={'dot' + (done || i < stepIndex ? ' done' : i === stepIndex ? ' now' : '')} />
        ))}
      </div>
      {done ? (
        <div className="scene">
          <div className="finish" style={{ gridColumn: '1/-1' }}>
            <span dangerouslySetInnerHTML={{ __html: critterSVG(guide.id) }} />
            <h3>Quest complete!</h3>
            <div className="big-stars" aria-label={`${earned} of 3 stars`}>
              <Stars n={earned} />
            </div>
            <p style={{ fontWeight: 800, color: 'var(--muted)', lineHeight: 1.6, maxWidth: '34rem', margin: '0 auto' }}>
              {quest.steps[quest.steps.length - 1].success}
              <br />
              {earned === 3
                ? 'A flawless run — every step first try! The star jar is glowing.'
                : earned === 2
                  ? 'Lovely work! A couple of gentle detours, and you still found your way.'
                  : "You did it! Every detour taught you something — that's what practice is for."}
              <br />
              <span className="done-tag">🏅 Badge earned: {quest.badge}</span>
            </p>
            <div className="recap">
              <h4>🐾 What you practiced</h4>
              <ul>
                {quest.recap.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div className="finish-actions">
              {next ? (
                <button className="btn" type="button" onClick={() => onStartQuest(next.id)}>
                  Next quest: {next.title} →
                </button>
              ) : (
                <button className="btn" type="button" onClick={onBack}>
                  🗺️ Back to the map
                </button>
              )}
              <button className="btn secondary" type="button" onClick={() => onStartQuest(quest.id)}>
                ↻ Replay
              </button>
              <button className="btn secondary" type="button" onClick={onBack}>
                🗺️ Quest map
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <Scene
            guideId={step.guide}
            narration={step.narration}
            patron={step.patron}
            feedback={feedback}
            onListen={() => { unlockNarration(); speak(step.narration + (step.patron ? ' ' + step.patron : ''), step.guide) }}
          />
          <SystemWindow
            crumb={`Step ${stepIndex + 1} of ${quest.steps.length}`}
            activeWizard={step.wizard}
            title={step.screenTitle}
            sub={step.screenSub}
            shake={shake}
          >
            {step.alertCard ? <div className="alert-card" dangerouslySetInnerHTML={{ __html: step.alertCard }} /> : null}
            {step.screenCard ? <div className="screen-card" dangerouslySetInnerHTML={{ __html: step.screenCard }} /> : null}
            {step.kind === 'choice' && step.options ? (
              <div className="options">
                {step.options.map((o, i) => (
                  <button
                    key={i}
                    type="button"
                    className={'option' + (tried.has(i) ? ' tried' : '')}
                    onClick={(e) => {
                      if (o.correct) {
                        if (advancing.current) return
                        advancing.current = true
                        e.currentTarget.classList.add('right')
                        setTimeout(() => {
                          advancing.current = false
                          advance()
                        }, 550)
                      } else {
                        if (!tried.has(i)) {
                          setMistakes(mistakes + 1)
                          setTried(new Set(tried).add(i))
                        }
                        setShake(true)
                        setTimeout(() => setShake(false), 500)
                        showHint(o.hint ?? "Not quite — have another look. You've got this!")
                      }
                    }}
                  >
                    <span className="ico" aria-hidden="true">
                      {o.icon}
                    </span>
                    <span>
                      <b>{o.label}</b>
                      {o.sub ? <small>{o.sub}</small> : null}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <>
                <div className="field-row">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') submit()
                    }}
                    placeholder={step.inputPlaceholder ?? 'Type here…'}
                    aria-label={step.screenTitle}
                    autoComplete="off"
                  />
                  <button className="btn" type="button" onClick={submit}>
                    {step.inputLabel ?? 'Search'}
                  </button>
                </div>
                {step.inputChips ? (
                  <div className="chip-row">
                    {step.inputChips.map((chip) => (
                      <button key={chip} className="chip" type="button" onClick={() => setInput(chip)}>
                        ✏️ Use: “{chip}”
                      </button>
                    ))}
                  </div>
                ) : null}
              </>
            )}
          </SystemWindow>
        </>
      )}
    </div>
  )

  function submit() {
    const value = input.trim().toLowerCase()
    const ok = (step.accept ?? []).some((a) => value.includes(a))
    if (ok) advance()
    else {
      setMistakes(mistakes + 1)
      setShake(true)
      setTimeout(() => setShake(false), 500)
      showHint(step.inputHint ?? 'Hmm, try that again — check the spelling.')
    }
  }
}

/* ================= boss challenge ================= */

export interface ChallengeResult {
  scenarioId: string
  stars: number
  ms: number
  slips: number
  hints: number
}

export function ChallengePlayer({
  voicesOn,
  lastScenarioId,
  plays,
  bestTimeMs,
  onFinish,
  onBack,
  onAgain,
}: {
  voicesOn: boolean
  lastScenarioId: string | null
  plays: number
  bestTimeMs: number | null
  onFinish: (r: ChallengeResult) => void
  onBack: () => void
  onAgain: () => void
}) {
  const [scenario] = useState<ChallengeScenario>(() => {
    const pool = CHALLENGE_SCENARIOS.filter((s) => s.id !== lastScenarioId)
    const list = pool.length ? pool : CHALLENGE_SCENARIOS
    return list[Math.floor(Math.random() * list.length)]
  })
  const [steps] = useState(() => buildChallengeSteps(scenario))
  const [stepIndex, setStepIndex] = useState(0)
  const [slips, setSlips] = useState(0)
  const [hints, setHints] = useState(0)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [searchMethod, setSearchMethod] = useState<string | null>(null)
  const [tried, setTried] = useState<Set<string>>(new Set())
  const [input, setInput] = useState('')
  const [shake, setShake] = useState(false)
  const [done, setDone] = useState(false)
  const [finalMs, setFinalMs] = useState(0)
  const [startTime] = useState(() => Date.now())
  const advancing = useRef(false)
  const step = steps[stepIndex]
  const timerMs = useRepTimer(!done, startTime)
  const earned = slips === 0 ? 3 : slips <= 2 ? 2 : 1

  useEffect(() => {
    if (voicesOn && !done) speak(step.narration + (step.patron ? ' ' + step.patron : ''), step.guide)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex])

  const slip = (hint: string) => {
    setSlips(slips + 1)
    setFeedback('💡 ' + hint)
    setShake(true)
    setTimeout(() => setShake(false), 500)
    if (voicesOn) speak(hint, step.guide)
  }
  const note = (hint: string) => setFeedback('💡 ' + hint)

  const advance = () => {
    if (stepIndex >= steps.length - 1) {
      const ms = Date.now() - startTime
      setFinalMs(ms)
      setDone(true)
      onFinish({ scenarioId: scenario.id, stars: earned, ms, slips, hints })
      if (voicesOn) speak('Boss challenge complete!', 'fidget')
    } else {
      setFeedback('✅ ' + step.success)
      setStepIndex(stepIndex + 1)
      setTried(new Set())
      setInput('')
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const onWizard = (w: string) => {
    if (step.kind === 'wizard') {
      if (w === step.wizard) return advance()
      const hint = `That's the ${w} wizard — this step lives in ${step.wizard}. The glowing ring is pointing at it.`
      if (tried.has('wiz-' + w)) note(hint)
      else {
        setTried(new Set(tried).add('wiz-' + w))
        slip(hint)
      }
    } else if (w !== step.wizard) {
      const hint = `Stay in the ${step.wizard} wizard until this step is done — wandering off mid-rescue is how queues form.`
      if (tried.has('wiz-' + w)) note(hint)
      else {
        setTried(new Set(tried).add('wiz-' + w))
        slip(hint)
      }
    } else {
      note(`You're already in the ${step.wizard} wizard — the ring shows the next move.`)
    }
  }

  const submit = () => {
    const value = input.trim().toLowerCase()
    const ok = (step.accept ?? []).some((a) => value.includes(a))
    if (ok) advance()
    else slip(step.inputHint ?? 'Hmm, try that again — check the spelling.')
  }

  const sub =
    step.id === 'pick-title' && searchMethod
      ? `Found by ${searchMethod}. The title was a whisker different from how ${scenario.guest.split(' ')[0]} remembered it.`
      : step.screenSub

  return (
    <div>
      <div className="drill-top">
        <button className="btn secondary small" type="button" onClick={onBack}>
          ← Back home
        </button>
        <h2>👑 Boss challenge</h2>
        <span className="phase-pill">
          {done ? 'Boss challenge complete 👑' : `Step ${stepIndex + 1} of ${steps.length} · ${step.phase}`}
        </span>
        <span className="timer-pill" aria-label="Challenge time">
          {fmtTime(done ? finalMs : timerMs)}
        </span>
        <span className="streak-pill">🐾 slips {slips}</span>
      </div>
      <div className="rep-dots" aria-label="Challenge progress" style={{ marginBottom: 16 }}>
        {steps.map((_, i) => (
          <span key={i} className={'rep-dot' + (done || i < stepIndex ? ' done' : i === stepIndex ? ' now' : '')}>
            {i + 1}
          </span>
        ))}
      </div>
      {done ? (
        <div className="scene">
          <div className="finish" style={{ gridColumn: '1/-1' }}>
            <div className="finish-guides">
              <span dangerouslySetInnerHTML={{ __html: critterSVG('fern') }} />
              <span dangerouslySetInnerHTML={{ __html: critterSVG('fidget') }} />
            </div>
            <h3>Boss challenge complete! 👑</h3>
            <div className="big-stars" aria-label={`${earned} of 3 stars`}>
              <Stars n={earned} />
            </div>
            <p style={{ fontWeight: 800, color: 'var(--muted)', lineHeight: 1.6, maxWidth: '36rem', margin: '0 auto' }}>
              {steps[steps.length - 1].success}
              <br />
              {earned === 3
                ? 'A flawless rescue — verified, blocked, found and reserved without a single slip!'
                : earned === 2
                  ? 'Lovely work! A couple of gentle detours, and the guest still left perfectly looked after.'
                  : "You did it! Every detour taught you something — that's what the boss level is for."}
              <br />
              <span className="done-tag">🏅 Badge earned: Lost-Card Legend</span>
            </p>
            <div className="rep-summary">
              <div className="metric">
                <b>{fmtTime(finalMs)}</b>
                <span>rescue time</span>
              </div>
              <div className="metric">
                <b>{slips}</b>
                <span>{slips === 1 ? 'slip' : 'slips'}</span>
              </div>
              <div className="metric">
                <b>{hints}</b>
                <span>{hints === 1 ? 'hint asked' : 'hints asked'}</span>
              </div>
            </div>
            <p className="drill-note">
              {scenario.guest} · “{scenario.actualTitle}” · {scenario.queueWord} in line · pickup at {scenario.pickup} ·
              runs finished: {plays} · fastest rescue: {bestTimeMs == null ? '—' : fmtTime(bestTimeMs)}
            </p>
            <div className="recap">
              <h4>🐾 What you practiced</h4>
              <ul>
                <li>Find the patron record by name — and beware the near-match.</li>
                <li>Verify a detail like date of birth or street before opening the record.</li>
                <li>Report the card lost so the old barcode is blocked, and sort a replacement.</li>
                <li>When the exact title search finds nothing, adjust: keywords or author.</li>
                <li>Place a title-level hold, confirm the pickup branch, and read back the queue position.</li>
              </ul>
            </div>
            <div className="finish-actions">
              <button className="btn" type="button" onClick={onAgain}>
                ↻ Play again — new guest, new book
              </button>
              <button className="btn secondary" type="button" onClick={onBack}>
                🏠 Back home
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <Scene
            guideId={step.guide}
            narration={step.narration}
            patron={step.patron}
            feedback={feedback}
            onListen={() => { unlockNarration(); speak(step.narration + (step.patron ? ' ' + step.patron : ''), step.guide) }}
            onHint={() => {
              setHints(hints + 1)
              note(step.hint)
              if (voicesOn) speak(step.hint, step.guide)
            }}
          >
            <div className="desk-tray">
              <h4>🧺 At the desk</h4>
              <div className="tray-grid">
                <div className="tray-item">
                  <span className="what">
                    🧑 {scenario.guest}
                    <small>library card lost — no card to scan</small>
                  </span>
                </div>
                <div className="tray-item">
                  <span className="what">
                    📖 “{scenario.spokenTitle}”<small>the book they're asking for</small>
                  </span>
                </div>
              </div>
            </div>
          </Scene>
          <SystemWindow
            crumb={`Boss challenge · step ${stepIndex + 1} of ${steps.length}`}
            activeWizard={step.activeWizard !== undefined ? step.activeWizard : step.wizard}
            targetWizard={step.kind === 'wizard' ? step.wizard : null}
            onWizard={onWizard}
            title={step.screenTitle}
            sub={sub}
            shake={shake}
          >
            {step.alertCard ? <div className="alert-card" dangerouslySetInnerHTML={{ __html: step.alertCard }} /> : null}
            {step.screenCard ? <div className="screen-card" dangerouslySetInnerHTML={{ __html: step.screenCard }} /> : null}
            {step.kind === 'choice' && step.options ? (
              <div className="options">
                {step.options.map((o, i) => (
                  <button
                    key={i}
                    type="button"
                    className={'option' + (tried.has('opt-' + i) ? ' tried' : '')}
                    data-ring-target={o.correct ? '1' : undefined}
                    onClick={(e) => {
                      if (o.correct) {
                        if (advancing.current) return
                        advancing.current = true
                        const method = (o as { method?: string }).method
                        if (method) setSearchMethod(method)
                        e.currentTarget.classList.add('right')
                        setTimeout(() => {
                          advancing.current = false
                          advance()
                        }, 500)
                      } else if (!tried.has('opt-' + i)) {
                        setTried(new Set(tried).add('opt-' + i))
                        slip(o.hint ?? "Not quite — have another look. You've got this!")
                      } else {
                        note(o.hint ?? "Not quite — have another look.")
                      }
                    }}
                  >
                    <span className="ico" aria-hidden="true">
                      {o.icon}
                    </span>
                    <span>
                      <b>{o.label}</b>
                      {o.sub ? <small>{o.sub}</small> : null}
                    </span>
                  </button>
                ))}
              </div>
            ) : step.kind === 'input' ? (
              <>
                <div className="field-row">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') submit()
                    }}
                    placeholder={step.inputPlaceholder ?? 'Type here…'}
                    aria-label={step.screenTitle}
                    autoComplete="off"
                    data-ring-target="1"
                  />
                  <button className="btn" type="button" onClick={submit}>
                    {step.inputLabel ?? 'Search'}
                  </button>
                </div>
                {step.inputChips ? (
                  <div className="chip-row">
                    {step.inputChips.map((chip) => (
                      <button key={chip} className="chip" type="button" onClick={() => setInput(chip)}>
                        ✏️ Use: “{chip}”
                      </button>
                    ))}
                  </div>
                ) : null}
              </>
            ) : (
              <p className="sub" style={{ margin: 0 }}>
                👆 Tap the <b>{step.wizard}</b> wizard at the top of the practice system — the glowing ring is pointing
                at it.
              </p>
            )}
          </SystemWindow>
        </>
      )}
    </div>
  )
}
