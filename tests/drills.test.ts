import { describe, expect, it } from 'vitest'
import { GENERIC_DRILLS, drillPhase } from '../src/drills/builders'
import { DRILL_BATCHES, DRILL_CARDS } from '../src/drills/cards'
import { CHALLENGE_SCENARIOS, buildChallengeSteps } from '../src/drills/challenge'
import { buildCheckoutQueue } from '../src/drills/checkout'
import type { DrillRep } from '../src/drills/types'

const genericIds = Object.keys(GENERIC_DRILLS)

function expectRepInvariants(rep: DrillRep) {
  expect(rep.steps.length).toBeGreaterThan(0)
  for (const step of rep.steps) {
    expect(step.instruction.length).toBeGreaterThan(0)
    expect(step.instruction.length).toBeGreaterThan(0)
    if (step.options) {
      const correct = step.options.filter((o) => o.correct)
      expect(correct).toHaveLength(1)
      for (const wrong of step.options.filter((o) => !o.correct)) {
        expect(wrong.hint, `wrong option "${wrong.label}" needs a hint`).toBeTruthy()
      }
    }
    if (step.kind === 'scan') expect(step.scan?.code).toBeTruthy()
    if (step.kind === 'entry') expect(step.entry?.accept.length).toBeGreaterThan(0)
    if (step.kind === 'amount') expect(step.amount?.expected).toBeGreaterThan(0)
  }
  // Every rep ends with a read-back / confirm close.
  expect(['say', 'confirm']).toContain(rep.steps[rep.steps.length - 1].kind)
}

describe('drill catalogue', () => {
  it('has 27 gym cards: checkout plus 26 generic drills', () => {
    expect(DRILL_CARDS).toHaveLength(27)
    expect(genericIds).toHaveLength(26)
    expect(DRILL_CARDS.map((c) => c.id).sort()).toEqual(['checkout', ...genericIds].sort())
  })

  it('batches cover every card exactly once, desk-critical first', () => {
    const batched = DRILL_BATCHES.flatMap((b) => b.ids)
    expect(batched.sort()).toEqual(DRILL_CARDS.map((c) => c.id).sort())
    expect(DRILL_BATCHES[0].ids).toEqual(['checkout', 'holds', 'checkin', 'renewals', 'bills'])
  })
})

describe('generic drill rep generation', () => {
  it.each(genericIds)('%s builds 10 well-formed reps', (id) => {
    const reps = GENERIC_DRILLS[id].build({})
    expect(reps).toHaveLength(10)
    for (const rep of reps) expectRepInvariants(rep)
  })

  it('varies patron/item data between sessions', () => {
    const a = GENERIC_DRILLS.holds.build({})
    const b = GENERIC_DRILLS.holds.build({})
    const names = (reps: DrillRep[]) => JSON.stringify(reps.map((r) => r.steps.map((x) => x.instruction)))
    // Randomised patrons/titles: two sessions differing is overwhelmingly likely.
    expect(names(a)).not.toBe(names(b))
  })
})

describe('checkout queue', () => {
  it('builds 10 reps with the planned item counts and traps', () => {
    const reps = buildCheckoutQueue()
    expect(reps).toHaveLength(10)
    expect(reps.map((r) => r.items.length)).toEqual([1, 2, 1, 1, 2, 1, 2, 2, 2, 1])
    expect(reps[3].trap).toBe('blocked')
    expect(reps[6].trap).toBe('hold')
    expect(reps[8].trap).toBe('special')
    expect(reps[8].items[0].special).toBe(true)
    for (const [i, rep] of reps.entries()) {
      if (![3, 6, 8].includes(i)) expect(rep.trap).toBeNull()
    }
  })

  it('gives every patron and item a unique barcode', () => {
    const reps = buildCheckoutQueue()
    const barcodes = reps.flatMap((r) => [r.cardBarcode, ...r.items.map((i) => i.barcode)])
    expect(new Set(barcodes).size).toBe(barcodes.length)
  })
})

describe('fading focus ring phases', () => {
  it('guides reps 1-3 with the ring always on', () => {
    for (const rep of [1, 2, 3]) {
      expect(drillPhase(rep)).toMatchObject({ id: 'guided', ringDelay: 0 })
    }
  })

  it('fades the ring on reps 4-6 (appears after a pause)', () => {
    for (const rep of [4, 5, 6]) {
      expect(drillPhase(rep)).toMatchObject({ id: 'fading', ringDelay: 6000 })
    }
  })

  it('goes mostly solo on reps 7-8', () => {
    for (const rep of [7, 8]) {
      expect(drillPhase(rep)).toMatchObject({ id: 'solo', ringDelay: 10000 })
    }
  })

  it('removes the ring entirely for timed reps 9-10', () => {
    for (const rep of [9, 10]) {
      expect(drillPhase(rep).id).toBe('timed')
      expect(drillPhase(rep).ringDelay).toBe(Number.POSITIVE_INFINITY)
    }
  })
})

describe('boss challenge', () => {
  it('builds 15 steps; choice steps have a correct option and hints on wrong ones', () => {
    for (const scenario of CHALLENGE_SCENARIOS) {
      const steps = buildChallengeSteps(scenario)
      expect(steps).toHaveLength(15)
      for (const step of steps) {
        if (step.options) {
          expect(step.options.filter((o) => o.correct).length).toBeGreaterThanOrEqual(1)
          for (const wrong of step.options.filter((o) => !o.correct)) {
            expect(wrong.hint).toBeTruthy()
          }
        }
      }
    }
  })
})
