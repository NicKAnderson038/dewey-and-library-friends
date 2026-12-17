// Ported from the library-training-app prototype (exported HTML is the
// source of truth). Character and quest content as typed data.
import type { Character, Quest } from '../lib/types'

export const characters: Character[] = [
  {
    id:"dewey", name:"Dewey", species:"Snowshoe cat", role:"Your main guide",
    voiceGender:"female", pitch:1.18, rate:1.0, questId:null,
    bio:[
      "Dewey is the Bluebell Library's official greeter, part-time bookmark, and full-time believer in new staff. Her snowy white paws earned her the snowshoe name — and, she insists, make her excellent at tiptoeing between the stacks without waking the napping readers.",
      "She narrates every quest, keeps the star jar topped up, and has never once judged anyone for clicking the wrong wizard. Her philosophy is simple: everybody was new once, and the system is much less scary with a friend beside you."
    ],
    favourite:"Warm spots on returned-book trolleys", motto:"“One paw at a time!”"
  },
  {
    id:"barnaby", name:"Professor Barnaby", species:"Polar bear", role:"Cataloguing & searching",
    voiceGender:"male", pitch:0.82, rate:0.94, questId:"cataloguing",
    bio:[
      "Professor Barnaby has catalogued everything from Arctic atlases to a cookbook written entirely in verse. Behind his round glasses lives a mind that can find any book ever shelved — including, famously, one that had been hiding inside another book since 1998.",
      "His great lesson: when a search comes up empty, the book is rarely missing — the question just needs asking a different way. Drop a word, try the author, check the spelling. Barnaby calls it 'thinking like a catalogue.'"
    ],
    favourite:"Frosty mornings and alphabetical order", motto:"“No results? Ask differently.”"
  },
  {
    id:"hazel", name:"Hazel", species:"Bushy-tailed tree squirrel", role:"Checking books out",
    voiceGender:"female", pitch:1.3, rate:1.06, questId:"checkout",
    bio:[
      "Hazel's tail is so bushy it has its own library card. She runs the checkout desk at squirrel speed, scanning cards and barcodes in a happy blur, and keeps an emergency acorn in the returns bin 'for morale.'",
      "She'll teach you her golden order — patron card first, then the books — and how to read the screen's little messages before the patron even asks."
    ],
    favourite:"Acorns, due-date stamps, speedy queues", motto:"“Card first, books second, smile always!”"
  },
  {
    id:"willow", name:"Willow", species:"Wolf", role:"Checking books in",
    voiceGender:"female", pitch:0.98, rate:0.97, questId:"checkin",
    bio:[
      "Willow leads the returns pack with a calm nose for trouble. She can sniff out a hold trap, a damaged spine, or a book from another branch before the scanner even beeps.",
      "Her check-in quest is all about the moment the system surprises you — because a returned book isn't always going back to the shelf. Sometimes it's going to someone who's been waiting for it."
    ],
    favourite:"Moonlit shelving and tidy trolleys", motto:"“Every return has a next chapter.”"
  },
  {
    id:"fidget", name:"Fidget", species:"Ferret", role:"Holds & reservations",
    voiceGender:"male", pitch:1.12, rate:1.1, questId:"holds",
    bio:[
      "Fidget the ferret can wriggle into any gap in the holds shelf and remembers exactly whose book is whose. He performs a small victory dance every time a hold arrives, which is often, because he places a lot of holds.",
      "He'll show you how to reserve a book that's out on loan, pick the right pickup branch, and explain the queue to a patron so they leave smiling instead of puzzled."
    ],
    favourite:"Tunnels, queues that move, victory dances", motto:"“Your book is coming — I'll save your place!”"
  },
  {
    id:"fern", name:"Fern", species:"Small fox", role:"Patron lookup",
    voiceGender:"female", pitch:1.08, rate:1.0, questId:"patrons",
    bio:[
      "Fern is small, russet, and unreasonably good at finding people in the system — even when they've lost their card, changed their name, or share a name with three other patrons.",
      "She's also the library's privacy guardian. Fern will teach you how to verify who someone is before sharing account details, and how to spot why a card is blocked without making the patron feel scolded."
    ],
    favourite:"Woodland walks and well-kept records", motto:"“Found you — safely.”"
  },
  {
    id:"miso", name:"Miso", species:"Black cat", role:"Alerts & surprises",
    voiceGender:"male", pitch:0.9, rate:0.96, questId:"checkin",
    bio:[
      "Miso appears wherever the system flashes an alert — usually sitting on the keyboard. His crescent-moon collar jingles whenever a book is on hold, a card is blocked, or something needs a second look.",
      "Don't fear the pop-ups, Miso says. An alert isn't the system scolding you; it's the system tapping you on the shoulder with useful news. Read it slowly, and it almost always tells you what to do next."
    ],
    favourite:"Midnight, moonlight, meaningful pop-ups", motto:"“Read the alert. It means well.”"
  }
];

