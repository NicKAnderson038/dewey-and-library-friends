// @ts-nocheck -- lost-card boss challenge data/step builder ported from the
// prototype; public surface typed via ./types.
import { esc, shuffled } from './builders'
import type { ChallengeScenario, ChallengeStep } from './types'

export const CHALLENGE_SCENARIOS: ChallengeScenario[] = [
  {
    id:"maya-glass-orchards",
    guest:"Maya Chen", nearGuest:"Maya Cheng",
    dob:"14 March 1991", nearDob:"2 November 1988",
    street:"Willow Lane", nearStreet:"Harbour Road",
    cardEnding:"4417", nearCardEnding:"9023",
    acceptName:["chen","maya"],
    spokenTitle:"The Glass Orchard", actualTitle:"The Glass Orchards",
    author:"June Hartley", keywordSearch:"glass orchards",
    acceptTitle:["glass orchard","orchard"],
    decoys:[
      {icon:"🔥", title:"Glassblowing for Beginners", note:"A craft manual by Tom Reyes"},
      {icon:"🍎", title:"The Orchard Keeper's Almanac", note:"A gardening yearbook"}
    ],
    copies:"3 copies — all on loan", queueWord:"2nd", queueAhead:"1 person ahead of you",
    pickup:"Bluebell Library", specificCopy:"the copy due back at Pinewood in three weeks"
  },
  {
    id:"omar-small-rivers",
    guest:"Omar Haddad", nearGuest:"Omar Haddad",
    dob:"7 June 1985", nearDob:"19 January 1993",
    street:"Cedar Avenue", nearStreet:"Mill Street",
    cardEnding:"1180", nearCardEnding:"7754",
    acceptName:["haddad","omar"],
    spokenTitle:"Maps for Small Rivers", actualTitle:"A Map of Small Rivers",
    author:"Theo Bennett", keywordSearch:"small rivers",
    acceptTitle:["small river","rivers"],
    decoys:[
      {icon:"🗺️", title:"Maps of the Great Rivers", note:"An atlas of world rivers"},
      {icon:"🚣", title:"Small Boats, Big Rivers", note:"A kayaking memoir"}
    ],
    copies:"2 copies — both on loan", queueWord:"3rd", queueAhead:"2 people ahead of you",
    pickup:"Pinewood Branch", specificCopy:"the copy due back at Bluebell next month"
  },
  {
    id:"grace-salt-roads",
    guest:"Grace O'Malley", nearGuest:"Grace O'Mally",
    dob:"23 September 1979", nearDob:"5 May 1990",
    street:"Seagull Terrace", nearStreet:"Station Road",
    cardEnding:"6602", nearCardEnding:"3319",
    acceptName:["malley","grace"],
    spokenTitle:"The Salt Road Cookbook", actualTitle:"Salt Roads: A Cookbook",
    author:"Rosa Delgado", keywordSearch:"salt roads cookbook",
    acceptTitle:["salt road","salt"],
    decoys:[
      {icon:"🧂", title:"Salt: A Kitchen Staple", note:"A short history of seasoning"},
      {icon:"🛣️", title:"Roads Less Travelled", note:"A travel essay collection"}
    ],
    copies:"4 copies — all on loan", queueWord:"2nd", queueAhead:"1 person ahead of you",
    pickup:"Bluebell Library", specificCopy:"the copy due back at Riverside in a fortnight"
  },
  {
    id:"kenji-mending-bicycles",
    guest:"Kenji Sato", nearGuest:"Kenji Saito",
    dob:"11 February 1996", nearDob:"30 August 1982",
    street:"Maple Close", nearStreet:"Church Lane",
    cardEnding:"2048", nearCardEnding:"5510",
    acceptName:["sato","kenji"],
    spokenTitle:"How to Mend a Bicycle", actualTitle:"Mending Bicycles: A Practical Guide",
    author:"Pat Quinn", keywordSearch:"mending bicycles",
    acceptTitle:["mend","bicycle"],
    decoys:[
      {icon:"🚲", title:"The Bicycle Thief's Daughter", note:"A novel by Ana Ruiz"},
      {icon:"🏁", title:"Racing Bicycles of the 1970s", note:"A photography book"}
    ],
    copies:"2 copies — one on loan, one at another branch", queueWord:"1st", queueAhead:"nobody ahead of you",
    pickup:"Riverside Branch", specificCopy:"the copy currently at Pinewood"
  },
  {
    id:"fatima-beekeeper",
    guest:"Fatima Noor", nearGuest:"Fatima Nour",
    dob:"18 April 1988", nearDob:"9 December 1975",
    street:"Jasmine Court", nearStreet:"High Street",
    cardEnding:"8831", nearCardEnding:"1276",
    acceptName:["noor","fatima"],
    spokenTitle:"The Beekeeper's Winter", actualTitle:"A Beekeeper's Winter Journal",
    author:"Miriam Cole", keywordSearch:"beekeeper winter journal",
    acceptTitle:["beekeeper","winter"],
    decoys:[
      {icon:"🐝", title:"Beekeeping in Spring", note:"A seasonal handbook"},
      {icon:"❄️", title:"Winter Journals of the North", note:"Arctic expedition diaries"}
    ],
    copies:"3 copies — all on loan", queueWord:"4th", queueAhead:"3 people ahead of you",
    pickup:"Bluebell Library", specificCopy:"the copy due back at Riverside next month"
  },
  {
    id:"lucas-valleys",
    guest:"Lucas Meyer", nearGuest:"Lukas Meyer",
    dob:"27 July 2001", nearDob:"15 October 1994",
    street:"Birchwood Drive", nearStreet:"Elm Grove",
    cardEnding:"3095", nearCardEnding:"6640",
    acceptName:["meyer","lucas"],
    spokenTitle:"Stars Over the Valley", actualTitle:"Stars Over the Valleys",
    author:"Helen Brooks", keywordSearch:"stars over the valleys",
    acceptTitle:["stars over","valley"],
    decoys:[
      {icon:"⭐", title:"Stars Over the City", note:"An astronomy guide"},
      {icon:"🏔️", title:"Valleys of the World", note:"A geography atlas"}
    ],
    copies:"5 copies — all on loan", queueWord:"3rd", queueAhead:"2 people ahead of you",
    pickup:"Pinewood Branch", specificCopy:"the copy due back at Bluebell in three weeks"
  }
];
export const CHALLENGE_BRANCHES: string[] = ["Bluebell Library","Pinewood Branch","Riverside Branch"];



