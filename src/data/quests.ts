import type { Quest } from '../lib/types'

/**
 * Quest data. Each quest is a chain of steps; every step offers choices,
 * wrong choices carry a gentle hint (no failing), and `next` links to the
 * following step or null to complete the quest. See README "Add a quest".
 */
export const quests: Quest[] = [
  {
    id: 'cataloguing-search',
    title: 'The Case of the Missing Title',
    guideId: 'bearsley',
    summary: 'A title search comes up empty. Find another way to the book.',
    badge: 'Catalogue Detective',
    steps: [
      {
        id: 'patron-asks',
        scene:
          'A patron leans over the desk. “I’m looking for The Midnight Library Cat. My friend swears you have it!” Professor Bearsley adjusts his spectacles. “A title search, to begin.”',
        prompt: 'Where do you start?',
        choices: [
          { label: 'Open the catalogue search', correct: true },
          {
            label: 'Tell the patron we don’t have it',
            correct: false,
            hint: 'Never guess! Always search first — the catalogue knows more than any of us.',
          },
          {
            label: 'Send them to browse the shelves',
            correct: false,
            hint: 'Browsing is lovely, but a quick search saves everyone a long wander.',
          },
        ],
        next: 'title-search',
      },
      {
        id: 'title-search',
        scene:
          'You type the title exactly as the patron said it: “The Midnight Library Cat”. You press search… and get zero results. The patron’s face falls.',
        prompt: 'The title search came up empty. What now?',
        choices: [
          {
            label: 'Try a keyword search with the words you’re sure of',
            correct: true,
          },
          {
            label: 'Type the same title again, but harder',
            correct: false,
            hint: 'The catalogue heard you the first time. A different search type is the rescue here.',
          },
          {
            label: 'Apologise and say the book doesn’t exist',
            correct: false,
            hint: 'Empty results usually mean the title is slightly different — plural, subtitle, or a misremembered word.',
          },
        ],
        next: 'keyword-rescue',
      },
      {
        id: 'keyword-rescue',
        scene:
          'Keyword search for “midnight library cat” — and there it is: The Midnight Library Cats, plural, by Priya Anand. One letter was hiding the whole book!',
        prompt: 'You found it. What do you tell the patron?',
        choices: [
          {
            label: '“Found it — it’s Cats, plural! It lives in Fiction under ANAND.”',
            correct: true,
          },
          {
            label: '“The computer was broken, sorry.”',
            correct: false,
            hint: 'No need to blame the computer. Sharing the trick (“try keywords!”) helps the patron next time too.',
          },
        ],
        next: 'other-rescues',
      },
      {
        id: 'other-rescues',
        scene:
          'Professor Bearsley nods approvingly. “Keyword saved us today. But suppose the patron had only remembered the author’s name, or had the ISBN from a receipt?”',
        prompt: 'Which of these are also good rescue searches?',
        choices: [
          { label: 'Author search and ISBN search — both work', correct: true },
          {
            label: 'Only ISBN; author names are never searchable',
            correct: false,
            hint: 'Author search is a classic rescue. If they remember who wrote it, you can find it.',
          },
          {
            label: 'Neither — title or nothing',
            correct: false,
            hint: 'Title is just one index. Keyword, author, and ISBN are your three rescue ropes.',
          },
        ],
        next: null,
      },
    ],
  },
  {
    id: 'check-out',
    title: 'First Shift at the Desk',
    guideId: 'wren',
    summary: 'Check out a stack of books without missing an alert.',
    badge: 'Desk Star',
    steps: [
      {
        id: 'greet',
        scene:
          'Wren the wolf smiles at the queue. “One patron at a time, card first, books second. That order prevents most mix-ups.”',
        prompt: 'The patron reaches the desk. First move?',
        choices: [
          { label: 'Scan or look up their library card', correct: true },
          {
            label: 'Start scanning their books',
            correct: false,
            hint: 'Books first can attach them to the previous patron’s account. Card first, always.',
          },
        ],
        next: 'alert',
      },
      {
        id: 'alert',
        scene:
          'The account opens with a pop-up alert: “Card expires soon — please renew.” The patron is chatting happily and hasn’t noticed.',
        prompt: 'What do you do with the alert?',
        choices: [
          {
            label: 'Read it, mention the renewal, then continue',
            correct: true,
          },
          {
            label: 'Click it away without reading',
            correct: false,
            hint: 'Alerts are the system whispering something important. Read first, click second.',
          },
        ],
        next: 'scan-books',
      },
      {
        id: 'scan-books',
        scene:
          'You scan each book and watch every title appear on the account. Three books, three beeps, three lines on screen.',
        prompt: 'Before the patron leaves, you…',
        choices: [
          {
            label: 'Confirm the count and due date out loud',
            correct: true,
          },
          {
            label: 'Wave them off — beeps mean it worked',
            correct: false,
            hint: 'A missed scan means a book leaves unrecorded. Counting out loud catches it.',
          },
        ],
        next: null,
      },
    ],
  },
  {
    id: 'check-in',
    title: 'The Returns Cart Mystery',
    guideId: 'nocturne',
    summary: 'Check in returns — and catch the book that’s on hold.',
    badge: 'Hold Trap Spotter',
    steps: [
      {
        id: 'start-returns',
        scene:
          'Nocturne the black cat sits atop the returns cart. “Every book tells a story,” she says. “Some of them are traps.”',
        prompt: 'How do you check in the cart?',
        choices: [
          { label: 'Scan each book and watch the screen every time', correct: true },
          {
            label: 'Scan fast, eyes on the next book',
            correct: false,
            hint: 'Speed is where the hold trap lives. The screen is where the truth appears.',
          },
        ],
        next: 'hold-trap',
      },
      {
        id: 'hold-trap',
        scene:
          'Beep — a message flashes: “This item is on hold for another patron. Please route to the holds shelf.” The book looks exactly like the others.',
        prompt: 'What happens to this book?',
        choices: [
          { label: 'It goes to the holds shelf with its hold slip', correct: true },
          {
            label: 'Back on the regular shelf with its friends',
            correct: false,
            hint: 'That’s the trap! Shelving it normally means the waiting patron never gets their book.',
          },
          {
            label: 'Into the returns bin again',
            correct: false,
            hint: 'It’s already checked in. Now it needs its trip to the holds shelf.',
          },
        ],
        next: 'damaged',
      },
      {
        id: 'damaged',
        scene:
          'The last book has a torn page and a mysterious jam fingerprint. Nocturne raises an eyebrow.',
        prompt: 'Best next step?',
        choices: [
          { label: 'Flag it for repair/mending before reshelving', correct: true },
          {
            label: 'Shelve it and hope nobody notices',
            correct: false,
            hint: 'The next patron will notice. Flagging damage keeps the collection honest.',
          },
        ],
        next: null,
      },
    ],
  },
  {
    id: 'holds',
    title: 'Fidget’s Treasure Shelf',
    guideId: 'fidget',
    summary: 'Place a hold and reunite a patron with their book.',
    badge: 'Hold Whisperer',
    steps: [
      {
        id: 'place-hold',
        scene:
          '“The book they want is checked out!” Fidget the ferret is already bouncing. “Perfect. This is what holds are FOR.”',
        prompt: 'The patron wants the book when it returns. You…',
        choices: [
          { label: 'Place a hold on their account', correct: true },
          {
            label: 'Tell them to keep checking the shelf',
            correct: false,
            hint: 'Shelf-checking is a lottery. A hold puts them in the queue fairly.',
          },
        ],
        next: 'pickup',
      },
      {
        id: 'pickup',
        scene:
          'Days later the book arrives on the holds shelf with the patron’s name on the slip. They’ve just walked in.',
        prompt: 'Before handing it over, you…',
        choices: [
          { label: 'Check the slip name matches the patron, then check it out', correct: true },
          {
            label: 'Hand it over — they look trustworthy',
            correct: false,
            hint: 'Holds are personal. Matching the name protects the patron who waited.',
          },
        ],
        next: 'expired',
      },
      {
        id: 'expired',
        scene:
          'One hold has sat past its pickup window. Fidget sighs theatrically. “Even treasures must move on.”',
        prompt: 'What happens to an expired hold?',
        choices: [
          { label: 'It’s released — to the next patron in queue or back to the shelf', correct: true },
          {
            label: 'It stays forever, just in case',
            correct: false,
            hint: 'Forever-holds block everyone else. The pickup window keeps the queue moving.',
          },
        ],
        next: null,
      },
    ],
  },
  {
    id: 'patron-lookup',
    title: 'Fern Finds Everyone',
    guideId: 'fern',
    summary: 'Find a patron record from fuzzy details.',
    badge: 'Patron Pathfinder',
    steps: [
      {
        id: 'no-card',
        scene:
          '“I forgot my card,” the patron says. “It’s under… maybe my maiden name? Or my married name?” Fern the fox grins. “My favourite kind of puzzle.”',
        prompt: 'Where do you start the lookup?',
        choices: [
          { label: 'Search by name, trying the variations they mention', correct: true },
          {
            label: 'Say nothing can be done without the card',
            correct: false,
            hint: 'Cards get forgotten; records don’t. Name search exists for exactly this.',
          },
        ],
        next: 'verify',
      },
      {
        id: 'verify',
        scene:
          'Two similar names appear. One is your patron; the other is a stranger with a similar name.',
        prompt: 'How do you pick the right record?',
        choices: [
          { label: 'Verify a detail only they would know, like their address or phone', correct: true },
          {
            label: 'Pick the first one — close enough',
            correct: false,
            hint: 'Wrong-record checkouts are a privacy problem. One verifying detail prevents it.',
          },
        ],
        next: 'privacy',
      },
      {
        id: 'privacy',
        scene:
          'Record found and verified. The patron asks what their partner has checked out “while you’re in there.”',
        prompt: 'Your answer?',
        choices: [
          { label: 'Politely decline — borrowing records are private, even between partners', correct: true },
          {
            label: 'Take a quick peek and tell them',
            correct: false,
            hint: 'Library privacy is sacred. Each patron’s record belongs to that patron alone.',
          },
        ],
        next: null,
      },
    ],
  },
]

export const questById = (id: string): Quest => {
  const found = quests.find((q) => q.id === id)
  if (!found) throw new Error(`Unknown quest: ${id}`)
  return found
}
