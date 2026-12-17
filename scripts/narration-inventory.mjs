// Inventory every spoken narration line in the app and classify it as
// fixed or templated. Dynamic values (patron names, titles, branches,
// dates, amounts, barcodes, counts) are masked to {placeholders}; the
// spoken rendering substitutes a fixed generic phrase ("your patron",
// "the book", "the date shown", ...) so one MP3 serves every rep while
// the on-screen text keeps the exact values.
//
// Usage: node scripts/narration-inventory.mjs
// Writes scripts/narration-lines.json (consumed by
// scripts/generate-narration.py). Re-run after changing narration copy,
// then regenerate audio for any new/changed lines.
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = new URL('..', import.meta.url).pathname
// src imports are extensionless (bundler style); copy to a temp dir and
// add .ts extensions so Node's type stripping can import them directly.
const tmp = mkdtempSync(join(tmpdir(), 'dewey-inventory-'))
for (const dir of ['drills', 'data', 'lib']) {
  cpSync(join(root, 'src', dir), join(tmp, dir), { recursive: true })
  for (const f of readdirSync(join(tmp, dir))) {
    if (!f.endsWith('.ts')) continue
    const p = join(tmp, dir, f)
    writeFileSync(p, readFileSync(p, 'utf8').replace(/from '(\.[^']*)'/g, "from '$1.ts'"))
  }
}
const builders = await import(pathToFileURL(join(tmp, 'drills/builders.ts')))
const content = await import(pathToFileURL(join(tmp, 'data/content.ts')))
const challenge = await import(pathToFileURL(join(tmp, 'drills/challenge.ts')))
const checkout = await import(pathToFileURL(join(tmp, 'drills/checkout.ts')))
rmSync(tmp, { recursive: true, force: true })

const { GENERIC_DRILLS, DRILL_PATRONS, DRILL_TITLES } = builders
const { characters, quests } = content
const { CHALLENGE_SCENARIOS, CHALLENGE_BRANCHES, buildChallengeSteps } = challenge
const genderOf = Object.fromEntries(characters.map((c) => [c.id, c.voiceGender]))