export const quests: Quest[] = [
  {
    id:"cataloguing", title:"The Book That Wasn't There", skill:"Cataloguing search",
    blurb:"A patron asks for a book by title… and the catalogue says it doesn't exist. Professor Barnaby knows better.",
    guide:"barnaby", badge:"Catalogue Detective",
    recap:[
      "Start in the catalogue search wizard and search by title.",
      "No results usually means the question needs adjusting — not that the book is gone.",
      "Drop words like “The”, try keywords, the author, or the ISBN.",
      "Check the copy's status, branch, and shelf location before answering."
    ],
    steps:[
      {
        guide:"dewey", wizard:"Catalogue",
        narration:"Mr. Chen has just walked up to the desk, hopeful as anything. Professor Barnaby is already polishing his glasses — this is his favourite kind of puzzle.",
        patron:"Mr. Chen: “Hello! I'm looking for a book called The Clockwork Garden. My neighbour swears it's wonderful.”",
        screenTitle:"Where do we start?", screenSub:"Our friendly practice system has a wizard for each job. Pick the one for finding a book.",
        kind:"choice",
        options:[
          {icon:"🔎", label:"Catalogue Search wizard", sub:"Search for titles, authors and copies", correct:true},
          {icon:"📤", label:"Checkout wizard", sub:"Loan books to a patron", hint:"Checkout is for lending books we already have in hand. First, let's find out if this book exists — try the catalogue."},
          {icon:"🧑", label:"Patron wizard", sub:"Look up people's accounts", hint:"Mr. Chen's account is fine — it's the book we're hunting. The catalogue is the place for titles."}
        ],
        success:"Exactly. Catalogue first — that's where every book hunt begins."
      },
      {
        guide:"barnaby", wizard:"Catalogue",
        narration:"Now, a title search. Type the title exactly as Mr. Chen said it — or tap the suggestion to fill it in — then search.",
        screenTitle:"Search the catalogue", screenSub:"Search type: Title. Type the title the patron gave you.",
        kind:"input", inputLabel:"Search", inputPlaceholder:"Type a title…",
        inputChips:["The Clockwork Garden"], accept:["clockwork"],
        inputHint:"Try the title Mr. Chen mentioned: The Clockwork Garden.",
        success:"Searching… paws crossed, Mr. Chen."
      },
      {
        guide:"barnaby", wizard:"Catalogue",
        narration:"Oh dear. No results at all. Mr. Chen's face falls — but Barnaby is smiling. This happens every single day, and it almost never means the book doesn't exist.",
        patron:"Mr. Chen: “Oh. Maybe my neighbour imagined it…”",
        screenTitle:"No results found", screenSub:"The catalogue found nothing for that exact title.",
        alertCard:"⚠️ <b>0 titles found</b> for “The Clockwork Garden”. Exact-title searches are picky: one different word — a plural, a missing “The”, a subtitle — and the book hides.",
        kind:"choice",
        options:[
          {icon:"🪄", label:"Search keywords: clockwork garden", sub:"Drop “The” and let the catalogue match the key words anywhere in the title", correct:true},
          {icon:"🙅", label:"Tell Mr. Chen the book doesn't exist", sub:"Close the search and send him home", hint:"Not yet! A failed exact search is just the first try. Barnaby's rule: ask the question a different way before giving up."},
          {icon:"🔁", label:"Run the exact same search again", sub:"Maybe it works this time", hint:"The catalogue will give the same answer, bless it. Change something: fewer words, keywords instead of exact title."}
        ],
        success:"That's the trick. Keywords forgive a lot — plurals, subtitles, and stray “The”s."
      },
      {
        guide:"barnaby", wizard:"Catalogue",
        narration:"Look at that — results! Three similar titles. Which one is Mr. Chen's book? Read carefully; catalogues love near-matches.",
        screenTitle:"3 titles found for: clockwork garden",
        screenCard:
          "<div class='row'><span>📗 <b>Clockwork Gardens</b> — a novel by Elena Marlowe</span><span>2019</span></div>"+
          "<div class='row'><span>🌱 <b>Clockwork Gardening</b> — timers &amp; tools for busy growers</span><span>2021</span></div>"+
          "<div class='row'><span>🕰️ <b>The Garden Clock</b> — a picture book</span><span>2015</span></div>",
        kind:"choice",
        options:[
          {icon:"📗", label:"Clockwork Gardens by Elena Marlowe", sub:"A novel — the title is plural, which is why the exact search missed it", correct:true},
          {icon:"🌱", label:"Clockwork Gardening", sub:"A gardening how-to book", hint:"Close words, wrong book — that's about garden timers. Mr. Chen's neighbour recommended a story, remember?"},
          {icon:"🕰️", label:"The Garden Clock", sub:"A children's picture book", hint:"Sweet book, but it's a picture book with the words swapped round. Look for the novel."}
        ],
        success:"There it is! “Gardens”, plural. One little letter hid the whole book."
      },
      {
        guide:"dewey", wizard:"Catalogue",
        narration:"We found the title. Before we send Mr. Chen off, check the copy itself: is it here, is it available, and where does it live?",
        patron:"Mr. Chen: “That's the one! Is it in?”",
        screenTitle:"Clockwork Gardens — Elena Marlowe",
        screenCard:
          "<div class='row'><span class='k'>Status</span><span>✅ Available</span></div>"+
          "<div class='row'><span class='k'>Branch</span><span>Bluebell Library (this one!)</span></div>"+
          "<div class='row'><span class='k'>Shelf</span><span>Fiction, 2nd floor</span></div>"+
          "<div class='row'><span class='k'>Call number</span><span>FIC MAR</span></div>",
        kind:"choice",
        options:[
          {icon:"🧭", label:"Tell him: Fiction, 2nd floor, FIC MAR — and offer to point the way", sub:"Status, branch and shelf all checked", correct:true},
          {icon:"🤷", label:"Say “We have it somewhere” and wave vaguely", sub:"He'll find it eventually", hint:"He might wander forever. The screen just gave us the floor and call number — share the good news properly!"},
          {icon:"📦", label:"Place a hold and tell him to wait a week", sub:"Just to be safe", hint:"No need — a copy is sitting available on our own shelf. Holds are for books that are out or elsewhere."}
        ],
        success:"Mr. Chen is off to the second floor, beaming. The book existed all along."
      },
      {
        guide:"barnaby", wizard:"Catalogue",
        narration:"One last Barnaby wisdom to tuck in your pocket. If keywords hadn't worked, what else could we have tried?",
        screenTitle:"Barnaby's backup plans",
        kind:"choice",
        options:[
          {icon:"✍️", label:"Search by author, check spelling, or try the ISBN", sub:"Different doors into the same catalogue", correct:true},
          {icon:"🚪", label:"Nothing — one failed search ends the hunt", sub:"The catalogue has spoken", hint:"Never! Author, spelling, ISBN, even searching the other branches — there are always more doors."},
          {icon:"📣", label:"Shout the title across the library", sub:"Someone might be holding it", hint:"Tempting, and Miso approves, but the author search is quieter and works better."}
        ],
        success:"Precisely. Title, keywords, author, ISBN — a good searcher tries them all."
      }
    ]
  },
  {
    id:"checkout", title:"Hazel's Speedy Checkout", skill:"Check-out",
    blurb:"Sam has two books, one card, and a bus to catch. Hazel will show you the golden order.",
    guide:"hazel", badge:"Checkout Champion",
    recap:[
      "Open the checkout wizard and scan the patron's card first.",
      "Glance at the account messages before scanning books.",
      "Scan each item barcode and watch it appear on the loan list.",
      "Tell the patron the due date — and offer a receipt."
    ],
    steps:[
      {
        guide:"dewey", wizard:"Checkout",
        narration:"Sam has just plonked two books on the desk and is doing the universal 'my bus comes in six minutes' dance. Hazel's tail is already wagging.",
        patron:"Sam: “Just these two, please — quick as you can!”",
        screenTitle:"Which wizard?", screenSub:"Sam wants to borrow these books.",
        kind:"choice",
        options:[
          {icon:"📤", label:"Checkout wizard", sub:"Loan items to a patron", correct:true},
          {icon:"📥", label:"Check-in wizard", sub:"Return items to the library", hint:"Check-in is for books coming back. Sam's books are heading out the door — that's checkout."},
          {icon:"🔎", label:"Catalogue Search wizard", sub:"Find titles and copies", hint:"We already have the books in hand. No searching needed — straight to checkout."}
        ],
        success:"Checkout wizard open. Hazel is bouncing."
      },
      {
        guide:"hazel", wizard:"Checkout",
        narration:"Golden rule time! In checkout, what do we scan first — Sam's card, or the books?",
        screenTitle:"Checkout", screenSub:"The system is waiting for the first scan.",
        screenCard:"<div class='row'><span class='k'>Patron</span><span>— waiting —</span></div><div class='row'><span class='k'>Items</span><span>none yet</span></div>",
        kind:"choice",
        options:[
          {icon:"💳", label:"Scan Sam's library card first", sub:"So the system knows whose account the books go on", correct:true},
          {icon:"📚", label:"Scan the books first", sub:"Get them out of the way", hint:"If you scan books with no patron loaded, the system has nowhere to put them and will complain. Card first, always."},
          {icon:"🚌", label:"Wave Sam through — the bus!", sub:"Sort it out later", hint:"Kind, but the books would still show as on the shelf. Six minutes is plenty — card first!"},
        ],
        success:"Card first! The system now knows exactly whose books these are."
      },
      {
        guide:"hazel", wizard:"Checkout",
        narration:"Sam's account loaded. Before scanning books, take a breath and read the screen. Anything we should notice?",
        screenTitle:"Sam Okafor — account loaded",
        screenCard:
          "<div class='row'><span class='k'>Card status</span><span>✅ Active</span></div>"+
          "<div class='row'><span class='k'>Items already out</span><span>3</span></div>"+
          "<div class='row'><span class='k'>Messages</span><span>None — all clear!</span></div>",
        kind:"choice",
        options:[
          {icon:"✅", label:"All clear — start scanning the books", sub:"Active card, no blocks or messages", correct:true},
          {icon:"🚫", label:"Refuse the loan, just in case", sub:"Better safe than sorry", hint:"Sam's account is perfectly healthy. A quick glance is all it takes — then carry on."},
          {icon:"💸", label:"Ask Sam about fines", sub:"There must be some", hint:"The screen says no messages at all. Trust the readout — no fines to mention."}
        ],
        success:"That two-second glance saves so many surprises later."
      },
      {
        guide:"hazel", wizard:"Checkout",
        narration:"Now the fun part. Scan each book's barcode and watch them land on Sam's loan list, one by one.",
        screenTitle:"Scan items", screenSub:"Two books on the desk: a mystery novel and a cookbook.",
        kind:"choice",
        options:[
          {icon:"📷", label:"Scan both barcodes and check both titles appear", sub:"Mystery novel ✓ · Cookbook ✓", correct:true},
          {icon:"📷", label:"Scan one book twice", sub:"Two beeps is two beeps", hint:"The system would just see the same book twice — and the cookbook would never be loaned. One scan per book, and check the titles."},
          {icon:"✋", label:"Type the titles from memory", sub:"You read them on the covers", hint:"Barcodes are faster and exact. Typing invites typos — and Sam's bus is coming!"}
        ],
        success:"Beep, beep — both titles on the list. Beautiful."
      },
      {
        guide:"dewey", wizard:"Checkout",
        narration:"The system has set the due date. Sam is gathering the books. What's the finishing touch?",
        screenTitle:"Loan complete",
        screenCard:
          "<div class='row'><span>📕 The Night Train Mystery</span><span>due in 3 weeks</span></div>"+
          "<div class='row'><span>🍲 Soups for Every Season</span><span>due in 3 weeks</span></div>",
        kind:"choice",
        options:[
          {icon:"🧾", label:"Tell Sam the due date and offer a receipt", sub:"“Both due in three weeks — want the receipt?”", correct:true},
          {icon:"🤫", label:"Say nothing — due dates are a surprise", sub:"Keeps life exciting", hint:"Sam deserves to know! A quick “due in three weeks” prevents overdue tears later."},
          {icon:"📅", label:"Invent a due date that sounds nice", sub:"Next Tuesday-ish?", hint:"The system already chose the real date. Always pass on what the screen says."}
        ],
        success:"Sam catches the bus with books, due date, and a smile. Hazel does a lap of the desk."
      }
    ]
  },
  {
    id:"checkin", title:"The Hold Trap", skill:"Check-in",
    blurb:"A stack of returns, one sneaky alert, and Miso the black cat sitting on the keyboard. Willow leads the pack.",
    guide:"willow", badge:"Hold Whisperer",
    recap:[
      "Check in each item and watch the screen after every scan.",
      "A hold alert means the book goes to the holds shelf — not back to its shelf.",
      "Print the hold slip so the waiting patron gets notified.",
      "Check condition as you go and sort into the right piles."
    ],
    steps:[
      {
        guide:"dewey", wizard:"Check-in",
        narration:"The returns trolley is full and Willow is doing her rounds. Somewhere in this stack, Miso's collar is jingling — which means an alert is coming.",
        patron:"A patron drops off four books: “Returning these, thanks!”",
        screenTitle:"Which wizard?", screenSub:"Books are coming back to the library.",
        kind:"choice",
        options:[
          {icon:"📥", label:"Check-in wizard", sub:"Return items and clear them from accounts", correct:true},
          {icon:"📤", label:"Checkout wizard", sub:"Loan items out", hint:"These books are coming home, not leaving. Check-in is the homecoming wizard."},
          {icon:"📌", label:"Holds wizard", sub:"Reserve books for patrons", hint:"Holds might feature soon — Miso is jingling — but first these returns need checking in."}
        ],
        success:"Check-in wizard open. Let the beeping begin."
      },
      {
        guide:"willow", wizard:"Check-in",
        narration:"Scan each book and glance at the screen after every beep. The first two go smoothly… and then the third book makes the system sit up.",
        screenTitle:"Checking in…",
        screenCard:
          "<div class='row'><span>📘 Gardening Basics</span><span>✅ returned → reshelve</span></div>"+
          "<div class='row'><span>📙 Space Explorers</span><span>✅ returned → reshelve</span></div>"+
          "<div class='row'><span>📕 Clockwork Gardens</span><span>⏳ scanning…</span></div>",
        kind:"choice",
        options:[
          {icon:"📷", label:"Scan it and read whatever the screen says", sub:"Every scan gets a glance", correct:true},
          {icon:"🙈", label:"Scan the whole stack without looking", sub:"Speed is everything", hint:"That's how hold traps get missed. Willow's rule: beep, glance, beep, glance."},
          {icon:"📚", label:"Skip it and shelve it directly", sub:"It looks fine", hint:"Unscanned, it still shows as out on someone's account. Always scan first."}
        ],
        success:"Beep — and there it is. Miso was right."
      },
      {
        guide:"miso", wizard:"Check-in",
        narration:"An alert! Don't fear it — read it slowly. It nearly always tells you exactly what to do next.",
        screenTitle:"Alert on screen",
        alertCard:"🐾 <b>HOLD:</b> “Clockwork Gardens” is on hold for <b>Priya N.</b> — please route to the <b>holds shelf</b> and print the hold slip. Do not reshelve.",
        kind:"choice",
        options:[
          {icon:"📌", label:"Put it on the holds shelf for Priya and print the slip", sub:"Exactly what the alert asks", correct:true},
          {icon:"📚", label:"Reshelve it with the other fiction", sub:"It belongs in Fiction, after all", hint:"That's the trap! Priya has been waiting for this copy. If it goes back to Fiction, she'll never get her notice."},
          {icon:"🗑️", label:"Dismiss the alert and move on", sub:"Alerts are just noise", hint:"This alert is the whole point — someone is waiting. Miso jingles for a reason."}
        ],
        success:"Priya's book is safe on the holds shelf, slip printed. She'll get her notice today."
      },
      {
        guide:"willow", wizard:"Check-in",
        narration:"One book left — and its cover is hanging by a thread, with a mysterious jam thumbprint on page forty. What does the pack do?",
        patron:"The last book: a picture book, well-loved and slightly sticky.",
        screenTitle:"Checking in the last book",
        kind:"choice",
        options:[
          {icon:"🩹", label:"Check it in, then set it aside with a damage note for repair", sub:"Returned properly, flagged kindly", correct:true},
          {icon:"📚", label:"Shelve it as normal", sub:"Jam adds character", hint:"The next family deserves a book that opens. Flag it for repair — that's part of check-in."},
          {icon:"😤", label:"Refuse the return and scold the patron", sub:"Jam! In a library!", hint:"Accidents happen, especially with picture books. Check it in, note the damage, keep it friendly."}
        ],
        success:"Checked in and flagged for the repair basket. Willow approves."
      },
      {
        guide:"dewey", wizard:"Check-in",
        narration:"Stack sorted: two to reshelve, one to the holds shelf, one to repairs. How do we finish?",
        screenTitle:"Check-in complete",
        screenCard:
          "<div class='row'><span>📚 Reshelve pile</span><span>2 books</span></div>"+
          "<div class='row'><span>📌 Holds shelf</span><span>1 book + slip</span></div>"+
          "<div class='row'><span>🩹 Repair basket</span><span>1 book + note</span></div>",
        kind:"choice",
        options:[
          {icon:"🧺", label:"Sort each book into its pile and clear the screen for the next patron", sub:"Tidy desk, tidy system", correct:true},
          {icon:"🌀", label:"Leave everything in one heap", sub:"Future-you can sort it", hint:"Future-you sends their regards — and asks you to sort it now, while you remember which is which."},
          {icon:"🔒", label:"Log out and go home", sub:"Job done-ish", hint:"Nearly! Sort the piles first, then the desk is truly done."}
        ],
        success:"Every book in its right place. The trolley is empty and Miso has claimed it for a nap."
      }
    ]
  },
  {
    id:"holds", title:"Fidget Saves Your Place", skill:"Holds",
    blurb:"The book Priya wants is out on loan. Fidget the ferret will show you how to reserve it properly.",
    guide:"fidget", badge:"Queue Keeper",
    recap:[
      "Find the title in the catalogue first, then place the hold from the record.",
      "Attach the hold to the right patron and the right pickup branch.",
      "Explain the queue position and how they'll be notified.",
      "When it arrives, it waits on the holds shelf — check the pickup window."
    ],
    steps:[
      {
        guide:"dewey", wizard:"Holds",
        narration:"Priya is at the desk, and the book she wants is out with another reader. Fidget is already doing his warm-up wriggles.",
        patron:"Priya: “The new Rivers novel is out, isn't it? Can I reserve it?”",
        screenTitle:"Where do we start?", screenSub:"Priya wants a book that's currently on loan.",
        kind:"choice",
        options:[
          {icon:"🔎", label:"Find the title in the catalogue first", sub:"Holds start from the book's record", correct:true},
          {icon:"📤", label:"Open checkout and scan Priya's card", sub:"Loan her the book", hint:"We can't loan a book that isn't here. Find the title first — then we can reserve her place in line."},
          {icon:"📝", label:"Write her name on a sticky note", sub:"Stick it to the desk", hint:"Sticky notes fall off; system holds don't. Let's put Priya in the real queue."}
        ],
        success:"Title found: “The Rivers Between Us” — out on loan, due back next week."
      },
      {
        guide:"fidget", wizard:"Holds",
        narration:"Now place the hold from the book's record. The system will ask whose hold it is — whose card do we use?",
        screenTitle:"Place hold — The Rivers Between Us",
        screenCard:"<div class='row'><span class='k'>Status</span><span>📕 On loan (due next week)</span></div><div class='row'><span class='k'>Holds queue</span><span>2 people waiting</span></div>",
        kind:"choice",
        options:[
          {icon:"💳", label:"Scan Priya's card so the hold is attached to her account", sub:"Her hold, her notice, her book", correct:true},
          {icon:"🐾", label:"Use the staff card — quicker", sub:"You'll remember it's Priya's", hint:"Then the notice goes to staff, not Priya. Holds must live on the patron's own account."},
          {icon:"👥", label:"Attach it to the last patron you served", sub:"They're already on screen", hint:"That would give Priya's book to a stranger. Always confirm the patron on screen is the person in front of you."}
        ],
        success:"Priya's account attached. Fidget is vibrating with excitement."
      },
      {
        guide:"fidget", wizard:"Holds",
        narration:"The system asks where Priya wants to collect the book. She's standing in Bluebell Library — but always ask, don't assume.",
        patron:"Priya: “Here at Bluebell, please — it's on my way home.”",
        screenTitle:"Choose pickup branch",
        kind:"choice",
        options:[
          {icon:"🏛️", label:"Bluebell Library — the branch Priya chose", sub:"Confirmed with the patron", correct:true},
          {icon:"🌲", label:"Pinewood Branch across town", sub:"It has a nicer car park", hint:"Priya asked for Bluebell. The book goes where the patron will actually be."},
          {icon:"🏠", label:"Post it to her house", sub:"Extra helpful", hint:"Holds are collected from a branch shelf, not posted. Bluebell it is."}
        ],
        success:"Pickup set to Bluebell. Nearly there!"
      },
      {
        guide:"dewey", wizard:"Holds",
        narration:"Hold placed! Priya is third in the queue. What do we tell her so she leaves knowing exactly what happens next?",
        screenTitle:"Hold confirmed",
        screenCard:
          "<div class='row'><span class='k'>Patron</span><span>Priya N.</span></div>"+
          "<div class='row'><span class='k'>Queue position</span><span>3rd in line</span></div>"+
          "<div class='row'><span class='k'>Pickup</span><span>Bluebell Library holds shelf</span></div>",
        kind:"choice",
        options:[
          {icon:"💬", label:"“You're third in line. We'll email you when it arrives, and it'll wait on the holds shelf for you.”", sub:"Queue, notice, and pickup — all explained", correct:true},
          {icon:"🤐", label:"“Done.” (and nothing more)", sub:"Brevity is a virtue", hint:"Priya will wonder if it worked, when to come, and how she'll know. Thirty seconds of explanation saves a return trip."},
          {icon:"🔮", label:"“It'll definitely be here tomorrow.”", sub:"Confidence!", hint:"Two people are ahead of her and the book is still out. Never promise a date the queue can't keep."}
        ],
        success:"Priya leaves happy and informed. Fidget performs the victory dance."
      },
      {
        guide:"fidget", wizard:"Holds",
        narration:"Fast-forward a week: the book comes back, the hold alert pops up at check-in, and Priya gets her email. Where does the book wait for her?",
        screenTitle:"The book has arrived!",
        kind:"choice",
        options:[
          {icon:"📌", label:"On the holds shelf with Priya's slip, for the pickup window", sub:"Then back to the queue if uncollected", correct:true},
          {icon:"📚", label:"Back on the fiction shelf", sub:"First come, first served", hint:"Priya waited her turn — the holds shelf keeps it safe for her during the pickup window."},
          {icon:"🗄️", label:"In a drawer under the desk", sub:"Safe and secret", hint:"Too secret — nobody would find it, including Priya. Holds shelf, with the slip showing."}
        ],
        success:"Exactly. And that, says Fidget, is the whole beautiful circle of holds."
      }
    ]
  },
  {
    id:"patrons", title:"Fern Finds the Right Record", skill:"Patron lookup",
    blurb:"A lost card, two patrons with the same name, and a blocked account. Fern the fox keeps it safe and kind.",
    guide:"fern", badge:"Privacy Guardian",
    recap:[
      "Search patrons by name, then verify identity before sharing details.",
      "Same names happen — use a second detail to pick the right record.",
      "Read the block reason on screen and explain it gently.",
      "Never read sensitive details aloud at a busy desk."
    ],
    steps:[
      {
        guide:"dewey", wizard:"Patrons",
        narration:"A patron has arrived without their card — it happens to the best of us. Fern's ears are up; this is her specialty.",
        patron:"“I've lost my card. My name is Jay Patel — can you still help me?”",
        screenTitle:"Which wizard?", screenSub:"We need to find Jay's account without a card to scan.",
        kind:"choice",
        options:[
          {icon:"🧑", label:"Patron Search wizard", sub:"Find accounts by name and details", correct:true},
          {icon:"📤", label:"Checkout wizard", sub:"Loan books out", hint:"Checkout needs a card or a loaded account. First, let's find Jay in Patron Search."},
          {icon:"🔎", label:"Catalogue Search wizard", sub:"Find books", hint:"The catalogue knows books, not people. Patron Search is Fern's burrow."}
        ],
        success:"Patron Search open. Let's find Jay."
      },
      {
        guide:"fern", wizard:"Patrons",
        narration:"Search by name — type it in, or tap the suggestion. Then we'll see what the system gives us.",
        screenTitle:"Search patrons", screenSub:"Search type: Name.",
        kind:"input", inputLabel:"Search", inputPlaceholder:"Type a name…",
        inputChips:["Jay Patel"], accept:["patel","jay"],
        inputHint:"Try the name Jay gave us: Jay Patel.",
        success:"Searching… ah. Interesting."
      },
      {
        guide:"fern", wizard:"Patrons",
        narration:"Two Jay Patels! This is exactly why we never just click the first record. We need one more detail to be sure — and we ask for it kindly, without reading anyone's details aloud.",
        screenTitle:"2 patrons found",
        screenCard:
          "<div class='row'><span>🧑 <b>Jay Patel</b> — card ending 4417</span><span>joined 2019</span></div>"+
          "<div class='row'><span>🧑 <b>Jay Patel</b> — card ending 9023</span><span>joined 2023</span></div>",
        kind:"choice",
        options:[
          {icon:"🪪", label:"Ask Jay to confirm a detail — address or phone — and match it quietly", sub:"Verify first, then open the right record", correct:true},
          {icon:"🎲", label:"Pick the first Jay Patel", sub:"50/50, good odds", hint:"The wrong record means the wrong person's loans and details. One quiet question settles it safely."},
          {icon:"📣", label:"Read both addresses aloud and ask which is his", sub:"Efficient!", hint:"That shares a stranger's address with the whole queue. Ask Jay to tell you, then match it on screen."}
        ],
        success:"Jay confirms his street, it matches card ending 9023 — that's our Jay."
      },
      {
        guide:"fern", wizard:"Patrons",
        narration:"Jay's record is open — but there's a block on the account. Read the reason before saying anything, then explain it gently.",
        patron:"Jay: “Can I borrow this today?”",
        screenTitle:"Jay Patel — card ending 9023",
        alertCard:"⚠️ <b>Card expired</b> last month. Renewal is free — confirm address and contact details to reactivate.",
        kind:"choice",
        options:[
          {icon:"💬", label:"“Your card just needs its free renewal — let me confirm your details and we'll reactivate it.”", sub:"Clear, kind, and exactly what the screen says", correct:true},
          {icon:"🚫", label:"“You're blocked. Next!”", sub:"Firm but fair", hint:"It's only an expired card — a two-minute fix. Fern says: explain the reason, offer the remedy."},
          {icon:"💸", label:"“You owe a large fine.”", sub:"Probably", hint:"The screen says expired card, nothing about fines. Always go by the actual message."}
        ],
        success:"Details confirmed, card renewed, block lifted. Jay is borrowing again."
      },
      {
        guide:"dewey", wizard:"Patrons",
        narration:"Last step: Jay still needs a physical card for next time. What's the finishing touch?",
        patron:"Jay: “Thank you! What about my lost card?”",
        screenTitle:"Account active again",
        kind:"choice",
        options:[
          {icon:"💳", label:"Issue a replacement card and cancel the lost one", sub:"So the old card can't be used by anyone else", correct:true},
          {icon:"🤞", label:"Tell him to keep looking for the old card", sub:"It'll turn up", hint:"Meanwhile the lost card is still live on his account. Replace it and cancel the old number — safer for Jay."},
          {icon:"📝", label:"Write his barcode on a sticky note", sub:"Good enough", hint:"Sticky notes are Fidget's nemesis. A proper replacement card, old one cancelled — that's the job done."}
        ],
        success:"New card issued, old one cancelled, Jay fully restored. Fern does a tiny fox bow."
      }
    ]
  }
];

/* ================= animated SVG critters ================= */
