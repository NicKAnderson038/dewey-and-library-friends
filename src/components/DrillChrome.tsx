import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { drillPhase, fmtTime } from '../drills/builders'
import type { RepResult } from '../drills/types'
import { critterSVG } from './critter'

/** Live rep timer (200ms tick, like the prototype). */
export function useRepTimer(running: boolean, startedAt: number): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!running) return
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(t)
  }, [running, startedAt])
  return Math.max(0, now - startedAt)
}

/**
 * Fading focus ring: guided reps ring immediately, fading/solo reps ring
 * after a pause (or a slip, via showRingNow), timed reps never ring.
 * The ring target is whatever carries [data-ring-target] in the stage.
 */
export function useFocusRing(
  stageRef: RefObject<HTMLElement | null>,
  rep: number,
  stepKey: string,
  active: boolean,
) {
  const shownRef = useRef(false)
  const apply = () => {
    const stage = stageRef.current
    if (!stage || drillPhase(rep).id === 'timed') return
    const target = stage.querySelector<HTMLElement>('[data-ring-target]')
    if (target) {
      target.classList.add('focus-ring')
      shownRef.current = true
      target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
  }
  useEffect(() => {
    shownRef.current = false
    if (!active) return
    const { ringDelay } = drillPhase(rep)
    if (ringDelay === 0) {
      const t = setTimeout(apply, 0)
      return () => clearTimeout(t)
    }
    if (!Number.isFinite(ringDelay)) return
    const t = setTimeout(apply, ringDelay)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rep, stepKey, active])
  return { showRingNow: apply, ringShown: () => shownRef.current }
}

export function DrillHeader({
  title,
  rep,
  phaseLabel,
  timerMs,
  timed,
  streak,
  results,
  onBack,
}: {
  title: string
  rep: number
  phaseLabel: string
  timerMs: number
  timed: boolean
  streak: number
  results: RepResult[]
  onBack: () => void
}) {
  return (
    <>
      <div className="drill-top">
        <button className="btn secondary small" type="button" onClick={onBack}>
          ← Back home
        </button>
        <h2>{title}</h2>
        <span className="phase-pill">
          Rep {rep} of 10 · {phaseLabel}
        </span>
        <span className={timed ? 'timer-pill timed' : 'timer-pill'} aria-label="Time for this rep">
          {fmtTime(timerMs)}
        </span>
        <span className="streak-pill">🔥 streak {streak}</span>
      </div>
      <div className="rep-dots" aria-label="Rep progress" style={{ marginBottom: 16 }}>
        {Array.from({ length: 10 }, (_, i) => {
          const cls =
            i < results.length
              ? results[i].clean
                ? 'rep-dot done'
                : 'rep-dot done rough'
              : i === rep - 1
                ? 'rep-dot now'
                : 'rep-dot'
          return (
            <span key={i} className={cls}>
              {i + 1}
            </span>
          )
        })}
      </div>
    </>
  )
}

export function GuideBubble({
  guideId,
  guideLabel,
  instruction,
  feedback,
  onListen,
  onHint,
  hintLabel,
  children,
}: {
  guideId: string
  guideLabel: string
  instruction: string
  feedback: string | null
  onListen: () => void
  onHint: () => void
  hintLabel: string
  children?: ReactNode
}) {
  return (
    <div className="scene">
      <figure className="guide-wrap" style={{ margin: 0 }}>
        <span dangerouslySetInnerHTML={{ __html: critterSVG(guideId) }} />
        <figcaption>{guideLabel}</figcaption>
      </figure>
      <div>
        <div className="bubble">
          <span className="who">{guideLabel.split(' ·')[0]} says…</span>
          <span>{instruction}</span>
          <br />
          <button className="listen-btn" type="button" onClick={onListen}>
            🔊 Listen
          </button>{' '}
          <button className="listen-btn" type="button" onClick={onHint}>
            💡 {hintLabel}
          </button>
        </div>
        <div aria-live="polite">
          {feedback ? <div className="hint-box">💡 {feedback}</div> : null}
        </div>
        {children}
      </div>
    </div>
  )
}

const PHASE_NOTES: Record<number, string> = {
  3: 'Next reps, the ring fades — it only pops up if you pause or slip.',
  6: "From here you're mostly on your own. The ring waits for a long pause or a mistake.",
  8: "Final two reps: no ring at all, and the clock is watching. You've got the rhythm — trust it.",
}

export function RepDone({
  guideId,
  last,
  streak,
  doneLine,
  onNext,
}: {
  guideId: string
  last: RepResult
  streak: number
  doneLine: string
  onNext: () => void
}) {
  return (
    <div className="scene">
      <div className="finish" style={{ gridColumn: '1/-1' }}>
        <span dangerouslySetInnerHTML={{ __html: critterSVG(guideId) }} />
        <h3>{last.clean ? 'Clean rep! 🌟' : `Rep ${last.rep} done!`}</h3>
        <p style={{fontWeight:800,color:'var(--muted)',lineHeight:1.6,maxWidth:'32rem',margin:'0 auto'}}>
          {last.label} — {doneLine}
          {PHASE_NOTES[last.rep] ? (
            <>
              <br />
              {PHASE_NOTES[last.rep]}
            </>
          ) : null}
        </p>
        <div className="rep-summary">
          <div className="metric">
            <b>{fmtTime(last.ms)}</b>
            <span>this rep</span>
          </div>
          <div className="metric">
            <b>{last.errors}</b>
            <span>{last.errors === 1 ? 'slip' : 'slips'}</span>
          </div>
          <div className="metric">
            <b>🔥 {streak}</b>
            <span>clean streak</span>
          </div>
        </div>
        <div className="finish-actions">
          <button className="btn" type="button" data-ring-target="1" onClick={onNext}>
            Next rep {last.rep + 1} of 10 →
          </button>
        </div>
        <p className="drill-note">Coming up: {drillPhase(last.rep + 1).label}</p>
      </div>
    </div>
  )
}

export function SessionDone({
  guideId,
  results,
  lifetimeReps,
  onAgain,
  onHome,
}: {
  guideId: string
  results: RepResult[]
  lifetimeReps: number
  onAgain: () => void
  onHome: () => void
}) {
  const total = results.reduce((n, x) => n + x.ms, 0)
  const errors = results.reduce((n, x) => n + x.errors, 0)
  const clean = results.filter((x) => x.clean).length
  const best = results.reduce((a, x) => (x.ms < a.ms ? x : a), results[0])
  const bestStreak = Math.max(
    ...results.map((_, i) => {
      let s = 0
      for (let j = i; j >= 0 && results[j].clean; j--) s++
      return s
    }),
  )
  const cheer =
    clean === 10
      ? 'Ten clean reps — flawless paws! The desk holds no fear for you now.'
      : clean >= 7
        ? 'Lovely rhythm! The steps are sinking into your fingers.'
        : 'Ten reps in the bank. Every slip is a lesson your paws remember — run it again and watch the ring matter less.'
  return (
    <div className="scene">
      <div className="finish" style={{ gridColumn: '1/-1' }}>
        <span dangerouslySetInnerHTML={{ __html: critterSVG(guideId) }} />
        <h3>Session complete! 🏆</h3>
        <p style={{fontWeight:800,color:'var(--muted)',lineHeight:1.6,maxWidth:'32rem',margin:'0 auto'}}>{cheer}</p>
        <div className="rep-summary">
          <div className="metric">
            <b>{clean} / 10</b>
            <span>clean reps</span>
          </div>
          <div className="metric">
            <b>{fmtTime(Math.round(total / 10))}</b>
            <span>average rep</span>
          </div>
          <div className="metric">
            <b>{errors}</b>
            <span>total slips</span>
          </div>
        </div>
        <p className="drill-note">
          Fastest rep: #{best.rep} in {fmtTime(best.ms)} · best streak this session:{' '}
          {bestStreak} · lifetime reps: {lifetimeReps}
        </p>
        <div className="session-rows">
          {results.map((x) => (
            <div className="session-row" key={x.rep}>
              <span>
                {x.clean ? '🌟' : '🐾'} Rep {x.rep} — {x.label}
                {x.trap ? <span className="trap-tag"> {x.trap}</span> : null}
              </span>
              <span>
                {fmtTime(x.ms)} · {x.errors} {x.errors === 1 ? 'slip' : 'slips'}
              </span>
            </div>
          ))}
        </div>
        <div className="finish-actions">
          <button className="btn" type="button" onClick={onAgain}>
            ↻ Run 10 more reps
          </button>
          <button className="btn secondary" type="button" onClick={onHome}>
            🏠 Back home
          </button>
        </div>
      </div>
    </div>
  )
}

export function MetricsTiles({
  totalReps,
  bestStreak,
  bestRepMs,
  lastAvgMs,
}: {
  totalReps: number
  bestStreak: number
  bestRepMs: number | null
  lastAvgMs: number | null
}) {
  const tiles: [string, string][] = [
    [String(totalReps), 'reps completed'],
    [String(bestStreak), 'best clean streak'],
    [bestRepMs == null ? '—' : fmtTime(bestRepMs), 'fastest rep'],
    [lastAvgMs == null ? '—' : fmtTime(lastAvgMs), 'last session average'],
  ]
  return (
    <div className="metrics" aria-live="polite">
      {tiles.map(([v, label]) => (
        <div className="metric" key={label}>
          <b>{v}</b>
          <span>{label}</span>
        </div>
      ))}
    </div>
  )
}