function shuffledOptions(options){
  return shuffled(options);
}

export function buildChallengeSteps(s: ChallengeScenario): ChallengeStep[] {
  var first = s.guest.split(" ")[0];
  return [
    {
      id:"wizard-patrons", guide:"fern", wizard:"Patrons", activeWizard:null, kind:"wizard",
      phase:"1 · Find them",
      narration:"A guest has arrived without their library card — it's lost — and they'd like a book reserved. No card to scan, so we start by finding their record. Which wizard looks after people's accounts?",
      patron:s.guest+": “I've lost my library card. My name is "+s.guest+" — can you still help me reserve a book?”",
      screenTitle:"Desk ready", screenSub:"No card to scan. We need "+s.guest+"'s patron record first.",
      screenCard:"<div class='row'><span class='k'>Guest</span><span>"+esc(s.guest)+"</span></div>"+
        "<div class='row'><span class='k'>Library card</span><span>🪪 lost</span></div>"+
        "<div class='row'><span class='k'>Request</span><span>reserve “"+esc(s.spokenTitle)+"”</span></div>",
      hint:"People live in the Patrons wizard — tap Patrons at the top of the practice system. The catalogue knows books, not guests.",
      success:"Patrons wizard open. Fern's ears are up — this is her specialty."
    },
    {
      id:"search-name", guide:"fern", wizard:"Patrons", kind:"input",
      phase:"1 · Find them",
      narration:"Search the patron records by name, just as "+first+" gave it. Type it in — or tap the suggestion to fill it — then search.",
      screenTitle:"Search patron records", screenSub:"Search type: Name. No card barcode needed.",
      inputLabel:"🔎 Search", inputPlaceholder:"Type the guest's name…",
      inputChips:[s.guest], accept:s.acceptName,
      inputHint:"Try the name the guest just gave you: "+s.guest+".",
      hint:"Type "+s.guest+" into the name search, then press Search.",
      success:"Searching… ah. Interesting — look closely at what came back."
    },
    {
      id:"verify-ask", guide:"fern", wizard:"Patrons", kind:"choice",
      phase:"1 · Find them",
      narration:"Two very similar records! This is exactly why we never just open the first one. Before opening anything, what do we do?",
      screenTitle:"2 patron records found",
      screenCard:"<div class='row'><span>🧑 <b>"+esc(s.guest)+"</b> — card ending "+esc(s.cardEnding)+"</span></div>"+
        "<div class='row'><span>🧑 <b>"+esc(s.nearGuest)+"</b> — card ending "+esc(s.nearCardEnding)+"</span></div>",
      options:shuffledOptions([
        {icon:"🪪", label:"Ask "+first+" to confirm a detail — date of birth or street — and match it quietly", sub:"Verify first, then open the right record", correct:true},
        {icon:"🎲", label:"Open the first record", sub:"It looks close enough", hint:"Close isn't certain. The wrong record means the wrong person's loans, holds and details. One quiet question settles it safely."},
        {icon:"📣", label:"Read both records' details aloud and ask which is theirs", sub:"Efficient!", hint:"That shares a stranger's details with the whole queue. Ask "+first+" to tell you, then match it on screen — never the other way round."}
      ]),
      hint:"Verify before opening: ask for a date of birth or street, and match what they say against the records.",
      success:"Exactly. "+first+" is happy to confirm — listen carefully."
    },
    {
      id:"verify-match", guide:"fern", wizard:"Patrons", kind:"choice",
      phase:"1 · Find them",
      narration:first+" has told us their details. Match them quietly against the two records and open the right one.",
      patron:s.guest+": “My date of birth is "+s.dob+", and I live on "+s.street+".”",
      screenTitle:"Which record is "+first+"'s?",
      options:shuffledOptions([
        {icon:"🧑", label:s.guest+" — card ending "+s.cardEnding, sub:"Born "+s.dob+" · "+s.street, correct:true},
        {icon:"🧑", label:s.nearGuest+" — card ending "+s.nearCardEnding, sub:"Born "+s.nearDob+" · "+s.nearStreet,
          hint:"That record's date of birth and street don't match what "+first+" just told us. Compare both details, then pick the matching record."}
      ]),
      hint:"Match both details "+first+" gave us — "+s.dob+" and "+s.street+" — to the same record.",
      success:"That's our guest — identity verified, right record open. Fern does a tiny fox bow."
    },
    {
      id:"lost-card", guide:"fern", wizard:"Patrons", kind:"choice",
      phase:"2 · Block the card",
      narration:"The record is open and the lost card is still showing as active. Before anything else, what do we do about that card?",
      patron:s.guest+": “I think I left it on a bus. Nobody else can use it, can they?”",
      screenTitle:s.guest+" — record open",
      alertCard:"⚠️ <b>Card ending "+esc(s.cardEnding)+" is still active.</b> Until it's reported lost, anyone holding it could borrow on this account.",
      options:shuffledOptions([
        {icon:"🚫", label:"Report the card lost and block the old barcode", sub:"So the lost card can't be used by anyone else", correct:true},
        {icon:"🤞", label:"Leave it active — it might turn up", sub:"No fuss for now", hint:"Meanwhile the lost card is live on "+first+"'s account. Reporting it lost blocks the old barcode straight away — that's the protection they need."},
        {icon:"🗑️", label:"Delete the whole patron record", sub:"Start again from scratch", hint:"That would erase their loans and history too. We only need to block the lost card, not the person."}
      ]),
      hint:"Report the card lost: that blocks the old barcode so nobody else can borrow on it.",
      success:"Old barcode blocked. Even if the card turns up on that bus, it won't work any more."
    },
    {
      id:"replacement", guide:"fern", wizard:"Patrons", kind:"choice",
      phase:"2 · Block the card",
      narration:"The lost card is safely blocked. How do we leave "+first+" set up for next time — and what do we use for today's hold?",
      screenTitle:"Lost card blocked ✓",
      screenCard:"<div class='row'><span class='k'>Old card ending "+esc(s.cardEnding)+"</span><span>🚫 blocked — can't be used</span></div>"+
        "<div class='row'><span class='k'>Patron record</span><span>✅ verified and open</span></div>",
      options:shuffledOptions([
        {icon:"💳", label:"Issue a replacement card — the hold goes on the verified record, not the old barcode", sub:"New card for next time, hold attached to "+first, correct:true},
        {icon:"🪪", label:"Use the old card number for the hold anyway", sub:"It's the number we have", hint:"That barcode is blocked now — and quite right too. The hold attaches to "+first+"'s verified record, and a replacement card carries a fresh number."},
        {icon:"🚪", label:"Send "+first+" home to find the card first", sub:"No card, no hold", hint:"We've verified who they are and blocked the lost card. A replacement can be issued here — there's no need to turn them away."}
      ]),
      hint:"Replacement card issued, hold on the verified record. The blocked barcode stays blocked.",
      success:"Replacement sorted. Now — the book "+first+" came in for."
    },
    {
      id:"wizard-catalogue", guide:"barnaby", wizard:"Catalogue", activeWizard:"Patrons", kind:"wizard",
      phase:"3 · Find the book",
      narration:"Professor Barnaby is polishing his glasses. "+first+" wants a book reserved — where do we hunt for the title itself?",
      patron:s.guest+": “The book is called “"+s.spokenTitle+"”. A friend recommended it.”",
      screenTitle:"Now find the book", screenSub:"The guest's record is ready. Next, the title.",
      hint:"Titles live in the Catalogue wizard — tap Catalogue at the top of the practice system.",
      success:"Catalogue open. Let the book hunt begin."
    },
    {
      id:"search-title", guide:"barnaby", wizard:"Catalogue", kind:"input",
      phase:"3 · Find the book",
      narration:"Search by title, exactly as "+first+" remembers it. Type it — or tap the suggestion — then search.",
      screenTitle:"Search the catalogue", screenSub:"Search type: Title.",
      inputLabel:"🔎 Search", inputPlaceholder:"Type the title…",
      inputChips:[s.spokenTitle], accept:s.acceptTitle,
      inputHint:"Try the title "+first+" mentioned: “"+s.spokenTitle+"”.",
      hint:"Type “"+s.spokenTitle+"” into the title search, then press Search.",
      success:"Searching… paws crossed, "+first+"."
    },
    {
      id:"adjust-search", guide:"barnaby", wizard:"Catalogue", kind:"choice",
      phase:"3 · Find the book",
      narration:"No results at all. "+first+"'s face falls — but Barnaby is smiling. A remembered title is often a word or two off: a plural here, a missing “The” there. How do we ask the question differently?",
      patron:s.guest+": “Oh. Maybe my friend got the name wrong…”",
      screenTitle:"No results found",
      alertCard:"⚠️ <b>0 titles found</b> for “"+esc(s.spokenTitle)+"”. Exact-title searches are picky — one different word and the book hides.",
      options:shuffledOptions([
        {icon:"🪄", label:"Search keywords: "+s.keywordSearch, sub:"Let the catalogue match the key words anywhere in the title", correct:true, method:"a keyword search"},
        {icon:"✍️", label:"Search by author instead", sub:"Ask "+first+" who wrote it, and come at the catalogue from that door", correct:true, method:"an author search"},
        {icon:"🔁", label:"Run the exact same search again", sub:"Maybe it works this time", hint:"The catalogue will give the same answer, bless it. Change something: keywords instead of exact title, or the author."},
        {icon:"🙅", label:"Tell "+first+" the book doesn't exist", sub:"Close the search and send them home", hint:"Not yet! A failed exact search is just the first try. Barnaby's rule: ask differently before giving up."}
      ]),
      hint:"Adjust the search: keywords ("+s.keywordSearch+") or the author. Either door leads to the same catalogue.",
      success:"That's the trick. Look — results!"
    },
    {
      id:"pick-title", guide:"barnaby", wizard:"Catalogue", kind:"choice",
      phase:"3 · Find the book",
      narration:"Results at last — but catalogues love near-matches. Which one is the book "+first+"'s friend meant? Read carefully.",
      screenTitle:"Titles found",
      options:shuffledOptions([
        {icon:"📗", label:s.actualTitle+" — by "+s.author, sub:"The title "+first+" remembered was slightly off · "+s.copies, correct:true}
      ].concat(s.decoys.map(function(d){
        return {icon:d.icon, label:d.title, sub:d.note,
          hint:"Close words, wrong book. Look for the one by "+s.author+" — the title is a whisker different from how "+first+" remembered it."};
      }))),
      hint:"The real one is “"+s.actualTitle+"” by "+s.author+" — compare it with the title "+first+" remembered.",
      success:"There it is! “"+s.actualTitle+"” — one small difference hid the whole book. And every copy is out, so a hold is exactly right."
    },
    {
      id:"wizard-holds", guide:"fidget", wizard:"Holds", activeWizard:"Catalogue", kind:"wizard",
      phase:"4 · Place the hold",
      narration:"Fidget the ferret is doing his warm-up wriggles. The book is found and "+first+"'s record is verified — which wizard saves their place in the queue?",
      screenTitle:"Ready to reserve",
      screenCard:"<div class='row'><span class='k'>Patron</span><span>"+esc(s.guest)+" (verified ✓)</span></div>"+
        "<div class='row'><span class='k'>Title</span><span>“"+esc(s.actualTitle)+"” — "+esc(s.author)+"</span></div>"+
        "<div class='row'><span class='k'>Copies</span><span>"+esc(s.copies)+"</span></div>",
      hint:"Reserving a book lives in the Holds wizard — tap Holds at the top of the practice system.",
      success:"Holds wizard open. Fidget is vibrating with excitement."
    },
    {
      id:"hold-type", guide:"fidget", wizard:"Holds", kind:"choice",
      phase:"4 · Place the hold",
      narration:"Now the choice that trips people up: what kind of hold do we place for "+first+"?",
      patron:s.guest+": “I don't mind which copy — whichever comes back first!”",
      screenTitle:"Place hold — "+s.actualTitle,
      screenCard:"<div class='row'><span class='k'>Copies</span><span>"+esc(s.copies)+"</span></div>"+
        "<div class='row'><span class='k'>Queue</span><span>"+esc(s.queueAhead)+"</span></div>",
      options:shuffledOptions([
        {icon:"📚", label:"Title-level hold — first available copy of this title", sub:"Any copy that comes back can fill it, so the queue keeps moving", correct:true},
        {icon:"📌", label:"Item-level hold — only "+s.specificCopy, sub:"One specific copy, however long it takes", hint:"That ties "+first+" to a single copy while other copies come and go. They said any copy will do — that's a title-level hold."},
        {icon:"🪪", label:"Hold on the old, blocked card number", sub:"The number from the lost card", hint:"That barcode is blocked for good reason. The hold belongs on "+first+"'s verified record."}
      ]),
      hint:"Any copy will do, so it's a title-level hold: the first copy back fills it.",
      success:"Title-level hold chosen — the whole queue can move, not just one copy."
    },
    {
      id:"pickup", guide:"fidget", wizard:"Holds", kind:"choice",
      phase:"4 · Place the hold",
      narration:"The system asks where "+first+" wants to collect the book. Always ask, never assume — listen to their answer.",
      patron:s.guest+": “"+s.pickup+", please — that's the one I can get to.”",
      screenTitle:"Choose pickup branch",
      options:shuffledOptions(CHALLENGE_BRANCHES.map(function(branch){
        if (branch === s.pickup) {
          return {icon:"🏛️", label:branch, sub:"The branch "+first+" chose", correct:true};
        }
        return {icon:"🌲", label:branch, sub:"A different branch across town",
          hint:first+" asked for "+s.pickup+". The book goes where the guest will actually be — check the pickup branch before confirming."};
      })),
      hint:"Pickup is "+s.pickup+" — the branch "+first+" just named.",
      success:"Pickup set to "+s.pickup+". One last check before we confirm."
    },
    {
      id:"confirm", guide:"fidget", wizard:"Holds", kind:"choice",
      phase:"4 · Place the hold",
      narration:"Read the confirmation screen like a hawk, Fidget says: right guest, right book, right kind of hold, right branch. All good?",
      screenTitle:"Confirm the hold",
      screenCard:"<div class='row'><span class='k'>Patron</span><span>"+esc(s.guest)+" (identity verified ✓)</span></div>"+
        "<div class='row'><span class='k'>Title</span><span>“"+esc(s.actualTitle)+"” — "+esc(s.author)+"</span></div>"+
        "<div class='row'><span class='k'>Hold type</span><span>Title-level — first available copy</span></div>"+
        "<div class='row'><span class='k'>Pickup</span><span>"+esc(s.pickup)+"</span></div>"+
        "<div class='row'><span class='k'>Lost card</span><span>🚫 old barcode blocked · replacement sorted</span></div>",
      options:shuffledOptions([
        {icon:"✅", label:"Place the hold", sub:"Everything on the confirmation screen matches", correct:true},
        {icon:"🗑️", label:"Cancel and start over", sub:"Just to be safe", hint:"The screen matches what "+first+" asked for. Cancelling would undo the whole rescue — place the hold."},
        {icon:"🌲", label:"Send it to a different branch", sub:"They might enjoy the trip", hint:"Pickup is "+s.pickup+", the branch "+first+" chose. Confirm what's on the screen."}
      ]),
      hint:"Guest, title, title-level hold and "+s.pickup+" pickup all match — place the hold.",
      success:"Hold placed! Fidget performs a small victory dance."
    },
    {
      id:"read-back", guide:"fidget", wizard:"Holds", kind:"choice",
      phase:"4 · Place the hold",
      narration:"Last step: tell "+first+" exactly what happens next, so they leave knowing their place in the queue and how they'll hear.",
      patron:s.guest+": “Lovely — how long might it be, and how will I know?”",
      screenTitle:"Hold confirmed",
      screenCard:"<div class='row'><span class='k'>Queue position</span><span>"+esc(s.queueWord)+" in line ("+esc(s.queueAhead)+")</span></div>"+
        "<div class='row'><span class='k'>Pickup</span><span>"+esc(s.pickup)+" holds shelf</span></div>"+
        "<div class='row'><span class='k'>Notice</span><span>We'll message "+esc(first)+" when it arrives</span></div>",
      options:shuffledOptions([
        {icon:"💬", label:"“You're "+s.queueWord+" in line. We'll message you when it arrives, and it'll wait on the holds shelf at "+s.pickup+" — and your replacement card is sorted.”", sub:"Queue, notice, pickup and card — all explained", correct:true},
        {icon:"🔮", label:"“It'll definitely be here tomorrow.”", sub:"Confidence!", hint:"There are people ahead in the queue and every copy is out. Never promise a date the queue can't keep — read back the position instead."},
        {icon:"🤐", label:"“Done.” (and nothing more)", sub:"Brevity is a virtue", hint:first+" will wonder if it worked, where to go, and how they'll know. Thirty seconds of explanation saves a return trip."}
      ]),
      hint:"Read back the screen: "+s.queueWord+" in line, a message when it arrives, pickup at "+s.pickup+".",
      success:first+" leaves with a replacement card on the way, a place in the queue, and a smile. Boss level beaten!"
    }
  ];
}

