import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { GENERIC_DRILLS, drillPhase, esc, fmtTime } from '../drills/builders'
import { G_TOOLBAR, gShellHTML } from '../drills/genericShell'
import { barcodeChip, drillOptionsHTML } from '../drills/replica'
import type { DrillStep, RepResult } from '../drills/types'
import { characterById, speak, unlockNarration } from '../lib/speak'
import { DrillHeader, GuideBubble, RepDone, SessionDone, useFocusRing, useRepTimer } from './DrillChrome'

interface Props {
  drillId: string
  voicesOn: boolean
  lifetimeReps: number
  onRep: (result: RepResult, streak: number) => void
  onSession: (results: RepResult[]) => void
  onBack: () => void
  onAgain: () => void
}

const money = (n: number) => '$' + n.toFixed(2)
const normalizeRing = (html: string) =>
  html.replaceAll('data-g-target', 'data-ring-target').replaceAll('data-drill-target', 'data-ring-target')

export default function GenericDrill({ drillId, voicesOn, lifetimeReps, onRep, onSession, onBack, onAgain }: Props) {
  const def = GENERIC_DRILLS[drillId]
  const [queue] = useState(() => def.build({}))
  const [repIndex, setRepIndex] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const [phase, setPhase] = useState<'step' | 'repDone' | 'sessionDone'>('step')
  const [results, setResults] = useState<RepResult[]>([])
  const [streak, setStreak] = useState(0)
  const [errorsRep, setErrorsRep] = useState(0)
  const [hintsRep, setHintsRep] = useState(0)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [selected, setSelected] = useState<Record<number, boolean>>({})
  const [tried, setTried] = useState<Set<string>>(new Set())
  const [repStart, setRepStart] = useState(() => Date.now())
  const [shake, setShake] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const advancingRef = useRef(false)

  const rep = queue[repIndex]
  const step: DrillStep = rep.steps[stepIndex]
  const phaseInfo = drillPhase(rep.rep)
  const instruction = phaseInfo.id === 'guided' ? step.instruction : (step.short ?? step.instruction)
  const timerMs = useRepTimer(phase === 'step', repStart)
  const stepKey = `${repIndex}-${stepIndex}-${phase}`
  const { showRingNow } = useFocusRing(stageRef, rep.rep, stepKey, phase === 'step')

  const maybeSpeak = useCallback(
    (text: string) => {
      if (voicesOn && text) speak(text, def.guide)
    },
    [voicesOn, def.guide],
  )

  useEffect(() => {
    if (phase === 'step') maybeSpeak(instruction)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepKey])

  const error = useCallback(
    (hint: string) => {
      setErrorsRep((n) => n + 1)
      setFeedback(hint)
      setShake(true)
      setTimeout(() => setShake(false), 500)
      showRingNow()
      maybeSpeak(hint)
    },
    [maybeSpeak, showRingNow],
  )

  const finishRep = useCallback(() => {
    const ms = Date.now() - repStart
    const clean = errorsRep === 0
    const newStreak = clean ? streak + 1 : 0
    const result: RepResult = {
      rep: rep.rep,
      label: rep.label,
      ms,
      errors: errorsRep,
      hints: hintsRep,
      trap: rep.trap,
      clean,
    }
    const all = [...results, result]
    setResults(all)
    setStreak(newStreak)
    onRep(result, newStreak)
    if (rep.rep === 10) {
      onSession(all)
      setPhase('sessionDone')
      maybeSpeak('Ten reps done! Your paws are learning the way.')
    } else {
      setPhase('repDone')
      maybeSpeak(`${clean ? 'Clean rep!' : 'Rep done.'} ${fmtTime(ms)}.`)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [repStart, errorsRep, streak, rep, hintsRep, results, onRep, onSession, maybeSpeak])

  const advance = useCallback(
    (feedbackAfter?: string) => {
      if (advancingRef.current) return
      setFeedback(feedbackAfter ?? null)
      setSelected({})
      setTried(new Set())
      if (stepIndex >= rep.steps.length - 1) finishRep()
      else setStepIndex(stepIndex + 1)
    },
    [stepIndex, rep, finishRep],
  )

  const advanceDelayed = useCallback(
    (feedbackAfter?: string) => {
      if (advancingRef.current) return
      advancingRef.current = true
      setTimeout(() => {
        advancingRef.current = false
        advance(feedbackAfter)
      }, 450)
    },
    [advance],
  )

  const submitInput = useCallback(() => {
    const input = stageRef.current?.querySelector<HTMLInputElement>('#g-input')
    if (!input) return
    if (step.kind === 'scan' && step.scan) {
      const value = input.value.replace(/\D/g, '')
      if (value === step.scan.code) advance(step.feedbackAfter)
      else if (step.scan.wrong?.[value]) error(step.scan.wrong[value])
      else error(step.scan.genericHint)
    } else if (step.kind === 'entry' && step.entry) {
      const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, '')
      const value = norm(input.value)
      const ok = step.entry.exact
        ? step.entry.accept.some((a) => value === norm(a))
        : step.entry.accept.some((a) => value.includes(norm(a)))
      if (!value) error(step.entry.emptyHint ?? `That field can't be left blank — it's required. ${step.hint ?? ''}`)
      else if (ok) advance(step.feedbackAfter)
      else error(step.entry.genericHint ?? step.hint ?? 'Check that against the form and try again.')
    } else if (step.kind === 'amount' && step.amount) {
      const amount = parseFloat(input.value.replace(/[^0-9.]/g, ''))
      const { expected, label } = step.amount
      if (Number.isNaN(amount)) error(`Enter an amount — ${label} is ${money(expected)}.`)
      else if (Math.abs(amount - expected) < 0.005) advance(step.feedbackAfter)
      else if (amount > expected)
        error(`That's more than ${money(expected)}. ${label} is ${money(expected)} — enter it exactly.`)
      else error(`That's less than ${money(expected)}. ${label} is ${money(expected)} — check the desk and enter it exactly.`)
    }
  }, [step, advance, error])

  const onStageClick = (e: React.MouseEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(
      '[data-g-wizard],[data-g-menu],[data-fill-barcode],[data-g-tab],[data-g-cal],[data-g-option],[data-drill-option],[data-g-helper],[data-g-row],#g-multi-btn,#g-confirm-btn,#g-confirm-wrong,#g-close,#g-scan-btn',
    )
    if (!el || phase !== 'step') return
    const attr = (name: string) => el.getAttribute(name)

    if (attr('data-fill-barcode')) {
      const input = stageRef.current?.querySelector<HTMLInputElement>('#g-input')
      if (input) {
        input.value = attr('data-fill-barcode') ?? ''
        input.focus()
        // move the ring target to the submit button, as the prototype does
        input.removeAttribute('data-ring-target')
        input.classList.remove('focus-ring')
        const btn = stageRef.current?.querySelector('#g-scan-btn')
        btn?.setAttribute('data-ring-target', '1')
        if (phaseInfo.ringDelay === 0) showRingNow()
      }
      return
    }
    if (el.id === 'g-scan-btn') return submitInput()
    if (attr('data-g-menu')) {
      return error(`Nothing in the ${attr('data-g-menu')} menu helps mid-rep. Eyes back on the window.`)
    }
    if (attr('data-g-wizard')) {
      const w = attr('data-g-wizard')!
      if (step.kind === 'wizard') {
        if (w === step.wizard) advance()
        else error(`That's the ${w} wizard. This rep starts in ${step.wizard} — ${step.hint ?? 'same first move every rep.'}`)
      } else if (w !== step.activeWizard) {
        error(`Stay in ${step.activeWizard} until this rep is finished — wandering off to ${w} mid-rep is how queues form.`)
      }
      return
    }
    if (attr('data-g-tab')) {
      const t = attr('data-g-tab')!
      if (step.kind === 'tab' && step.tabs) {
        if (t === step.tabs.target) advance(step.feedbackAfter)
        else if (t === step.tabs.active)
          setFeedback(`You're already on the ${t} tab. This step lives on the ${step.tabs.target} tab — across the top of the window.`)
        else error(`That's the ${t} tab. This step lives on the ${step.tabs.target} tab — ${step.hint ?? 'tabs across the top, same order every rep.'}`)
      } else if (step.tabs && t !== step.tabs.active) {
        error(`Stay on the ${step.tabs.active} tab until this step is done — wandering to ${t} mid-step is how fields get missed.`)
      } else {
        setFeedback(`You're on the ${t} tab — this step happens right here.`)
      }
      return
    }
    if (attr('data-g-cal') && step.calendar) {
      const d = Number(attr('data-g-cal'))
      if (d === step.calendar.day) {
        el.classList.add('picked')
        advanceDelayed(step.feedbackAfter)
      } else if (!tried.has(`cal-${d}`)) {
        setTried(new Set(tried).add(`cal-${d}`))
        el.classList.add('tried')
        error(step.calendar.wrongHint ?? 'Not that day — check the date on the form and pick again.')
      } else {
        setFeedback(step.calendar.wrongHint ?? 'Not that day — check the date on the form and pick again.')
      }
      return
    }
    const optionIdx = attr('data-g-option') ?? attr('data-drill-option')
    if (optionIdx != null && step.options) {
      const opt = step.options[Number(optionIdx)]
      const key = `opt-${optionIdx}`
      if (opt.correct) {
        el.classList.add('right')
        advanceDelayed(step.feedbackAfter)
      } else if (!tried.has(key)) {
        setTried(new Set(tried).add(key))
        el.classList.add('tried')
        error(opt.hint ?? 'Not quite — have another look.')
      } else {
        setFeedback(opt.hint ?? 'Not quite — have another look.')
      }
      return
    }
    if (attr('data-g-helper')) {
      const pool = step.kind === 'helper' ? (step.helpers ?? []) : (def.toolbar ?? G_TOOLBAR)
      const h = pool.find((x) => x.id === attr('data-g-helper'))
      if (h?.correct) advance(step.feedbackAfter)
      else error(h?.hint ?? `Not that helper — ${step.hint ?? ''}`)
      return
    }
    if (attr('data-g-row') != null) {
      const i = Number(attr('data-g-row'))
      setSelected((s) => ({ ...s, [i]: !s[i] }))
      return
    }
    if (el.id === 'g-multi-btn' && step.multi) {
      const rows = step.multi.rows
      if (!rows.some((_, i) => selected[i])) return error(step.multi.emptyHint)
      const exact = rows.every((r, i) => !!selected[i] === !!r.correct)
      if (exact) advance(step.feedbackAfter)
      else error(step.multi.wrongHint)
      return
    }
    if (el.id === 'g-confirm-btn') return advance(step.feedbackAfter)
    if (el.id === 'g-confirm-wrong' && step.confirm) return error(step.confirm.wrongHint)
    if (el.id === 'g-close') {
      return error(`Close shuts the ${step.pane} wizard mid-rep. Finish this one first — the queue is counting on the rhythm.`)
    }
  }

  const trayHtml = useMemo(() => {
    if (!step.tray?.length) return ''
    return (
      '<div class="desk-tray"><h4>🧺 On the desk in front of you</h4><div class="tray-grid">' +
      step.tray
        .map(
          (t) =>
            `<div class="tray-item"><span class="what">${t.icon} ${esc(t.what)}` +
            (t.note ? `<small>${esc(t.note)}</small>` : '') +
            '</span>' +
            (t.code ? barcodeChip(t.code, t.chipLabel ?? t.what) : '') +
            '</div>',
        )
        .join('') +
      '</div></div>'
    )
  }, [step])

  const shellHtml = useMemo(
    () => normalizeRing(gShellHTML(drillId, step, selected)),
    [drillId, step, selected],
  )

  const guideName = characterById(def.guide).name

  return (
    <div>
      <DrillHeader
        title={def.title}
        rep={rep.rep}
        phaseLabel={phaseInfo.label}
        timerMs={phase === 'step' ? timerMs : (results[results.length - 1]?.ms ?? 0)}
        timed={phaseInfo.id === 'timed'}
        streak={streak}
        results={results}
        onBack={onBack}
      />
      <div ref={stageRef} onClick={onStageClick} onKeyDown={(e) => {
        if (e.key === 'Enter' && (e.target as HTMLElement).id === 'g-input') submitInput()
      }}>
        {phase === 'repDone' && (
          <RepDone
            guideId={def.guide}
            last={results[results.length - 1]}
            streak={streak}
            doneLine={def.doneLine}
            onNext={() => {
              setRepIndex(repIndex + 1)
              setStepIndex(0)
              setErrorsRep(0)
              setHintsRep(0)
              setSelected({})
              setTried(new Set())
              setFeedback(null)
              setRepStart(Date.now())
              setPhase('step')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        )}
        {phase === 'sessionDone' && (
          <SessionDone guideId={def.guide} results={results} lifetimeReps={lifetimeReps} onAgain={onAgain} onHome={onBack} />
        )}
        {phase === 'step' && (
          <>
            <GuideBubble
              guideId={def.guide}
              guideLabel={def.guideLabel}
              instruction={instruction}
              feedback={feedback}
              onListen={() => { unlockNarration(); speak(instruction, def.guide) }}
              onHint={() => {
                setHintsRep(hintsRep + 1)
                const hint = step.hint ?? "One step at a time — you've got this."
                setFeedback(hint)
                showRingNow()
                maybeSpeak(hint)
              }}
              hintLabel={`Ask ${guideName.split(' ').pop()}`}
            >
              {trayHtml ? <div dangerouslySetInnerHTML={{ __html: trayHtml }} /> : null}
            </GuideBubble>
            <div className="wf-scroll">
              <div className={shake ? 'shake' : undefined} dangerouslySetInnerHTML={{ __html: shellHtml }} />
            </div>
            <p className="wf-swipe-note">↔ The staff screen keeps its real layout — swipe sideways to see the whole window.</p>
            {step.kind === 'say' && step.options ? (
              <div className="receipt-options">
                <h3>💬 Say it like the desk</h3>
                <div dangerouslySetInnerHTML={{ __html: normalizeRing(drillOptionsHTML(step.options)) }} />
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}
