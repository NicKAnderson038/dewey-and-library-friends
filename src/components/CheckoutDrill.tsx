import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { drillPhase, esc, fmtTime } from '../drills/builders'
import {
  buildCheckoutQueue,
  fmtDue,
  specialTargetDue,
  standardDue,
  type CheckoutItem,
  type CheckoutRep,
} from '../drills/checkout'
import { barcodeChip, drillOptionsHTML, wfShellHTML } from '../drills/replica'
import type { DrillOption, RepResult } from '../drills/types'
import { speak, unlockNarration } from '../lib/speak'
import { DrillHeader, GuideBubble, RepDone, SessionDone, useFocusRing, useRepTimer } from './DrillChrome'

type Step = 'wizard' | 'card' | 'blocked' | 'item' | 'hold' | 'special' | 'complete' | 'receipt' | 'repDone' | 'sessionDone'

interface Props {
  voicesOn: boolean
  lifetimeReps: number
  onRep: (result: RepResult, streak: number) => void
  onSession: (results: RepResult[]) => void
  onBack: () => void
  onAgain: () => void
}

const normalizeRing = (html: string) => html.replaceAll('data-drill-target', 'data-ring-target')

export default function CheckoutDrill({ voicesOn, lifetimeReps, onRep, onSession, onBack, onAgain }: Props) {
  const [queue] = useState<CheckoutRep[]>(() => buildCheckoutQueue())
  const [repIndex, setRepIndex] = useState(0)
  const [step, setStep] = useState<Step>('wizard')
  const [itemIndex, setItemIndex] = useState(0)
  const [loaned, setLoaned] = useState<CheckoutItem[]>([])
  const [results, setResults] = useState<RepResult[]>([])
  const [streak, setStreak] = useState(0)
  const [errorsRep, setErrorsRep] = useState(0)
  const [hintsRep, setHintsRep] = useState(0)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [renewed, setRenewed] = useState(false)
  const [specialArmed, setSpecialArmed] = useState(false)
  const [specialDue, setSpecialDue] = useState<Date | null>(null)
  const [specialPicked, setSpecialPicked] = useState<string | null>(null)
  const [specialScope, setSpecialScope] = useState('from-now-on')
  const [repStart, setRepStart] = useState(() => Date.now())
  const [shake, setShake] = useState(false)
  const [tried, setTried] = useState<Set<number>>(new Set())
  const stageRef = useRef<HTMLDivElement>(null)
  const advancingRef = useRef(false)

  const rep = queue[repIndex]
  const phaseInfo = drillPhase(rep.rep)
  const item = rep.items[Math.min(itemIndex, rep.items.length - 1)]
  const active = step !== 'repDone' && step !== 'sessionDone'
  const timerMs = useRepTimer(active, repStart)
  const stepKey = `${repIndex}-${step}-${itemIndex}-${specialArmed}`
  const { showRingNow } = useFocusRing(stageRef, rep.rep, stepKey, active)

  const maybeSpeak = useCallback(
    (text: string) => {
      if (voicesOn && text) speak(text, 'hazel')
    },
    [voicesOn],
  )

  const instruction = useMemo(() => {
    const guided = phaseInfo.id === 'guided'
    const fading = phaseInfo.id === 'fading'
    const first = rep.patron.split(' ')[0]
    switch (step) {
      case 'wizard':
        return guided
          ? `${rep.patron} is at the desk with ${rep.items.length > 1 ? 'books' : 'a book'} to borrow. First move, every time: Checkout, in the wizard list.`
          : fading
            ? `${rep.patron} steps up. You know the first move — the wizard list.`
            : `${rep.patron} steps up to the desk.`
      case 'card':
        return guided
          ? `Golden order: user first, items second. Type the barcode from ${first}'s card into the User ID field — or tap the barcode on the desk tray to fill it — then Get User Information.`
          : fading
            ? 'User ID first, then Get User Information.'
            : "Next step — you've done this before."
      case 'blocked':
        return 'Uh oh — a User Blocked alert window. Read it slowly; it tells you exactly what it needs.'
      case 'item': {
        const which = rep.items.length > 1 ? `book ${itemIndex + 1} of ${rep.items.length}` : 'the book'
        if (item.special && !specialArmed)
          return `${first} is going away and asks to keep “${item.title}” until ${fmtDue(specialTargetDue())} — six weeks. Before you scan it, open the Special Due Date helper, the calendar icon at the far right of the toolbar across the top.`
        if (item.special && specialArmed)
          return `Special due date set for this checkout only. Now scan “${item.title}” into the Item ID field and check it out — watch the charge list give it the long date.`
        return guided
          ? `User loaded. Now scan ${which} into the Item ID field: “${item.title}”. Barcode's on the desk tray — type it or tap it — then Check Out Item to User.`
          : fading
            ? `Item ID: scan ${which}, “${item.title}”, and check it out.`
            : 'Keep the rhythm going.'
      }
      case 'hold':
        return "Miso's collar is jingling — an alert window about that copy. Read it before you decide."
      case 'special':
        return `The Special Due Date helper. Pick ${fmtDue(specialTargetDue())} on the calendar, choose how widely the date applies — this patron, this once — then OK.`
      case 'complete':
        return guided
          ? "Everything's on the charge list with its due dates. Give it one last glance, then Check Out To New User, bottom right — that clears the window for the next patron."
          : fading
            ? 'Glance at the charge list, then finish the way you always finish.'
            : 'Nearly there.'
      case 'receipt':
        return guided
          ? `Window cleared, ready for the next patron. Last step of every rep: tell ${first} when the books are due. Pick the line that matches what the charge list showed.`
          : 'Finish the rep: the due-date line.'
      default:
        return ''
    }
  }, [step, rep, item, itemIndex, specialArmed, phaseInfo.id])

  useEffect(() => {
    if (active) maybeSpeak(instruction)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepKey])

  const hintText = (): string => {
    const first = rep.patron.split(' ')[0]
    switch (step) {
      case 'wizard':
        return 'Borrowing lives in the Checkout wizard — top of the Common Tasks group in the wizard list. Same first move every rep.'
      case 'card':
        return `The card barcode starts with 10 and sits on ${rep.patron}'s library card on the desk tray. It goes in the User ID field, then Get User Information. Books start with 30 — those come second.`
      case 'blocked':
        return 'A blocked user usually means the privilege has expired. Renew Privilege fixes the record properly — overriding leaves it expired, and cancelling sends them away for nothing.'
      case 'item':
        return item.special && !specialArmed
          ? "Don't scan it yet — set the date first. The Special Due Date helper is the calendar icon at the far right of the toolbar across the top."
          : `You're scanning “${item.title}” — its barcode starts with 30, on the desk tray. Item ID field, then Check Out Item to User.`
      case 'hold':
        return 'Someone else is waiting for that copy. It gets trapped for the hold and goes to the holds shelf with a slip — not out the door, and not back to its shelf.'
      case 'special':
        return `Pick ${fmtDue(specialTargetDue())} on the calendar, and scope it to this checkout only — “from now on” would change every loan after this one, and “for this user only” would follow ${first} around.`
      case 'complete':
        return 'Check Out To New User, bottom right, finishes this loan and clears the window. Close would shut the Checkout wizard entirely — and the queue is still there.'
      case 'receipt':
        return `Match the charge list: standard loans are due ${standardDue()}${rep.trap === 'special' ? `, and the special one ${fmtDue(specialTargetDue())}.` : '.'}`
      default:
        return "You've got this — one step at a time."
    }
  }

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

  const options: DrillOption[] | null = useMemo(() => {
    if (step === 'blocked')
      return [
        { label: 'Renew Privilege', correct: true },
        { label: 'Override', hint: 'Overriding charges the books but leaves the privilege expired — the next visit hits the same wall. Renew Privilege fixes the record, then checkout carries on.' },
        { label: 'Cancel', hint: `Cancelling sends ${rep.patron.split(' ')[0]} away over a two-minute renewal. Renew Privilege, right there in the alert, is the fix.` },
      ]
    if (step === 'hold')
      return [
        { label: 'Set Aside for Hold', correct: true },
        { label: 'Check Out Anyway', hint: 'That copy is promised to someone in the hold queue. Checking it out anyway jumps them — set it aside for the hold instead.' },
        { label: 'Cancel', hint: 'Cancelling leaves the copy in limbo and it tends to wander back to its shelf, burying a book someone is waiting for. Set it aside for the hold, with a slip.' },
      ]
    if (step === 'receipt') {
      const correctLine =
        rep.trap === 'special'
          ? `“${rep.items[0].title}” is due ${fmtDue(specialTargetDue())} — six weeks, as arranged. The other book is due ${standardDue()}. Want a receipt?”`
          : `“All due ${standardDue()} — three weeks. Want a receipt?”`
      const wrongA: DrillOption = { icon: '🤫', label: 'Say nothing — due dates are a surprise', sub: 'Keeps life exciting', hint: 'A quick due-date line prevents overdue tears. Match what the charge list said.' }
      const wrongB: DrillOption =
        rep.trap === 'special'
          ? { icon: '🗓️', label: `“Everything's due ${standardDue()}!”`, sub: 'One date for all', hint: `Careful — the special due date you set was ${fmtDue(specialTargetDue())}. If they hear three weeks, the holiday book comes back in a panic.` }
          : { icon: '📅', label: '“Bring them back whenever!”', sub: 'No rush at all', hint: `The system set a real date: ${standardDue()}. Pass that on, plus the receipt offer.` }
      const right: DrillOption = { icon: '🧾', label: correctLine, sub: 'Matches the charge list exactly', correct: true }
      return [[right, wrongA, wrongB], [wrongA, right, wrongB], [wrongB, wrongA, right]][rep.rep % 3]
    }
    return null
  }, [step, rep])

  const finishRep = useCallback(() => {
    const ms = Date.now() - repStart
    const clean = errorsRep === 0
    const newStreak = clean ? streak + 1 : 0
    const result: RepResult = { rep: rep.rep, label: rep.patron, ms, errors: errorsRep, hints: hintsRep, trap: rep.trap, clean }
    const all = [...results, result]
    setResults(all)
    setStreak(newStreak)
    onRep(result, newStreak)
    if (rep.rep === 10) {
      onSession(all)
      setStep('sessionDone')
      maybeSpeak('Ten reps done! Your paws are learning the way.')
    } else {
      setStep('repDone')
      maybeSpeak(`${clean ? 'Clean rep!' : 'Rep done.'} ${fmtTime(ms)}.`)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [repStart, errorsRep, streak, rep, hintsRep, results, onRep, onSession, maybeSpeak])

  const nextItem = useCallback(
    (loanedNow: CheckoutItem[]) => {
      const next = itemIndex + 1
      setItemIndex(next)
      setStep(next < rep.items.length ? 'item' : 'complete')
      void loanedNow
    },
    [itemIndex, rep],
  )

  const advanceOption = useCallback(() => {
    setFeedback(null)
    setTried(new Set())
    if (step === 'blocked') {
      setRenewed(true)
      setFeedback('🪪 Privilege renewed — status OK. Carry on with the items.')
      setStep('item')
    } else if (step === 'hold') {
      rep.items[itemIndex].held = true
      setFeedback(`📌 Trapped for the hold and set aside with a slip. Now scan the other book for ${rep.patron.split(' ')[0]}.`)
      nextItem(loaned)
    } else if (step === 'receipt') {
      finishRep()
    }
  }, [step, rep, itemIndex, loaned, nextItem, finishRep])

  const submitScan = useCallback(() => {
    const input = stageRef.current?.querySelector<HTMLInputElement>('#drill-input')
    if (!input) return
    const value = input.value.replace(/\D/g, '')
    if (step === 'card') {
      if (value === rep.cardBarcode) {
        setFeedback(null)
        setStep(rep.trap === 'blocked' ? 'blocked' : 'item')
      } else if (rep.items.some((i) => i.barcode === value)) {
        error('That\'s an item barcode in the User ID field — items come second. User first, always: card barcodes start with 10.')
      } else {
        error(`No user found for that ID. Check the digits on ${rep.patron}'s card and scan again.`)
      }
    } else if (step === 'item') {
      if (value === item.barcode) {
        if (item.special && !specialArmed) {
          error('Hold on — set the special due date before scanning, or the charge list will give it the standard date. Calendar helper, far right of the toolbar across the top.')
          return
        }
        setFeedback(null)
        if (rep.trap === 'hold' && itemIndex === 0) {
          setStep('hold')
        } else {
          item.due = item.special && specialDue ? fmtDue(specialDue) : standardDue()
          const now = [...loaned, item]
          setLoaned(now)
          nextItem(now)
        }
      } else if (value === rep.cardBarcode) {
        error('That\'s the user card again — the user is already loaded. Now the item: barcodes starting with 30, in the Item ID field.')
      } else if (rep.items.some((i) => i.barcode === value)) {
        error(`That's the other book. One at a time, in desk order — “${item.title}” first.`)
      } else {
        error(`That barcode doesn't match “${item.title}”. Check the digits on the desk tray and scan again.`)
      }
    }
  }, [step, rep, item, itemIndex, specialArmed, specialDue, loaned, nextItem, error])

  const onStageClick = (e: React.MouseEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(
      '[data-drill-wizard],[data-wf-menu],[data-fill-barcode],[data-wf-helper],#wf-user-search,#wf-helper-special,#wf-new-user,#wf-close,[data-cal-day],#wf-special-ok,#wf-special-cancel,[data-drill-option],#drill-scan',
    )
    if (!el || !active) return
    const attr = (n: string) => el.getAttribute(n)

    if (attr('data-fill-barcode')) {
      const input = stageRef.current?.querySelector<HTMLInputElement>('#drill-input')
      if (input) {
        input.value = attr('data-fill-barcode') ?? ''
        input.focus()
        input.removeAttribute('data-ring-target')
        input.classList.remove('focus-ring')
        stageRef.current?.querySelector('#drill-scan')?.setAttribute('data-ring-target', '1')
        if (phaseInfo.ringDelay === 0) showRingNow()
      }
      return
    }
    if (el.id === 'drill-scan') return submitScan()
    if (attr('data-wf-menu')) {
      return error(`Nothing in the ${attr('data-wf-menu')} menu helps mid-checkout. Eyes back on the window — ${step === 'wizard' ? 'Checkout in the wizard list is the first move.' : 'the next field is waiting.'}`)
    }
    if (attr('data-drill-wizard')) {
      const w = attr('data-drill-wizard')!
      if (step === 'wizard') {
        if (w === 'Checkout') {
          setFeedback(null)
          setStep('card')
        } else error(`That's the ${w} wizard — borrowing lives in Checkout, top of Common Tasks. Same first move every rep!`)
      } else if (w !== 'Checkout') {
        error(`Stay in Checkout until this loan is finished — wandering off to ${w} mid-rep is how queues form.`)
      }
      return
    }
    if (el.id === 'wf-user-search') {
      return error('User Search is for patrons without their card. This one\'s in your hand — scan it into the User ID field.')
    }
    if (el.id === 'wf-helper-special') {
      if (step === 'item' && item.special && !specialArmed) {
        setFeedback(null)
        setStep('special')
      } else if (specialArmed) {
        setFeedback(`Special due date already set for this checkout: ${fmtDue(specialTargetDue())}. Scan the book and watch the charge list.`)
      } else {
        error('No special due date needed right now — standard loan rules apply. The calendar helper only comes out when a patron asks for a different date.')
      }
      return
    }
    if (attr('data-wf-helper')) {
      const hints: Record<string, string> = {
        display: 'Display User opens the full record — handy for account questions, but it pauses the checkout. The User Information panel already shows what this rep needs.',
        modify: 'Modify User edits the patron record — address and contact details. Nothing to edit mid-checkout; keep the rhythm going.',
        register: 'Register New User is for someone joining the library. This patron already has a card and a record — load them with the User ID field instead.',
        renew:
          step === 'card'
            ? 'Renew Privilege extends an expired card, but first load the patron: User ID, then Get User Information. If the privilege has expired, the alert will offer the renewal.'
            : 'Renew Privilege extends an expired card. This patron\'s privilege is fine — no renewal needed for this checkout.',
        pay:
          step === 'card'
            ? 'Pay Bills settles fines and fees on a loaded record. First things first: User ID, then Get User Information.'
            : 'Pay Bills settles fines and fees. This patron owes $0.00 — nothing to pay before checking out.',
      }
      const hint = hints[attr('data-wf-helper')!]
      if (hint) error(hint)
      return
    }
    if (el.id === 'wf-new-user') {
      if (step === 'complete') {
        setFeedback(null)
        setStep('receipt')
      }
      return
    }
    if (el.id === 'wf-close') {
      return error(
        step === 'complete'
          ? 'Close shuts the Checkout wizard entirely — then you\'d reopen it for the next patron. Check Out To New User clears the window and keeps you in Checkout.'
          : 'Close shuts the Checkout wizard mid-loan. Finish this patron first — the queue is counting on the rhythm.',
      )
    }
    if (attr('data-cal-day')) {
      setSpecialPicked(attr('data-cal-day'))
      return
    }
    if (el.id === 'wf-special-ok') {
      const target = specialTargetDue()
      const targetKey = `${target.getFullYear()}-${target.getMonth() + 1}-${target.getDate()}`
      if (!specialPicked) error(`Pick the date on the calendar first — ${fmtDue(target)}, six weeks out.`)
      else if (specialPicked !== targetKey)
        error(`That date isn't six weeks out. ${rep.patron.split(' ')[0]} asked for ${fmtDue(target)} — find it on the calendar.`)
      else if (specialScope === 'from-now-on')
        error(`“From now on” would make every checkout after this one due ${fmtDue(target)}. This date is a one-off — scope it to this checkout only.`)
      else if (specialScope === 'user-only')
        error(`“For this user only” would stick to ${rep.patron.split(' ')[0]}'s future loans too. This date is for this checkout only.`)
      else {
        setSpecialArmed(true)
        setSpecialDue(target)
        setFeedback(`📅 Special due date set: ${fmtDue(target)}, for this checkout only. Now scan the book.`)
        setStep('item')
      }
      return
    }
    if (el.id === 'wf-special-cancel') {
      return error(`Cancelling leaves the standard three-week date — and ${rep.patron.split(' ')[0]} would be overdue while still away. Pick ${fmtDue(specialTargetDue())}, this checkout only, then OK.`)
    }
    if (attr('data-drill-option') != null && options) {
      const idx = Number(attr('data-drill-option'))
      const opt = options[idx]
      if (opt.correct) {
        if (advancingRef.current) return
        advancingRef.current = true
        el.classList.add('right')
        setTimeout(() => {
          advancingRef.current = false
          advanceOption()
        }, 450)
      } else if (!tried.has(idx)) {
        setTried(new Set(tried).add(idx))
        el.classList.add('tried')
        error(opt.hint ?? 'Not quite — have another look.')
      } else {
        setFeedback(opt.hint ?? 'Not quite — have another look.')
      }
    }
  }

  const trayHtml = useMemo(() => {
    return (
      '<div class="desk-tray"><h4>🧺 On the desk in front of you</h4><div class="tray-grid">' +
      `<div class="tray-item"><span class="what">💳 ${esc(rep.patron)}<small>library card</small></span>` +
      barcodeChip(rep.cardBarcode, `${rep.patron}'s card`) +
      '</div>' +
      rep.items
        .map((it) => {
          const gone = it.held || loaned.includes(it)
          const note = it.held
            ? 'set aside for the holds shelf'
            : gone
              ? 'checked out ✓'
              : it.special && !specialArmed
                ? 'patron asks: keep it six weeks'
                : 'waiting to scan'
          return (
            `<div class="tray-item"><span class="what">📖 ${esc(it.title)}<small>${note}</small></span>` +
            barcodeChip(it.barcode, it.title) +
            '</div>'
          )
        })
        .join('') +
      '</div></div>'
    )
  }, [rep, loaned, specialArmed])

  const shellState = {
    step,
    itemIndex,
    loaned,
    renewed,
    specialArmed,
    specialPicked,
    specialScope,
  }
  const shellHtml = normalizeRing(wfShellHTML(rep, options, shellState))

  return (
    <div>
      <DrillHeader
        title="🏋️ Checkout drill"
        rep={rep.rep}
        phaseLabel={phaseInfo.label}
        timerMs={active ? timerMs : (results[results.length - 1]?.ms ?? 0)}
        timed={phaseInfo.id === 'timed'}
        streak={streak}
        results={results}
        onBack={onBack}
      />
      <div
        ref={stageRef}
        onClick={onStageClick}
        onChange={(e) => {
          const t = e.target as HTMLInputElement
          if (t.name === 'wf-scope') setSpecialScope(t.value)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.target as HTMLElement).id === 'drill-input') submitScan()
        }}
      >
        {step === 'repDone' && (
          <RepDone
            guideId="hazel"
            last={results[results.length - 1]}
            streak={streak}
            doneLine="is off with their books."
            onNext={() => {
              setRepIndex(repIndex + 1)
              setStep('wizard')
              setItemIndex(0)
              setLoaned([])
              setErrorsRep(0)
              setHintsRep(0)
              setRenewed(false)
              setSpecialArmed(false)
              setSpecialDue(null)
              setSpecialPicked(null)
              setSpecialScope('from-now-on')
              setFeedback(null)
              setTried(new Set())
              setRepStart(Date.now())
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        )}
        {step === 'sessionDone' && (
          <SessionDone guideId="hazel" results={results} lifetimeReps={lifetimeReps} onAgain={onAgain} onHome={onBack} />
        )}
        {active && (
          <>
            <GuideBubble
              guideId="hazel"
              guideLabel="Hazel · checkout coach"
              instruction={instruction}
              feedback={feedback}
              onListen={() => { unlockNarration(); speak(instruction, 'hazel') }}
              onHint={() => {
                setHintsRep(hintsRep + 1)
                const hint = hintText()
                setFeedback(hint)
                showRingNow()
                maybeSpeak(hint)
              }}
              hintLabel="Ask Hazel"
            >
              <div dangerouslySetInnerHTML={{ __html: trayHtml }} />
            </GuideBubble>
            <div className="wf-scroll">
              <div className={shake ? 'shake' : undefined} dangerouslySetInnerHTML={{ __html: shellHtml }} />
            </div>
            <p className="wf-swipe-note">↔ The staff screen keeps its real layout — swipe sideways to see the whole window.</p>
            {step === 'receipt' && options ? (
              <div className="receipt-options">
                <h3>💬 Say it like the desk</h3>
                <div dangerouslySetInnerHTML={{ __html: normalizeRing(drillOptionsHTML(options)) }} />
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}
