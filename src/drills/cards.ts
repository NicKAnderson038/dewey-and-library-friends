// Gym card copy ported from the prototype landing page.
export interface DrillCard { id: string; title: string; blurb: string; note: string; caption: string }

export const DRILL_CARDS: DrillCard[] = [
  {
    "id": "checkout",
    "title": "Checkout drill — 10 reps",
    "blurb": "Hazel and the desk tray stay cute — but the moment the drill starts you're looking at a replica of the plain Checkout window from the training guide: small helper icons across the top, the red Notes label, Identify user and Identify item panels where they really sit, the beige-headed list of checkouts filling up as you scan, and the four beveled buttons along the bottom. Open the Checkout wizard, load the patron, scan each book, check out to the next user, and tell them the due date. Watch out: somewhere in the ten, a blocked card, a book on hold for someone else, and a special due date will try to trip you up.",
    "note": "About five minutes. Your reps, times and streaks are remembered in this browser.",
    "caption": "with Hazel, checkout coach"
  },
  {
    "id": "holds",
    "title": "📌 Placing holds drill — 10 reps",
    "blurb": "Inside the plain Place Hold window: find the title, choose title-level (any copy) or item-level (this exact copy), load the patron, pick the pickup branch, confirm, and read back their place in the queue. Traps include a patron who already has it out or on hold, a wrong pickup branch hiding on the confirmation, an expired privilege, and an onshelf copy that ends with a pull slip.",
    "note": "Ring fades rep by rep; final two are timed with no ring.",
    "caption": "with Fidget, holds ferret"
  },
  {
    "id": "checkin",
    "title": "📥 Check-in drill — 10 reps",
    "blurb": "Three flavours of the same rhythm — Discharge at the desk, Fine Free Discharge on fine-free days, and Discharging Bookdrop with yesterday's date for the morning bin. Scan the Item ID, discharge, then route the book: reshelve trolley, holds shelf, transit slip, or repair. Picking the wrong discharge wizard for the situation is the classic slip.",
    "note": "Hold traps and a damaged spine are hiding in the ten.",
    "caption": "with Willow, returns wolf"
  },
  {
    "id": "renewals",
    "title": "🔁 Renewals drill — 10 reps",
    "blurb": "Two wizards, two situations: Renew User when the patron is at the desk (load them, Limit List by Due Date, pick what's due soon, renew), and Renew Item when you have the book in hand or its barcode over the phone. Watch for a hold blocking renewal, a renewal limit reached, and choosing the wrong wizard for the situation.",
    "note": "Same fading ring, same clock on the final reps.",
    "caption": "with Hazel, circulation coach"
  },
  {
    "id": "bills",
    "title": "🧾 Paying bills drill — 10 reps",
    "blurb": "The Pay Bills wizard end to end: load the right patron (mind the near-match name), read the bill list, select what's being paid, take a partial payment or pay all, choose the payment type, confirm, and hand over the receipt line. Includes a balance that keeps a card blocked — and a refund-versus-void muddle to untangle.",
    "note": "Your bests for every drill are remembered in this browser.",
    "caption": "with Fern, accounts fox"
  },
  {
    "id": "register",
    "title": "🪪 User Registration drill — 10 reps",
    "blurb": "Register a new patron end to end: User Registration wizard, Basic tab for name, User ID and profile, Demographics tab for the birth date on the calendar gadget, Addresses tab to mark the primary address, then Save. Traps include a duplicate barcode, a missing required field, the wrong profile for a child, and a primary address left unselected.",
    "note": "Ring fades rep by rep; final two are timed with no ring.",
    "caption": "with Fern, records fox"
  },
  {
    "id": "copyuser",
    "title": "👨‍👩‍👧 Copy User drill — 10 reps",
    "blurb": "A family member joins and shares the address and phone: load the existing record, Clone/Copy This User, change the name and User ID on the Basic tab while the shared details carry over, add the birth date, confirm the primary address, and Save — then Clone/Copy to Another if a sibling is still waiting, or Close. Mind the old card on the desk: forgetting to change the name or ID is the classic slip.",
    "note": "Same fading ring, same clock on the final reps.",
    "caption": "with Dewey, family greeter"
  },
  {
    "id": "modifyuser",
    "title": "✏️ Modify User drill — 10 reps",
    "blurb": "Load the right patron with User ID and Get User Information — a near-match name is lurking — then work the tabs: Basic for contact details, Privilege for PIN changes and privilege expiry, Addresses for the primary address. And Save before Close, every time; a PIN change may need identity checked before the override.",
    "note": "Unsaved changes are the trap that bites quietly.",
    "caption": "with Fern, records fox"
  },
  {
    "id": "confirmaddr",
    "title": "🏠 Confirm Address drill — 10 reps",
    "blurb": "The address on file needs confirming — with the patron, out loud, not just by clicking. Load the record, verify the street and town with them, check the right address on the Addresses tab (Address 1, not the work address on Address 2), update it if they've moved, and mark it confirmed.",
    "note": "Confirming without verifying is the slip to unlearn.",
    "caption": "with Professor Barnaby, detail bear"
  },
  {
    "id": "lostcard",
    "title": "💳 User Lost Card drill — 10 reps",
    "blurb": "No card at the desk: find the record by name, verify it's really them among the near-matches, report the card lost so the old barcode is blocked first, then issue the replacement ID. Books checked out on the old card stay linked to the record — they don't vanish with the card.",
    "note": "Block first, replace second — order matters.",
    "caption": "with Miso, alerts cat"
  },
  {
    "id": "renewpriv",
    "title": "🔄 Renew Privilege drill — 10 reps",
    "blurb": "The card itself has expired or is about to: load the patron, check the privilege expiry on the Privilege tab, renew, and read back the new date. Sometimes the address must be confirmed first, and sometimes a blocked status has a reason that needs addressing before renewal is honest.",
    "note": "Renewing the card is not renewing the books.",
    "caption": "with Hazel, circulation coach"
  },
  {
    "id": "baruser",
    "title": "🚫 Bar User drill — 10 reps",
    "blurb": "The serious one, done carefully: find the record, verify the identity against the staff report so the near-match patron is never barred by mistake, set the barred status on the Privilege tab, and write the reason note — a bar without a note helps nobody who picks the record up next.",
    "note": "Slow, exact, private — that's the rhythm here.",
    "caption": "with Miso, alerts cat"
  },
  {
    "id": "removeuser",
    "title": "🗑️ Remove User drill — 10 reps",
    "blurb": "Remove User wizard, Get User Information, verify whose record it is, then Remove User — if the record is clear. Checkouts, holds, unpaid bills or charge history will stop the removal with an alert, and the reason has to be addressed first. Finish with Remove Another User or Close.",
    "note": "Your bests for every drill are remembered in this browser.",
    "caption": "with Willow, calm returns wolf"
  },
  {
    "id": "brief",
    "title": "📝 Add Brief Title drill — 10 reps",
    "blurb": "An item that isn't fully catalogued yet — or an interlibrary loan — still needs to circulate. Add Brief Title wizard, highlight the REQUIRED FIELD and enter the title, verify the Item Type and Home Location (they drive circulation), take the auto-generated Item ID or scan a barcode, then Add Brief Title. The brief record stays shadowed from the public and routes to cataloguing after check-in.",
    "note": "Ring fades rep by rep; final two are timed with no ring.",
    "caption": "with Professor Barnaby, cataloguing bear"
  },
  {
    "id": "changeid",
    "title": "🏷️ Change Item ID drill — 10 reps",
    "blurb": "The barcode is unreadable or missing altogether. Search for the item, highlight the right title in the hit list — mind the near-match copies — scan the new barcode into New Item ID, and Modify. Only the barcode field is accessible here, and the history travels with it: previous user and total checkouts are kept.",
    "note": "A new barcode that's already in use is hiding in the ten.",
    "caption": "with Dewey, barcode cat"
  },
  {
    "id": "missing",
    "title": "🔎 Mark Item Missing drill — 10 reps",
    "blurb": "The catalogue says it's on the shelf; the shelf disagrees. Search, pick the correct copy among the multiples, and Mark Item Missing — with an Override & Mark Item Missing screen when the item doesn't normally circulate. It checks out to the MISSING user, current location MISSING, shadowed from the public, and a check-in restores it if it turns up.",
    "note": "Missing is staff can't find it — not the patron lost it.",
    "caption": "with Willow, shelf-search wolf"
  },
  {
    "id": "lostitem",
    "title": "🚫 Mark Item Lost drill — 10 reps",
    "blurb": "A patron reports the item lost. Mark it lost so its current location becomes LOST-CLAIM — without discharging it from their record — and choose whether to create the lost bill with its processing fee. The item stays shadowed, holds are prevented, and it remains on the record until the bill is paid, forgiven or waived, or the item comes back.",
    "note": "Discharging it first is the classic wrong door.",
    "caption": "with Miso, alerts cat"
  },
  {
    "id": "claims",
    "title": "↩️ Claims Returned drill — 10 reps",
    "blurb": "“But I returned that!” Mark the item with a claims returned date instead of discharging it on the spot: load the right patron, pick the right checkout, set the date, and leave the shelf-search note. The item stays on the record pending the search — found on the shelf means check it in; not found means the bill or lost route.",
    "note": "Your bests for every drill are remembered in this browser.",
    "caption": "with Fern, records fox"
  },
  {
    "id": "markused",
    "title": "📖 Mark Item Used drill — 10 reps",
    "blurb": "A book read at the table never checks out — but the use still counts. Mark Item Used wizard, scan the Item ID, watch Last activity and the In-house uses count climb, keep scanning the pile, then Close. Traps include scanning a patron's card instead of the item, discharging in Check In, and the one book in the pile that's actually leaving with a patron.",
    "note": "Ring fades rep by rep; final two are timed with no ring.",
    "caption": "with Professor Barnaby, in-house use bear"
  },
  {
    "id": "ephemeral",
    "title": "🌱 Ephemeral Checkout drill — 10 reps",
    "blurb": "Seed packets, craft kits, paperback giveaways — impermanent materials that go out and never come back. Ephemeral wizard, User ID and Get User Information, type the number of copies, scan the Item ID and Check Out Item To User: each copy is charged and discharged immediately, counted but never owed. Watch the copy count, and the material that needs a brief record first.",
    "note": "Standard Checkout would leave loans that never return — ephemeral is the door.",
    "caption": "with Hazel, circulation coach"
  },
  {
    "id": "intransit",
    "title": "🚚 In Transit drill — 10 reps",
    "blurb": "Two halves of the journey: Pending Transits with the Select Another Library dropdown to see what's still travelling, and receiving a delivery through Check In — Discharge Item, answer the hold-shelf dialog, keep scanning, route everything. Traps include the wrong library's list, an item that was never in transit, and a destination that disagrees with the bin label.",
    "note": "Hold shelf versus transit bin — the dialog knows; read it.",
    "caption": "with Fidget, holds ferret"
  },
  {
    "id": "cashsale",
    "title": "🛍️ Cash Management Sale drill — 10 reps",
    "blurb": "Sell a catalogued item end to end: Cash Management wizard, User ID, Item ID, Complete Transaction, Payment Amount, Payment Type, Add Payment, Submit Payments. Some reps add the patron's existing bills to the same sale with the Add a user's bills helper. Traps include submitting before adding a payment, the change from a $20 bill, and a near-match patron's bills.",
    "note": "Ring fades rep by rep; final two are timed with no ring.",
    "caption": "with Fern, accounts fox"
  },
  {
    "id": "adhoc",
    "title": "🏷️ Ad Hoc Sale drill — 10 reps",
    "blurb": "No catalogue record, no barcode — just a price on a sign. Add an ad hoc sale item helper, then description, unit price, quantity and Item Type, all typed by hand, before the payment flow. Traps include a blank description, unit price confused with the total, the wrong Item Type, and three book-sale paperbacks rung up as one.",
    "note": "What you type is what tonight's till summary shows.",
    "caption": "with Dewey, till cat"
  },
  {
    "id": "voidrefund",
    "title": "↩️ Refunds, Voids & No Sale drill — 10 reps",
    "blurb": "The golden rule first: Start New Transaction before scanning any ID, or the void/refund path locks. Then choose correctly — New void for a same-transaction mistake, New refund for money back after a completed sale, New no sale to open the drawer with a reason on record. Scanning a card first is the trap that starts every rep.",
    "note": "Void is seconds old; refund is yesterday. Telling them apart is the drill.",
    "caption": "with Miso, alerts cat"
  },
  {
    "id": "till",
    "title": "🧮 Till Summary drill — 10 reps",
    "blurb": "Summary of sales for day versus Summary of shift sales, File → Print Screen before anything closes, count the drawer against the summary, and Summarize and close shift with its Yes dialog and closing print. Traps include closing before printing, day-versus-shift confusion, and a drawer that counts $5 short.",
    "note": "Print first, close second — every rep.",
    "caption": "with Professor Barnaby, detail bear"
  },
  {
    "id": "circsets",
    "title": "🧰 Circulation Sets drill — 10 reps",
    "blurb": "Storytime kits and book-club sets that travel as one unit: create a set and add its pieces, check the set out by its one barcode, display and modify the contents, and remove a retired set. Traps include scanning pieces individually instead of the set, and trying to remove a set that's still checked out.",
    "note": "One set, one barcode, one loan.",
    "caption": "with Hazel, set wrangler"
  },
  {
    "id": "refundpaid",
    "title": "💸 Refunding Paid Bills drill — 10 reps",
    "blurb": "The lost book turned up after the charge was paid: find the right user, open the bill history, select the paid bill, refund exactly what was paid by the original payment type, and confirm. Traps include the unpaid fine that can't be refunded — that's a waiver, a different path — a near-match patron, and a refund amount that doesn't match the receipt.",
    "note": "Your bests for every drill are remembered in this browser.",
    "caption": "with Fern, accounts fox"
  }
]

export const DRILL_BATCHES: { heading: string; ids: string[] }[] = [
  { heading: 'Desk-critical routines', ids: ['checkout', 'holds', 'checkin', 'renewals', 'bills'] },
  { heading: 'User records batch', ids: ['register', 'copyuser', 'modifyuser', 'confirmaddr', 'lostcard', 'renewpriv', 'baruser', 'removeuser'] },
  { heading: 'Items batch', ids: ['brief', 'changeid', 'missing', 'lostitem', 'claims'] },
  { heading: 'Special functions & in-transit batch', ids: ['markused', 'ephemeral', 'intransit'] },
  { heading: 'Cash management batch', ids: ['cashsale', 'adhoc', 'voidrefund', 'till'] },
  { heading: 'Appendices batch — the guide, complete', ids: ['circsets', 'refundpaid'] },
]