/* ---------------- masking pools ---------------- */
const U_FIRST = ['Elena','Marcus','Tomas','Ingrid','Felix','Rosa','Hugo','Clara','Omar','June','Victor','Alma','Silas','Mira']
const ADDRESSES = ['12 Bluebell Lane','4 Willow Lane','28 Harbour Road','7 Pinewood Avenue','19 Riverside Walk','3 Acorn Close','41 Meadow View','9 Station Road','16 Orchard Street','22 Fern Hollow','Bluebell Lane','Willow Lane','Harbour Road','Pinewood Avenue','Riverside Walk','Acorn Close','Meadow View','Station Road','Orchard Street','Fern Hollow']
const names = new Set(), titles = new Set(DRILL_TITLES), branches = new Set(CHALLENGE_BRANCHES), misc = new Set(ADDRESSES)
for (const p of DRILL_PATRONS) { names.add(p); names.add(p.split(' ')[0]); names.add(p.split(' ').pop()) }
for (const f of U_FIRST) names.add(f)
for (const s of CHALLENGE_SCENARIOS) {
  for (const k of ['guest', 'nearGuest']) { names.add(s[k]); names.add(s[k].split(' ')[0]) }
  titles.add(s.spokenTitle); titles.add(s.actualTitle)
  for (const d of s.decoys ?? []) titles.add(d.title)
  branches.add(s.pickup)
  for (const k of ['author', 'street', 'nearStreet', 'queueWord', 'queueAhead', 'specificCopy', 'copies']) if (s[k]) misc.add(s[k])
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const sorted = (a) => [...a].sort((x, y) => y.length - x.length)
const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December'
function mask(t) {
  t = t.replace(new RegExp(`\\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun) \\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \\d{4}\\b`, 'g'), '{date}')
  t = t.replace(new RegExp(`\\b\\d{1,2} (?:${MONTHS})(?: \\d{4})?\\b`, 'g'), '{date}')
  for (const n of sorted(names)) t = t.replace(new RegExp(esc(n) + "(?='s|\\b)", 'g'), '{name}')
  for (const n of sorted(titles)) t = t.replaceAll(n, '{title}')
  for (const n of sorted(branches)) t = t.replaceAll(n, '{branch}')
  for (const n of sorted(misc)) t = t.replaceAll(n, '{detail}')
  t = t.replace(/\$\d+(?:\.\d{2})?/g, '{money}')
  t = t.replace(/\b[A-Z]{1,3}\d{4,}\b/g, '{code}')
  t = t.replace(/\b\d+(?:\.\d+)?\b/g, '{n}')
  return t
}
const clean = (t) => String(t ?? '').replace(/["“”]/g, '').replace(/\s+/g, ' ').trim()

/* Generic spoken rendering for placeholders (on-screen text unchanged). */
const SPOKEN = {
  name: 'your patron', title: 'the book', branch: 'the pickup branch',
  detail: 'the detail shown', date: 'the date shown', money: 'that amount',
  code: 'the code shown', n: 'the number shown',
}
function spoken(template) {
  let t = template.replace(/\{(\w+)\}/g, (_, k) => SPOKEN[k] ?? 'that')
  t = t.replace(/(^|[.!?]\s+|—\s+|:\s+)(your patron|the book|the pickup branch|the detail shown|the date shown|that amount|the code shown|the number shown)/g,
    (_, pre, w) => pre + w[0].toUpperCase() + w.slice(1))
  return t
}

/* ---------------- collect ---------------- */
const lines = new Map() // template|gender -> entry
const maskCache = new Map()
function add(text, guide, category) {
  const c = clean(text)
  if (!c) return
  let template = maskCache.get(c)
  if (template === undefined) { template = mask(c); maskCache.set(c, template) }
  const gender = genderOf[guide] ?? 'female'
  const key = template + '|' + gender
  if (!lines.has(key)) lines.set(key, { template, guide, gender, category, spoken: spoken(template) })
}

// Generic drills: many builds so every rep/trap/patron/title combo surfaces.
const wizards = new Set(), tabs = new Set()
for (let i = 0; i < 400; i++) {
  for (const [id, def] of Object.entries(GENERIC_DRILLS)) {
    for (const rep of def.build({})) for (const s of rep.steps) {
      add(s.instruction, def.guide, 'drill-instruction')
      add(s.short, def.guide, 'drill-short')
      add(s.hint, def.guide, 'drill-hint')
      for (const o of s.options ?? []) add(o.hint, def.guide, 'drill-hint')
      for (const h of s.helpers ?? []) add(h.hint, def.guide, 'drill-hint')
      if (s.scan) { add(s.scan.genericHint, def.guide, 'drill-hint'); for (const v of Object.values(s.scan.wrong ?? {})) add(v, def.guide, 'drill-hint') }
      if (s.entry) { add(s.entry.emptyHint, def.guide, 'drill-hint'); add(s.entry.genericHint, def.guide, 'drill-hint') }
      if (s.calendar) add(s.calendar.wrongHint, def.guide, 'drill-hint')
      if (s.multi) { add(s.multi.emptyHint, def.guide, 'drill-hint'); add(s.multi.wrongHint, def.guide, 'drill-hint') }
      if (s.confirm) add(s.confirm.wrongHint, def.guide, 'drill-hint')
      if (s.wizard) wizards.add(s.wizard)
      if (s.tabs?.target) tabs.add(s.tabs.target)
      // Component-generated fallbacks (GenericDrill.tsx), per guide:
      add(`That's the ${s.wizard ?? 'other'} wizard. This rep starts in ${s.wizard ?? 'the same wizard'} — ${s.hint ?? 'same first move every rep.'}`, def.guide, 'drill-hint')
      if (s.tabs?.target) add(`That's the ${s.tabs.target} tab. This step lives on the ${s.tabs.target} tab — ${s.hint ?? 'tabs across the top, same order every rep.'}`, def.guide, 'drill-hint')
      add(`That field can't be left blank — it's required. ${s.hint ?? ''}`, def.guide, 'drill-hint')
      add(s.entry?.genericHint ?? s.hint ?? 'Check that against the form and try again.', def.guide, 'drill-hint')
      add('Not quite — have another look.', def.guide, 'drill-hint')
      add(`Not that helper — ${s.hint ?? ''}`, def.guide, 'drill-hint')
      add(s.hint ?? "One step at a time — you've got this.", def.guide, 'drill-hint')
    }
    add('Ten reps done! Your paws are learning the way.', def.guide, 'summary')
    add('Clean rep!', def.guide, 'summary')
    add('Rep done.', def.guide, 'summary')
  }
}

// Checkout drill (CheckoutDrill.tsx hardcoded narration), Hazel.
{
  const { buildCheckoutQueue, standardDue, fmtDue, specialTargetDue } = checkout
  for (let i = 0; i < 60; i++) for (const rep of buildCheckoutQueue()) {
    const first = rep.patron.split(' ')[0]
    const many = rep.items.length > 1
    add(`${rep.patron} is at the desk with ${many ? 'books' : 'a book'} to borrow. First move, every time: Checkout, in the wizard list.`, 'hazel', 'drill-instruction')
    add(`${rep.patron} steps up. You know the first move — the wizard list.`, 'hazel', 'drill-short')
    add(`${rep.patron} steps up to the desk.`, 'hazel', 'drill-short')
    add(`Golden order: user first, items second. Type the barcode from ${first}'s card into the User ID field — or tap the barcode on the desk tray to fill it — then Get User Information.`, 'hazel', 'drill-instruction')
    add('User ID first, then Get User Information.', 'hazel', 'drill-short')
    add("Next step — you've done this before.", 'hazel', 'drill-short')
    add('Uh oh — a User Blocked alert window. Read it slowly; it tells you exactly what it needs.', 'hazel', 'drill-instruction')
    add("Miso's collar is jingling — an alert window about that copy. Read it before you decide.", 'hazel', 'drill-instruction')
    add(`The Special Due Date helper. Pick ${fmtDue(specialTargetDue())} on the calendar, choose how widely the date applies — this patron, this once — then OK.`, 'hazel', 'drill-instruction')
    add("Everything's on the charge list with its due dates. Give it one last glance, then Check Out To New User, bottom right — that clears the window for the next patron.", 'hazel', 'drill-instruction')
    add('Glance at the charge list, then finish the way you always finish.', 'hazel', 'drill-short')
    add('Nearly there.', 'hazel', 'drill-short')
    add(`Window cleared, ready for the next patron. Last step of every rep: tell ${first} when the books are due. Pick the line that matches what the charge list showed.`, 'hazel', 'drill-instruction')
    add('Finish the rep: the due-date line.', 'hazel', 'drill-short')
    rep.items.forEach((item, idx) => {
      const which = many ? `book ${idx + 1} of ${rep.items.length}` : 'the book'
      add(`${first} is going away and asks to keep ${item.title} until ${fmtDue(specialTargetDue())} — six weeks. Before you scan it, open the Special Due Date helper, the calendar icon at the far right of the toolbar across the top.`, 'hazel', 'drill-instruction')
      add(`Special due date set for this checkout only. Now scan ${item.title} into the Item ID field and check it out — watch the charge list give it the long date.`, 'hazel', 'drill-instruction')
      add(`User loaded. Now scan ${which} into the Item ID field: ${item.title}. Barcode's on the desk tray — type it or tap it — then Check Out Item to User.`, 'hazel', 'drill-instruction')
      add(`Item ID: scan ${which}, ${item.title}, and check it out.`, 'hazel', 'drill-short')
      add('Keep the rhythm going.', 'hazel', 'drill-short')
      add(`You're scanning ${item.title} — its barcode starts with 30, on the desk tray. Item ID field, then Check Out Item to User.`, 'hazel', 'drill-hint')
    })
    // hintText() + dialog option hints
    add('Borrowing lives in the Checkout wizard — top of the Common Tasks group in the wizard list. Same first move every rep.', 'hazel', 'drill-hint')
    add(`The card barcode starts with 10 and sits on ${rep.patron}'s library card on the desk tray. It goes in the User ID field, then Get User Information. Books start with 30 — those come second.`, 'hazel', 'drill-hint')
    add('A blocked user usually means the privilege has expired. Renew Privilege fixes the record properly — overriding leaves it expired, and cancelling sends them away for nothing.', 'hazel', 'drill-hint')
    add("Don't scan it yet — set the date first. The Special Due Date helper is the calendar icon at the far right of the toolbar across the top.", 'hazel', 'drill-hint')
    add('Someone else is waiting for that copy. It gets trapped for the hold and goes to the holds shelf with a slip — not out the door, and not back to its shelf.', 'hazel', 'drill-hint')
    add(`Pick ${fmtDue(specialTargetDue())} on the calendar, and scope it to this checkout only — from now on would change every loan after this one, and for this user only would follow ${first} around.`, 'hazel', 'drill-hint')
    add('Check Out To New User, bottom right, finishes this loan and clears the window. Close would shut the Checkout wizard entirely — and the queue is still there.', 'hazel', 'drill-hint')
    add(`Match the charge list: standard loans are due ${standardDue()}${rep.trap === 'special' ? `, and the special one ${fmtDue(specialTargetDue())}.` : '.'}`, 'hazel', 'drill-hint')
    add("You've got this — one step at a time.", 'hazel', 'drill-hint')
    add('Overriding charges the books but leaves the privilege expired — the next visit hits the same wall. Renew Privilege fixes the record, then checkout carries on.', 'hazel', 'drill-hint')
    add(`Cancelling sends ${first} away over a two-minute renewal. Renew Privilege, right there in the alert, is the fix.`, 'hazel', 'drill-hint')
    add('That copy is promised to someone in the hold queue. Checking it out anyway jumps them — set it aside for the hold instead.', 'hazel', 'drill-hint')
    add('Cancelling leaves the copy in limbo and it tends to wander back to its shelf, burying a book someone is waiting for. Set it aside for the hold, with a slip.', 'hazel', 'drill-hint')
    add('A quick due-date line prevents overdue tears. Match what the charge list said.', 'hazel', 'drill-hint')
    add(`Careful — the special due date you set was ${fmtDue(specialTargetDue())}. If they hear three weeks, the holiday book comes back in a panic.`, 'hazel', 'drill-hint')
    add(`The system set a real date: ${standardDue()}. Pass that on, plus the receipt offer.`, 'hazel', 'drill-hint')
    add('Not quite — have another look.', 'hazel', 'drill-hint')
  }
  add('Ten reps done! Your paws are learning the way.', 'hazel', 'summary')
  add('Clean rep!', 'hazel', 'summary')
  add('Rep done.', 'hazel', 'summary')
}

// Quests + boss challenge (Story.tsx).
for (const q of quests) {
  for (const s of q.steps) {
    add(s.narration + (s.patron ? ' ' + s.patron : ''), s.guide, 'quest-narration')
    add(s.hint, s.guide, 'quest-hint')
    for (const o of s.options ?? []) add(o.hint, s.guide, 'quest-hint')
  }
  add('Quest complete!', q.guide, 'summary')
}
for (const sc of CHALLENGE_SCENARIOS) for (const s of buildChallengeSteps(sc)) {
  add(s.narration + (s.patron ? ' ' + s.patron : ''), s.guide, 'challenge-narration')
  add(s.hint, s.guide, 'challenge-hint')
  add(s.inputHint, s.guide, 'challenge-hint')
  for (const o of s.options ?? []) add(o.hint, s.guide, 'challenge-hint')
}
add('Boss challenge complete!', 'fidget', 'summary')

// Welcome (App.tsx WELCOME) + character hellos (bio modal).
add("Hello, hello! I'm Dewey. Here's how the gym works: pick a desk routine — checkout, holds, check-in, renewals, paying bills, any of the user-records, items, special-functions or cash-management routines — and repeat it ten times in a row inside a replica of the staff screen. The patrons and books change every rep, but the steps never do. At first a glowing ring shows you exactly where to go next — then it fades away, until it's just you and the desk. That's muscle memory!", 'dewey', 'welcome')
for (const c of characters) {
  add(`Hello! I'm ${c.name}, the ${c.species.toLowerCase()}. ${c.motto.replace(/[“”]/g, '')}`, c.id, 'bio')
}

const out = [...lines.values()].sort((a, b) => a.template.localeCompare(b.template) || a.gender.localeCompare(b.gender))
writeFileSync(join(root, 'scripts/narration-lines.json'), JSON.stringify(out, null, 1) + '\n')
const byCat = {}, byGender = {}
let fixed = 0, chars = 0
for (const l of out) {
  byCat[l.category] = (byCat[l.category] ?? 0) + 1
  byGender[l.gender] = (byGender[l.gender] ?? 0) + 1
  if (!l.template.includes('{')) fixed++
  chars += l.spoken.length
}
console.log('lines:', out.length, 'fixed:', fixed, 'templated:', out.length - fixed, 'spoken chars:', chars)
console.log('by category:', byCat)
console.log('by gender:', byGender)
