// Checkout drill queue + due-date helpers, ported from the prototype.
// Rep plan: item counts vary; traps on rep 4 (blocked card), rep 7 (hold),
// rep 9 (special due date).
import { DRILL_PATRONS, DRILL_TITLES, makeBarcode, shuffled } from './builders'

export { dueDateFromNow, fmtDue, specialTargetDue, standardDue } from './builders'

export interface CheckoutItem {
  title: string
  barcode: string
  held: boolean
  special: boolean
  due?: string
}

export interface CheckoutRep {
  rep: number
  patron: string
  cardBarcode: string
  items: CheckoutItem[]
  trap: 'blocked' | 'hold' | 'special' | null
}

const ITEM_COUNT: Record<number, number> = { 1: 1, 2: 2, 3: 1, 4: 1, 5: 2, 6: 1, 7: 2, 8: 2, 9: 2, 10: 1 }
const TRAPS: Record<number, CheckoutRep['trap']> = { 4: 'blocked', 7: 'hold', 9: 'special' }

export function buildCheckoutQueue(): CheckoutRep[] {
  const patrons = shuffled(DRILL_PATRONS)
  const titles = shuffled(DRILL_TITLES)
  const used: Record<string, boolean> = {}
  const queue: CheckoutRep[] = []
  for (let rep = 1; rep <= 10; rep++) {
    const items: CheckoutItem[] = []
    for (let k = 0; k < ITEM_COUNT[rep]; k++) {
      items.push({ title: titles.pop()!, barcode: makeBarcode('30', used), held: false, special: false })
    }
    if (TRAPS[rep] === 'special') items[0].special = true
    queue.push({
      rep,
      patron: patrons.pop()!,
      cardBarcode: makeBarcode('10', used),
      items,
      trap: TRAPS[rep] ?? null,
    })
  }
  return queue
}

