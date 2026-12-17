// @ts-nocheck -- drill builder bodies are a faithful mechanical port of the
// prototype's data-driven queue builders; the public surface below
// (GENERIC_DRILLS, drillPhase, fmtTime) is typed via ./types, and the
// behavior tests in tests/drills.test.ts pin the generated queues'
// invariants (10 reps, exactly one correct option, hints on wrong options).
import type { DrillDef, DrillPhase } from './types'

export function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)
}

export const DRILL_PATRONS: string[] = [
  "Sam Okafor","Priya Nair","Mr. Chen","Jay Alvarez","Marta Kowalski",
  "Tom Becker","Aisha Rahman","Lucy Hart","Ben Osei","Nora Lindqvist",
  "Diego Fuentes","Grace Murphy","Ken Watanabe","Ruth Adeyemi"
];
export const DRILL_TITLES: string[] = [
  "The Night Train Mystery","Soups for Every Season","Clockwork Gardens",
  "A Field Guide to Clouds","The Salt Road Atlas","Gardening Basics",
  "Space Explorers","The Baker's Secret","Whales of the North",
  "How Bridges Stand Up","The Moonlight Bakery","Rivers and Their Stories",
  "A Beginner's Guide to Chess","The Clockmaker's Daughter",
  "Wildflowers of the Valley","The Lighthouse Keeper's Cat"
];
var DRILL_ITEM_COUNT = {1:1,2:2,3:1,4:1,5:2,6:1,7:2,8:2,9:2,10:1};
var DRILL_TRAPS = {4:"blocked",7:"hold",9:"special"};

export function shuffled<T>(list: T[]): T[] {
  var copy = list.slice();
  for (var i = copy.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = copy[i]; copy[i] = copy[j]; copy[j] = t;
  }
  return copy;
}
export function makeBarcode(prefix: string, used: Record<string, boolean>): string {
  var code;
  do { code = prefix + String(Math.floor(1000 + Math.random() * 9000)); } while (used[code]);
  used[code] = true;
  return code;
}

export const dueDateFromNow = (days: number): Date => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d
}
export const fmtDue = (d: Date): string =>
  d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
export const standardDue = (): string => fmtDue(dueDateFromNow(21))
export const specialTargetDue = (): Date => dueDateFromNow(42)

export function fmtTime(ms: number): string {
  if (ms == null) return "—";
  var totalTenths = Math.round(ms / 100);
  var mins = Math.floor(totalTenths / 600);
  var secs = Math.floor((totalTenths % 600) / 10);
  var tenths = totalTenths % 10;
  return mins + ":" + (secs < 10 ? "0" : "") + secs + "." + tenths;
}
export function drillPhase(rep: number): DrillPhase {
  if (rep <= 3) return { id:"guided", label:"Guided · ring on", ringDelay:0 };
  if (rep <= 6) return { id:"fading", label:"Fading · ring after a pause", ringDelay:6000 };
  if (rep <= 8) return { id:"solo", label:"On your own", ringDelay:10000 };
  return { id:"timed", label:"Timed · no ring", ringDelay:Infinity };
}

function gMoney(n){ return "$" + n.toFixed(2); }
function gPanel(title, rows){
  return '<div class="wf-groupbox"><span class="wf-legend">' + esc(title) + '</span>' +
    '<div class="wf-summary">' + rows.map(function(r){
      return '<div class="row"><span class="k">' + esc(r[0]) + '</span><span class="v">' + r[1] + '</span></div>';
    }).join("") + '</div></div>';
}
function gTable(caption, head, rows){
  return '<div class="wf-table-caption">' + esc(caption) + '</div>' +
    '<table class="wf-table"><thead><tr>' + head.map(function(h){ return '<th>' + esc(h) + '</th>'; }).join("") +
    '</tr></thead><tbody>' + rows.map(function(r){
      return '<tr>' + r.map(function(c){ return '<td>' + c + '</td>'; }).join("") + '</tr>';
    }).join("") + '</tbody></table>';
}
function gOpt(label, sub, correct, hint, amt){
  return { label:label, sub:sub || "", correct:!!correct, hint:hint || "", amt:amt || "" };
}
function gSay(rep, correct, wrongs){
  var right = { icon:"🧾", label:correct, sub:"Matches what the screen showed", correct:true };
  var w = wrongs.map(function(x){ return { icon:x[0], label:x[1], sub:x[2], hint:x[3] }; });
  var rotations = [[right,w[0],w[1]],[w[0],right,w[1]],[w[1],w[0],right]];
  return rotations[rep % 3];
}
function gPools(used){
  var patrons = shuffled(DRILL_PATRONS), titles = shuffled(DRILL_TITLES), pi = 0, ti = 0;
  return {
    patron: function(){ return patrons[(pi++) % patrons.length]; },
    title: function(){ return titles[(ti++) % titles.length]; },
    card: function(){ return makeBarcode("10", used); },
    item: function(){ return makeBarcode("30", used); }
  };
}
function gTrayCard(patron, code, note){
  return { icon:"💳", what:patron, note:note || "library card", code:code, chipLabel:patron + "'s card" };
}
function gTrayBook(title, code, note){
  return { icon:"📖", what:title, note:note || "on the desk", code:code, chipLabel:title };
}
var G_BRANCHES = ["Bluebell Library","Pinewood Branch","Riverside Branch"];
function gBranchOpts(correct, hintVerb){
  return G_BRANCHES.map(function(b){
    return gOpt(b, b === "Bluebell Library" ? "this library" : "send it there for pickup",
      b === correct, "That would send the book to " + b + " — " + hintVerb + " asked for " + correct + ". Pickup branch is the one detail patrons always check.");
  });
}

/* ---------- 1. Placing holds (Fidget) ---------- */
function buildHoldsQueue(used){
  var pool = gPools(used), queue = [];
  /* rep plan: [holdType, branchIdx, queuePos, trap] */
  var plan = [
    ["title",0,3,null],["title",1,2,null],["item",0,1,null],
    ["title",0,0,"checked-out"],["title",2,4,"wrong-pickup"],
    ["title",1,2,"expired"],["title",0,1,"onshelf"],
    ["item",2,2,null],["title",0,5,"already-hold"],["title",1,3,"wrong-pickup"]
  ];
  plan.forEach(function(cfg, idx){
    var rep = idx + 1, type = cfg[0], branch = G_BRANCHES[cfg[1]], qpos = cfg[2], trap = cfg[3];
    var patron = pool.patron(), first = patron.split(" ")[0];
    var title = pool.title(), decoy1 = pool.title(), decoy2 = pool.title();
    var card = pool.card(), itemCode = pool.item();
    var request = type === "item"
      ? "“I need that exact copy — the large-print one. The ordinary print is no good for my eyes.”"
      : "“Any copy will do — whichever comes back first. I just want to read it!”";
    var steps = [];
    steps.push({ kind:"wizard", wizard:"Place Hold", pane:"Circulation",
      instruction: patron + " wants “" + title + "” reserved. " + request + " First move: Place Hold, in the Holds group of the wizard list.",
      short: patron + " wants a hold placed. Wizard list, Holds group.",
      hint:"Placing a hold lives in the Place Hold wizard — Holds group in the wizard list. Display Holds only looks at existing ones.",
      tray:[{icon:"🗣️", what:patron, note:request}] });
    var titleRows = [
      gOpt("“" + title + "”", trap === "onshelf" ? "3 copies · 1 available here at Bluebell" : type === "item" ? "large-print edition · 1 copy · checked out" : "3 copies · all checked out", true, ""),
      gOpt("“" + decoy1 + "”", "2 copies · 1 available", false, "That's a different title entirely — check the name " + first + " gave you: “" + title + "”. Near-enough titles are how holds go to the wrong book."),
      gOpt("“" + decoy2 + "”", "1 copy · checked out", false, "Not the one — " + first + " asked for “" + title + "”. Read the whole title before you click.")
    ];
    steps.push({ kind:"choice", pane:"Place Hold", activeWizard:"Place Hold",
      instruction:"Search results for the title. Pick the exact record " + first + " asked for — “" + title + "”" + (type === "item" ? ", large-print edition." : "."),
      short:"Pick the exact title record.",
      hint:"Match the full title" + (type === "item" ? " and the large-print edition" : "") + ": “" + title + "”.",
      panel:'<p class="wf-panel-note">Title search: <b>' + esc(title.split(" ").slice(0,3).join(" ")) + '…</b> — 3 records found</p>',
      options: rep % 2 ? titleRows : [titleRows[1], titleRows[0], titleRows[2]] });
    steps.push({ kind:"choice", pane:"Place Hold", activeWizard:"Place Hold",
      instruction: type === "item"
        ? first + " needs that exact large-print copy, not just any copy. Which kind of hold is that?"
        : first + " said any copy will do, whichever returns first. Which kind of hold is that?",
      short:"Title-level or item-level?",
      hint: type === "item"
        ? "One specific copy means an item-level hold. A title-level hold could be filled by an ordinary-print copy " + first + " can't read."
        : "Any copy means a title-level hold — the first copy back fills it. Item-level would pin " + first + " to one copy and they could wait while others sit on the shelf.",
      panel:gPanel("Hold details", [["Title","“" + esc(title) + "”"],["Copies", trap === "onshelf" ? "1 available — Bluebell shelves" : "3 · all checked out"],["Hold queue", qpos > 1 ? (qpos - 1) + " already waiting" : "nobody waiting yet"]]),
      options:[
        gOpt("Title-level hold","Any copy of the title fills the hold", type === "title",
          "Title-level means any copy — but " + first + " needs the large-print copy specifically. That's item-level."),
        gOpt("Item-level hold","Only this one copy fills the hold", type === "item",
          "Item-level pins the hold to one copy. " + first + " said any copy will do — title-level gets them the first one back.")
      ] });
    steps.push({ kind:"scan", pane:"Place Hold", activeWizard:"Place Hold",
      instruction:"Now whose hold is it? Scan " + first + "'s card into the User ID field — barcode's on the desk tray — then Get User Information.",
      short:"User ID, then Get User Information.",
      hint:"Card barcodes start with 10 and go in the User ID field, then Get User Information.",
      scan:{ label:"User ID", code:card, button:"Get User Information", placeholder:"Scan user card",
        genericHint:"No user found for that ID. Check the digits on " + patron + "'s card and scan again." },
      tray:[gTrayCard(patron, card)] });
    if (trap === "checked-out" || trap === "already-hold") {
      var already = trap === "already-hold";
      steps.push({ kind:"dialog", pane:"Place Hold", activeWizard:"Place Hold",
        dialogTitle: already ? "Hold Already Exists" : "User Has Item Checked Out",
        instruction:"An alert window. Read it slowly before you click anything — it changes what happens next.",
        hint: already
          ? "They're already in the queue. A second hold would double-book them — cancel and tell them their position."
          : "They already have the book at home. Placing the hold anyway queues them for a book on their own shelf — cancel and tell them.",
        panel:gPanel("User Information", [["Name",esc(patron)],["User ID",esc(card)],["Status",'<span class="wf-status-ok">OK</span>']]),
        dialogBody: already
          ? "<b>" + esc(patron) + "</b> already has a hold on “<b>" + esc(title) + "</b>” — position <b>" + qpos + "</b> in the queue. Place another hold anyway?"
          : "<b>" + esc(patron) + "</b> already has “<b>" + esc(title) + "</b>” checked out, due " + esc(standardDue()) + ". Place the hold anyway?",
        options:[
          gOpt(already ? "Cancel — already on hold" : "Cancel — they have it", "", true, ""),
          gOpt("Place Hold Anyway", "", false, already
            ? "That puts " + first + " in the queue twice for the same book. Cancel and read back the position they already hold."
            : "That queues " + first + " for a book sitting on their own shelf. Cancel and let them know it's already theirs until " + standardDue() + "."),
          gOpt("Override", "", false, "Overriding doesn't change the facts — " + (already ? "the hold already exists." : "the book is already checked out to them.") + " Cancel is the honest button here.")
        ] });
      steps.push({ kind:"say", pane:"Place Hold", activeWizard:"Place Hold",
        instruction:"No new hold placed — and that's the right outcome. Tell " + first + " what the screen told you.",
        hint:"Match the alert: " + (already ? "already on hold, position " + qpos + "." : "already checked out, due " + standardDue() + "."),
        panel:gPanel("Place Hold", [["Title","“" + esc(title) + "”"],["Result", already ? "Existing hold kept" : "No hold placed"]]),
        options:gSay(rep,
          already ? "“Good news — you're already in the queue for that one, position " + qpos + ". We'll let you know when it's ready.”"
                  : "“You've actually got that one at home already — it's due " + standardDue() + ". No hold needed!”",
          [["📌","“Hold placed! You're in the queue.”","Sounds helpful","But no hold was placed — the alert stopped it. Tell them what the screen actually said."],
           ["🤫","Say nothing and wave them off","Keeps it simple","They'll leave thinking a hold exists. A ten-second explanation saves a confused phone call later."]]) });
    } else {
      if (trap === "expired") {
        steps.push({ kind:"dialog", pane:"Place Hold", activeWizard:"Place Hold",
          dialogTitle:"User Blocked",
          instruction:"A User Blocked alert — the privilege has expired. Holds can't be placed until that's sorted. Read it and pick the fix.",
          hint:"Renew Privilege fixes the record, then the hold carries on. Overriding leaves it expired; cancelling loses the hold.",
          panel:gPanel("User Information", [["Name",esc(patron)],["User ID",esc(card)],["Status",'<span class="wf-status-blocked">BLOCKED</span>'],["Privilege expires","Expired last month"]]),
          dialogBody:"<b>" + esc(patron) + "</b> is blocked: the user privilege expired last month. Holds cannot be placed for this user until the privilege is renewed.",
          options:[
            gOpt("Renew Privilege","",true,""),
            gOpt("Override","",false,"Overriding places the hold but leaves the privilege expired — the next visit hits the same wall. Renew Privilege fixes the record properly."),
            gOpt("Cancel","",false,"Cancelling loses the hold over a two-minute renewal. Renew Privilege, right there in the alert, is the fix.")
          ],
          feedbackAfter:"🪪 Privilege renewed — status OK. Now the pickup branch." });
      }
      steps.push({ kind:"choice", pane:"Place Hold", activeWizard:"Place Hold",
        instruction:"Where should the book wait for " + first + "? They asked to collect it from " + branch + ".",
        short:"Pickup location: " + branch + ".",
        hint:"Pickup is " + branch + " — that's where " + first + " will actually go.",
        panel:gPanel("User Information", [["Name",esc(patron)],["Status",'<span class="wf-status-ok">OK</span>'],["Hold type", type === "item" ? "Item-level" : "Title-level"]]),
        options:gBranchOpts(branch, first) });
      var shownBranch = trap === "wrong-pickup" ? G_BRANCHES[(cfg[1] + 1) % 3] : branch;
      if (trap === "wrong-pickup") {
        steps.push({ kind:"choice", pane:"Place Hold", activeWizard:"Place Hold",
          instruction:"Confirmation screen — read every line before you confirm. Something doesn't match what " + first + " asked for.",
          short:"Check the confirmation carefully.",
          hint:"The pickup branch on screen is " + shownBranch + ", but " + first + " asked for " + branch + ". Change it before confirming, or the book travels to the wrong library.",
          panel:gPanel("Confirm Hold", [["Title","“" + esc(title) + "”"],["For",esc(patron)],["Hold type", type === "item" ? "Item-level" : "Title-level"],["Pickup location","<b>" + esc(shownBranch) + "</b>"]]),
          options:[
            gOpt("Change pickup to " + branch, "Fix it before confirming", true, ""),
            gOpt("Confirm as shown", "Pickup: " + shownBranch, false, "That sends the book to " + shownBranch + " — " + first + " will turn up at " + branch + " and find nothing. Catch it here, on the confirmation screen."),
            gOpt("Cancel the hold", "Start again later", false, "No need to lose the hold — just change the pickup branch to " + branch + " and confirm.")
          ],
          feedbackAfter:"📍 Pickup corrected to " + branch + ". One last look, then confirm." });
      }
      steps.push({ kind:"confirm", pane:"Place Hold", activeWizard:"Place Hold",
        instruction:"Everything matches: title, hold type, patron, pickup at " + branch + ". Confirm with Place Hold, bottom right.",
        short:"Confirm the hold.",
        hint:"Place Hold, bottom right, commits it. Cancel would throw the whole thing away.",
        panel:gPanel("Confirm Hold", [["Title","“" + esc(title) + "”"],["For",esc(patron)],["Hold type", type === "item" ? "Item-level (large-print copy)" : "Title-level (any copy)"],["Pickup location",esc(branch)],["Queue position",String(qpos)]]),
        confirm:{ label:"Place Hold", wrongLabel:"Cancel",
          wrongHint:"Cancel discards the hold you've just built. Place Hold commits it — that's the button the queue is waiting for." } });
      if (trap === "onshelf") {
        steps.push({ kind:"choice", pane:"Place Hold", activeWizard:"Place Hold",
          instruction:"Interesting — a copy is showing as available on the shelf here at Bluebell. This is an onshelf hold: the book needs fetching, not waiting for. What's the finishing move?",
          short:"Onshelf copy — finishing move?",
          hint:"Print the pull slip and fetch the copy from the shelf, then check it in to trap it for " + first + ". Just placing the hold leaves the book sitting there.",
          panel:gPanel("Hold Placed", [["Title","“" + esc(title) + "”"],["Copy status","<b>Available — Bluebell shelves</b>"],["Pickup location",esc(branch)]]),
          options:[
            gOpt("Print the pull slip and fetch it","Then trap it for the hold", true, ""),
            gOpt("Leave it — the system will sort it out","", false, "The system can't walk to the shelf. An onshelf hold needs a pull slip and a human fetch, or " + first + " waits for a book that's already here."),
            gOpt("Reshelve it neatly","", false, "It's already shelved — that's the problem. Pull slip, fetch it, trap it for the hold.")
          ] });
      }
      steps.push({ kind:"say", pane:"Place Hold", activeWizard:"Place Hold",
        instruction:"Hold placed. Last step of every rep: read back the queue position and pickup branch so " + first + " knows what to expect.",
        short:"Read back queue and pickup.",
        hint:"Position " + qpos + ", pickup at " + branch + (trap === "onshelf" ? ", and it's on our shelf so we'll fetch it today." : "."),
        panel:gPanel("Hold Placed", [["Title","“" + esc(title) + "”"],["Queue position",String(qpos)],["Pickup location",esc(branch)]]),
        options:gSay(rep,
          trap === "onshelf"
            ? "“You're first in the queue and a copy is on our shelf — we'll fetch it today and let you know when it's ready at " + branch + ".”"
            : "“You're position " + qpos + " in the queue. We'll let you know when it's ready to collect from " + branch + ".”",
          [["📌","“Hold placed — it'll turn up eventually!”","Vague but cheerful","Patrons plan around the queue. Give the position (" + qpos + ") and the pickup branch (" + branch + ")."],
           ["📍","“Ready to collect from " + G_BRANCHES[(cfg[1] + 1) % 3] + " soon!”","Wrong branch","Careful — pickup is " + branch + ". The wrong branch in the read-back sends them on a wasted trip."]]) });
    }
    queue.push({ rep:rep, label:patron + " — “" + title + "”",
      trap: trap ? { "checked-out":"already checked out", "already-hold":"already on hold",
        "wrong-pickup":"wrong pickup branch", "expired":"expired privilege", "onshelf":"onshelf hold" }[trap]
        : (type === "item" ? "item-level hold" : null),
      steps:steps });
  });
  return queue;
}

/* ---------- 2. Check-in / Discharge (Willow) ---------- */
function buildCheckinQueue(used){
  var pool = gPools(used), queue = [];
  /* [flavour, trap] flavour: discharge | finefree | bookdrop */
  var plan = [
    ["discharge",null],["finefree",null],["bookdrop",null],
    ["discharge","hold-transit"],["finefree","overdue"],["bookdrop","damaged"],
    ["discharge",null],["finefree",null],["bookdrop","hold-shelf"],["discharge",null]
  ];
  var wizards = { discharge:"Discharge", finefree:"Fine Free Discharge", bookdrop:"Discharging Bookdrop" };
  plan.forEach(function(cfg, idx){
    var rep = idx + 1, flavour = cfg[0], trap = cfg[1];
    var title = pool.title(), code = pool.item();
    var situation = flavour === "discharge"
      ? "A patron hands “" + title + "” back across the desk."
      : flavour === "finefree"
        ? "Fine-Free Friday: no overdue fines are charged today. A patron returns “" + title + "” at the desk."
        : "You're emptying the morning bookdrop. “" + title + "” went in last night, before closing.";
    var steps = [];
    steps.push({ kind:"wizard", wizard:wizards[flavour], pane:"Circulation",
      instruction: situation + " Which discharge wizard fits this situation? Wizard list, Common Tasks.",
      short: situation + " Pick the discharge wizard that fits.",
      hint: flavour === "discharge"
        ? "A normal desk return is plain Discharge. Fine Free is for fine-free days; Bookdrop backdates to last night."
        : flavour === "finefree"
          ? "Fine-Free Friday means Fine Free Discharge — plain Discharge would charge the overdue fine the library promised to waive."
          : "Bookdrop items were returned last night, so Discharging Bookdrop backdates them. Plain Discharge would date them today and could invent a fine.",
      tray:[gTrayBook(title, code, flavour === "bookdrop" ? "from the bookdrop bin" : "returned at the desk")] });
    if (flavour === "bookdrop") {
      var yesterday = fmtDue(dueDateFromNow(-1));
      steps.push({ kind:"choice", pane:"Discharging Bookdrop", activeWizard:"Discharging Bookdrop",
        instruction:"Bookdrop discharge asks for the date the items were actually returned. This one went in last night, before closing.",
        short:"Which discharge date?",
        hint:"Last night means yesterday's date — " + yesterday + ". Dating it today could charge a fine for a book that was back in time.",
        panel:gPanel("Discharging Bookdrop", [["Library","BLUEBELL"],["Bin emptied","This morning"]]),
        options:[
          gOpt("Discharge date: " + yesterday, "Returned last night, before closing", true, ""),
          gOpt("Discharge date: " + fmtDue(new Date()), "Today, when the bin was emptied", false, "That's when you emptied the bin, not when the book came back. Backdate to last night — " + yesterday + " — so no phantom fine appears."),
          gOpt("Discharge date: " + fmtDue(dueDateFromNow(-7)), "A week ago, to be safe", false, "Too generous — backdating a week falsifies the record. Last night is the truth: " + yesterday + ".")
        ] });
    }
    steps.push({ kind:"scan", pane:wizards[flavour], activeWizard:wizards[flavour],
      instruction:"Scan the Item ID from “" + title + "” — barcode's on the desk tray — then " +
        (flavour === "finefree" ? "Discharge Item (Fine Free)." : "Discharge Item."),
      short:"Item ID, then discharge.",
      hint:"Item barcodes start with 30 and go in the Item ID field.",
      scan:{ label:"Item ID", code:code,
        button: flavour === "finefree" ? "Discharge Item (Fine Free)" : "Discharge Item",
        placeholder:"Scan item",
        genericHint:"That barcode doesn't match “" + title + "”. Check the digits on the desk tray and scan again." },
      tray:[gTrayBook(title, code, flavour === "bookdrop" ? "from the bookdrop bin" : "returned at the desk")] });
    if (trap === "hold-transit" || trap === "hold-shelf") {
      var transit = trap === "hold-transit";
      var holdBranch = transit ? "Pinewood Branch" : "Bluebell Library";
      steps.push({ kind:"dialog", pane:wizards[flavour], activeWizard:wizards[flavour],
        dialogTitle:"Item on Hold",
        instruction:"A hold trap — this copy is promised to someone. Read the alert: where is it wanted?",
        hint:"Trap it for the hold and print the slip. " + (transit
          ? "Pickup is Pinewood, so it goes in transit — not on our holds shelf, not back to its shelf."
          : "Pickup is here at Bluebell, so it goes on our holds shelf with its slip."),
        panel:gPanel("Item Information", [["Title","“" + esc(title) + "”"],["Item ID",esc(code)],["Status","Discharged"]]),
        dialogBody:"“<b>" + esc(title) + "</b>” is on hold. Pickup location: <b>" + holdBranch + "</b>. Trap the item for the hold and print a slip?",
        options:[
          gOpt(transit ? "Trap for Hold — Transit Slip" : "Trap for Hold — Holds Shelf Slip", "", true, ""),
          gOpt("Send to Reshelve Trolley", "", false, "That buries a book someone is waiting for back on the shelves. Trap it for the hold — pickup is " + holdBranch + "."),
          gOpt("Cancel", "", false, "Cancelling leaves the copy in limbo. Trap it for the hold and print the slip so it travels to " + holdBranch + ".")
        ] });
      steps.push({ kind:"choice", pane:wizards[flavour], activeWizard:wizards[flavour],
        instruction:"Slip printed. Where does the book physically go now?",
        short:"Route the book.",
        hint: transit ? "Transit bin for Pinewood, slip tucked inside." : "Our holds shelf, slip showing the name.",
        panel:gPanel("Discharge Complete", [["Title","“" + esc(title) + "”"],["Hold pickup",esc(holdBranch)],["Slip","Printed"]]),
        options:[
          gOpt(transit ? "Transit bin, slip inside" : "Holds shelf, slip showing", "", true, ""),
          gOpt("Reshelve trolley", "", false, "No — it's promised to a hold at " + holdBranch + ". " + (transit ? "Transit bin, slip inside." : "Holds shelf, slip showing.")),
          gOpt("Back in the bookdrop", "", false, "That sends it round in circles. " + (transit ? "Transit bin for Pinewood." : "Holds shelf here at Bluebell."))
        ] });
      steps.push({ kind:"say", pane:wizards[flavour], activeWizard:wizards[flavour],
        instruction:"Finish the rep: the line that matches where this book is headed.",
        short:"Finish the rep.",
        hint: transit ? "Trapped for a hold, travelling to Pinewood with its slip."
                      : "Trapped for a hold, waiting on our holds shelf with its slip.",
        panel:gPanel("Discharge Complete", [["Title","“" + esc(title) + "”"],["Hold pickup",esc(holdBranch)]]),
        options:gSay(rep,
          transit ? "“Checked in — that one's wanted at Pinewood, so it's trapped for the hold and travelling with its slip.”"
                  : "“Checked in — that one's on hold here, so it's on the holds shelf with its slip, ready for pickup.”",
          [["📚","“Back on the shelves it goes!”","Tidy","No — it's promised to a hold at " + holdBranch + ". The slip and the routing are the whole point."],
           ["🤫","Say nothing, bin it and move on","Efficient","A quick line confirms the hold trap was handled — and anyone overhearing learns the routine."]]) });
    } else if (trap === "damaged") {
      steps.push({ kind:"dialog", pane:wizards[flavour], activeWizard:wizards[flavour],
        dialogTitle:"Item Condition",
        instruction:"As you discharge it you spot a torn spine and a loose page. The discharge is done — what happens to the book?",
        hint:"Note the damage and send it for repair. Reshelving a damaged book just hands the problem to the next reader.",
        panel:gPanel("Item Information", [["Title","“" + esc(title) + "”"],["Item ID",esc(code)],["Status","Discharged"],["Condition","<b>Torn spine, loose page</b>"]]),
        dialogBody:"“<b>" + esc(title) + "</b>” has been discharged. You noticed damage: torn spine, loose page. How should it be routed?",
        options:[
          gOpt("Mark Damaged — Send to Repair", "", true, ""),
          gOpt("Reshelve as Normal", "", false, "The next reader inherits a falling-apart book, and the damage gets blamed on them. Mark it damaged and send it to repair."),
          gOpt("Bill the Last Patron Now", "", false, "You don't know the damage is theirs — bookdrop books pass many hands. Note it, route to repair, and let staff assess before any bill.")
        ] });
      steps.push({ kind:"say", pane:wizards[flavour], activeWizard:wizards[flavour],
        instruction:"Book routed to repair with a damage note. Finish the rep: what's the state of play?",
        short:"Finish the rep.",
        hint:"Discharged, damage noted, off to repair — not back on the shelf.",
        panel:gPanel("Discharge Complete", [["Title","“" + esc(title) + "”"],["Routed to","Repair (damage noted)"]]),
        options:gSay(rep, "“Discharged and sent for repair with the damage noted — it won't go back out until it's mended.”",
          [["📚","“Back on the shelf it goes!”","Quick and tidy","With a torn spine? It goes to repair first, damage noted."],
           ["🧾","“I've billed whoever had it last.”","Decisive","Too decisive — you can't prove whose damage it is. Note it and route to repair."]]) });
    } else {
      var overdue = trap === "overdue" || flavour === "finefree";
      steps.push({ kind:"choice", pane:wizards[flavour], activeWizard:wizards[flavour],
        instruction: flavour === "finefree"
          ? "Discharged — it was four days overdue, and Fine Free Discharge waived the fine as promised. Where does the book go?"
          : flavour === "bookdrop"
            ? "Discharged with last night's date, no fine invented. Where does the book go?"
            : "Discharged, no alerts, nobody waiting for it. Where does the book go?",
        short:"Route the book.",
        hint:"No hold, no damage — reshelve trolley, ready for shelving.",
        panel:gPanel("Item Information", [["Title","“" + esc(title) + "”"],["Item ID",esc(code)],
          ["Status","Discharged" + (flavour === "bookdrop" ? " (backdated)" : "")],
          ["Fine", flavour === "finefree" ? "Waived — Fine-Free Friday" : "$0.00"],["Holds","None"]]),
        options:[
          gOpt("Reshelve trolley", "Back to the shelves", true, ""),
          gOpt("Holds shelf", "For a waiting patron", false, "Nobody is waiting for this one — the screen showed no holds. Reshelve trolley."),
          gOpt("Transit bin", "To another branch", false, "It belongs here at Bluebell and nobody elsewhere is waiting. Reshelve trolley.")
        ] });
      steps.push({ kind:"say", pane:wizards[flavour], activeWizard:wizards[flavour],
        instruction:"Finish the rep with the line that matches what just happened.",
        short:"Finish the rep.",
        hint: flavour === "finefree" ? "Returned, fine waived — that's the Fine-Free Friday promise."
          : flavour === "bookdrop" ? "Backdated to last night, so no fine."
          : "Checked in, no fine, back to the shelves.",
        panel:gPanel("Discharge Complete", [["Title","“" + esc(title) + "”"],["Fine", flavour === "finefree" ? "Waived" : "$0.00"]]),
        options:gSay(rep,
          flavour === "finefree" ? "“All checked in — and because it's Fine-Free Friday, that overdue fine is waived. Nothing to pay!”"
            : flavour === "bookdrop" ? "“Checked in as of last night, when it went in the bookdrop — no fine.”"
            : "“All checked in, nothing owing. Thanks for bringing it back!”",
          [["💸","“That'll be a fine, please.”","Old habits","No fine is owing here" + (flavour === "finefree" ? " — Fine-Free Friday waived it." : ".") + " Match the screen."],
           ["🤫","Say nothing, toss it on the trolley","Efficient","A quick “all checked in” reassures the patron their record is clear."]]) });
    }
    queue.push({ rep:rep, label:"“" + title + "” — " + wizards[flavour],
      trap: trap ? { "hold-transit":"hold trap → transit", "hold-shelf":"hold trap → holds shelf",
        "damaged":"damaged item", "overdue":"overdue, fine waived" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 3. Renewals (Hazel) ---------- */
function buildRenewalsQueue(used){
  var pool = gPools(used), queue = [];
  /* [mode, trap] mode: user | item */
  var plan = [
    ["user",null],["item",null],["user",null],["user","hold-block"],
    ["item",null],["item","limit"],["user",null],["item","hold-block"],
    ["item",null],["user",null]
  ];
  plan.forEach(function(cfg, idx){
    var rep = idx + 1, mode = cfg[0], trap = cfg[1];
    var patron = pool.patron(), first = patron.split(" ")[0];
    var card = pool.card();
    var newDue = fmtDue(dueDateFromNow(21));
    var steps = [];
    if (mode === "user") {
      var dueSoon1 = pool.title(), dueSoon2 = pool.title(), later = pool.title();
      var blockedTitle = trap === "hold-block" ? pool.title() : null;
      steps.push({ kind:"wizard", wizard:"Renew User", pane:"Circulation",
        instruction: patron + " is at the desk with their card: “Can I renew the books that are due this week?” Patron present, card in hand — which renewal wizard?",
        short: patron + " at the desk wants renewals. Which wizard?",
        hint:"Patron present with their card means Renew User — it lists everything they have out. Renew Item is for a book in hand or a barcode over the phone.",
        tray:[gTrayCard(patron, card)] });
      steps.push({ kind:"scan", pane:"Renew User", activeWizard:"Renew User",
        instruction:"Load the patron: card barcode into the User ID field, then Get User Information.",
        short:"User ID, then Get User Information.",
        hint:"Card barcodes start with 10, User ID field, then Get User Information.",
        scan:{ label:"User ID", code:card, button:"Get User Information", placeholder:"Scan user card",
          genericHint:"No user found for that ID. Check the digits on " + patron + "'s card and scan again." },
        tray:[gTrayCard(patron, card)] });
      steps.push({ kind:"helper", pane:"Renew User", activeWizard:"Renew User",
        instruction: first + " has a long checkout list, but only wants the ones due this week. The Limit List by Due Date helper trims the list to what's due soon — find it in the toolbar across the top.",
        short:"Limit the list by due date.",
        hint:"Limit List by Due Date — the funnel helper in the toolbar across the top. It hides the books that aren't due soon.",
        panel:gPanel("User Information", [["Name",esc(patron)],["Checkouts","7"],["Due this week","2" + (blockedTitle ? " (+1 with a hold)" : "")]]),
        helpers:[
          { id:"display", icon:"user", label:"Display<br>User", hint:"Display User opens the full record — it won't trim the list. Limit List by Due Date is the funnel." },
          { id:"limit", icon:"limit", label:"Limit List<br>by Due Date", correct:true },
          { id:"pay", icon:"bills", label:"Pay<br>Bills", hint:"Pay Bills settles fines. Nothing to pay here — limit the list by due date instead." },
          { id:"privilege", icon:"privilege", label:"Renew<br>Privilege", hint:"Renew Privilege extends the card itself, not the books. Limit List by Due Date trims the checkout list." }
        ] });
      var rows = [
        { label:"“" + dueSoon1 + "”", sub:"Due " + fmtDue(dueDateFromNow(2)), correct:true },
        { label:"“" + dueSoon2 + "”", sub:"Due " + fmtDue(dueDateFromNow(5)), correct:true },
        { label:"“" + later + "”", sub:"Due " + fmtDue(dueDateFromNow(18)), correct:false }
      ];
      if (blockedTitle) rows.splice(2, 0,
        { label:"“" + blockedTitle + "”", sub:"Due " + fmtDue(dueDateFromNow(3)) + " · hold queue: 2 waiting", correct:true });
      steps.push({ kind:"multi", pane:"Renew User", activeWizard:"Renew User",
        instruction:"The limited list. Select the books due this week" + (blockedTitle ? " — including the one with a hold queue; the system will have its say" : "") + ", then Renew Selected Items. Leave the one due in 18 days alone.",
        short:"Select what's due this week, then renew.",
        hint:"Due this week: “" + dueSoon1 + "” and “" + dueSoon2 + "”" + (blockedTitle ? " and “" + blockedTitle + "”" : "") + ". The one due in 18 days doesn't need renewing yet.",
        panel:'<p class="wf-panel-note">Checkouts for <b>' + esc(patron) + '</b> — limited by due date</p>',
        multi:{ rows:rows, button:"Renew Selected Items",
          emptyHint:"Nothing selected yet — tap the books due this week to select them, then Renew Selected Items.",
          wrongHint:"Check the due dates: renew what's due this week, leave the book due in 18 days for later." } });
      if (blockedTitle) {
        steps.push({ kind:"dialog", pane:"Renew User", activeWizard:"Renew User",
          dialogTitle:"Renewal Blocked — Item on Hold",
          instruction:"An alert on one of the books. The others renewed fine — read what this one needs.",
          hint:"A hold queue blocks renewal: someone is waiting, so “" + blockedTitle + "” must come back by its due date. Acknowledge and tell " + first + ".",
          panel:gPanel("Renewal Results", [["Renewed","2 items → due " + esc(newDue)],["Blocked","“" + esc(blockedTitle) + "”"]]),
          dialogBody:"“<b>" + esc(blockedTitle) + "</b>” cannot be renewed: <b>2 users</b> are waiting in the hold queue. It remains due " + esc(fmtDue(dueDateFromNow(3))) + ".",
          options:[
            gOpt("OK — Renew the Rest", "", true, ""),
            gOpt("Override and Renew Anyway", "", false, "Overriding jumps the two people waiting in the queue. A held book comes back on time — that's the deal that makes holds work."),
            gOpt("Cancel All Renewals", "", false, "The other two renewed perfectly well. Keep those, and explain the held one must come back.")
          ] });
      }
      steps.push({ kind:"say", pane:"Renew User", activeWizard:"Renew User",
        instruction:"Finish the rep: tell " + first + " the new due date" + (blockedTitle ? " — and which book still has to come back." : "."),
        short:"Read back the new due date.",
        hint: blockedTitle
          ? "Two renewed to " + newDue + "; “" + blockedTitle + "” still due " + fmtDue(dueDateFromNow(3)) + " because of the hold queue."
          : "Both renewed to " + newDue + ".",
        panel:gPanel("Renewal Results", [["New due date",esc(newDue)],
          ["Blocked", blockedTitle ? "“" + esc(blockedTitle) + "” — hold queue" : "None"]]),
        options:gSay(rep,
          blockedTitle
            ? "“Two are renewed until " + newDue + ". “" + blockedTitle + "” can't renew — people are waiting for it — so that one's still due " + fmtDue(dueDateFromNow(3)) + ".”"
            : "“Both renewed — they're now due " + newDue + ". Anything else?”",
          [["🔁","“All renewed, see you in a month!”","Cheerful","Give the actual date — " + newDue + (blockedTitle ? " — and flag the held book that must come back." : ".")],
           ["📅","“They're due whenever you finish them.”","Relaxed","The system set a real date: " + newDue + ". Pass it on."]]) });
    } else {
      var title = pool.title(), code = pool.item();
      var byPhone = rep % 4 === 1;
      steps.push({ kind:"wizard", wizard:"Renew Item", pane:"Circulation",
        instruction: byPhone
          ? patron + " is on the phone, card at home, reading you the barcode of “" + title + "”: “Can you renew this one?” No patron record loaded, just an item barcode — which renewal wizard?"
          : patron + " puts “" + title + "” on the desk: “Renew this one, please — I'll take it straight back out.” Book in hand — which renewal wizard?",
        short:"One item to renew. Which wizard?",
        hint:"A single item — in hand or barcode over the phone — is Renew Item. Renew User needs the patron and their card at the desk.",
        tray:[gTrayBook(title, code, byPhone ? "barcode read over the phone" : "in hand at the desk")] });
      steps.push({ kind:"scan", pane:"Renew Item", activeWizard:"Renew Item",
        instruction:"Item barcode into the Item ID field, then Get Item Information.",
        short:"Item ID, then Get Item Information.",
        hint:"Item barcodes start with 30, Item ID field, then Get Item Information.",
        scan:{ label:"Item ID", code:code, button:"Get Item Information", placeholder:"Scan item",
          genericHint:"That barcode doesn't match “" + title + "”. Check the digits and try again." },
        tray:[gTrayBook(title, code, byPhone ? "barcode read over the phone" : "in hand at the desk")] });
      if (trap === "limit" || trap === "hold-block") {
        var limit = trap === "limit";
        steps.push({ kind:"dialog", pane:"Renew Item", activeWizard:"Renew Item",
          dialogTitle: limit ? "Renewal Limit Reached" : "Renewal Blocked — Item on Hold",
          instruction:"The system says no. Read why before you answer " + first + ".",
          hint: limit
            ? "The renewal limit is reached — the book must come back so others get a turn. No override; explain and offer a hold if they still need it."
            : "A hold queue blocks renewal. The book comes back by its due date for the next reader.",
          panel:gPanel("Item Information", [["Title","“" + esc(title) + "”"],["Checked out to",esc(patron)],
            ["Renewals used", limit ? "3 of 3" : "1 of 3"],["Hold queue", limit ? "0" : "1 waiting"]]),
          dialogBody: limit
            ? "“<b>" + esc(title) + "</b>” has reached its renewal limit (3 of 3). It cannot be renewed again and remains due " + esc(fmtDue(dueDateFromNow(2))) + "."
            : "“<b>" + esc(title) + "</b>” cannot be renewed: another user is waiting in the hold queue. It remains due " + esc(fmtDue(dueDateFromNow(2))) + ".",
          options:[
            gOpt("OK — Explain to Patron", "", true, ""),
            gOpt("Override and Renew Anyway", "", false, limit
              ? "Overriding breaks the limit that gives everyone a turn with popular books. It comes back this time."
              : "Overriding jumps the person waiting in the queue. A held book comes back on time."),
            gOpt("Discharge and Re-check-out", "", false, "That dodges the " + (limit ? "renewal limit" : "hold queue") + " and cheats the next reader. The honest answer is it comes back by " + fmtDue(dueDateFromNow(2)) + ".")
          ] });
        steps.push({ kind:"say", pane:"Renew Item", activeWizard:"Renew Item",
          instruction:"No renewal this time. Break it gently and offer the next best thing.",
          short:"Explain, offer a hold.",
          hint:"Due back " + fmtDue(dueDateFromNow(2)) + (limit ? " — renewal limit reached. Offer to place a hold so they get it again after." : " — someone's waiting. Offer a hold for when it comes back round."),
          panel:gPanel("Renewal Result", [["Title","“" + esc(title) + "”"],["Result","Not renewed"],["Due",esc(fmtDue(dueDateFromNow(2)))]]),
          options:gSay(rep,
            limit ? "“That one's hit its renewal limit, so it needs to come back by " + fmtDue(dueDateFromNow(2)) + ". I can place a hold so you get it again once it's been back.”"
                  : "“That one can't renew — someone's waiting for it — so it's due back " + fmtDue(dueDateFromNow(2)) + ". I can put you in the queue for it again.”",
            [["🔁","“Renewed! Due in three weeks.”","What they wanted to hear","But the system refused — " + (limit ? "renewal limit reached." : "a hold is waiting.") + " Don't promise what the screen didn't do."],
             ["🤷","“Computer says no.”","Technically true","True but unhelpful. Say why, give the due date, offer a hold."]]) });
      } else {
        steps.push({ kind:"confirm", pane:"Renew Item", activeWizard:"Renew Item",
          instruction:"Item loaded, renewals remaining, nobody waiting. Renew it with the Renew Item button, bottom right.",
          short:"Renew the item.",
          hint:"Renew Item, bottom right, commits the new due date. Close would leave it unrenewed.",
          panel:gPanel("Item Information", [["Title","“" + esc(title) + "”"],["Checked out to",esc(patron)],
            ["Current due date",esc(fmtDue(dueDateFromNow(2)))],["Renewals used","1 of 3"],["New due date",esc(newDue)]]),
          confirm:{ label:"Renew Item", wrongLabel:"Close",
            wrongHint:"Close shuts the wizard without renewing — " + first + " leaves thinking it's done. Renew Item commits it." } });
        steps.push({ kind:"say", pane:"Renew Item", activeWizard:"Renew Item",
          instruction:"Renewed. Finish the rep with the new due date.",
          short:"Read back the new due date.",
          hint:"New due date: " + newDue + ".",
          panel:gPanel("Renewal Result", [["Title","“" + esc(title) + "”"],["New due date",esc(newDue)]]),
          options:gSay(rep, "“Renewed — “" + title + "” is now due " + newDue + ".”",
            [["🔁","“Renewed, whenever you're done!”","Relaxed","The system set " + newDue + " — pass the real date on."],
             ["📅","“Due back next week.”","Close enough?","Not close — it's " + newDue + ", three weeks. Match the screen."]]) });
      }
    }
    queue.push({ rep:rep, label:patron + " — " + (mode === "user" ? "Renew User" : "Renew Item"),
      trap: trap ? { "hold-block":"hold blocks renewal", "limit":"renewal limit" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 4. Paying bills (Fern) ---------- */
function buildBillsQueue(used){
  var pool = gPools(used), queue = [];
  /* [mode, trap] mode: all | partial | select | refund */
  var plan = [
    ["all",null],["partial",null],["all",null],["all","near-match"],
    ["select",null],["partial","still-blocked"],["refund",null],
    ["all",null],["partial",null],["all",null]
  ];
  var payTypes = ["Cash","Card","Cash","Card","Cash","Card","—","Check","Cash","Card"];
  plan.forEach(function(cfg, idx){
    var rep = idx + 1, mode = cfg[0], trap = cfg[1];
    var patron = pool.patron(), first = patron.split(" ")[0];
    var card = pool.card();
    var payType = payTypes[idx];
    var bills = trap === "still-blocked" ? [
      { label:"Lost-item charge — “" + pool.title() + "”", amount:14.00, correct:true },
      { label:"Overdue fine — “" + pool.title() + "”", amount:2.50, correct:true },
      { label:"Replacement card fee", amount:3.00, correct:true }
    ] : [
      { label:"Overdue fine — “" + pool.title() + "”", amount:2.50, correct:true },
      { label:"Overdue fine — “" + pool.title() + "”", amount:1.25, correct:true },
      { label:"Replacement card fee", amount:3.00, correct:mode !== "select" }
    ];
    if (mode === "select") bills[2].sub = "patron disputes this one — not paying today";
    var total = bills.reduce(function(n,b){ return n + b.amount; }, 0);
    var selectedTotal = bills.filter(function(b){ return b.correct; })
      .reduce(function(n,b){ return n + b.amount; }, 0);
    var payAmount = mode === "partial" ? 4.00 : selectedTotal;
    var balance = Math.round((total - payAmount) * 100) / 100;
    var steps = [];
    steps.push({ kind:"wizard", wizard:"Pay Bills", pane:"Circulation",
      instruction: mode === "refund"
        ? patron + " found the book they paid a lost-item charge for last month, and brought it back. Money needs to go back to them. First move: Pay Bills, in the Users group of the wizard list."
        : patron + " is at the desk to settle their library bills" +
          (mode === "partial" ? " — they can only manage part of it today." : ".") +
          " First move: Pay Bills, in the Users group of the wizard list.",
      short: patron + " and their bills. Wizard list, Users group.",
      hint:"Bills live in the Pay Bills wizard — Users group. Renew Privilege extends the card; it doesn't take money.",
      tray:[gTrayCard(patron, card)] });
    var scanTray = [gTrayCard(patron, card)];
    var wrongCodes = {};
    if (trap === "near-match") {
      var nearName = patron + " Jr.", nearCard = pool.card();
      scanTray.push(gTrayCard(nearName, nearCard, "a different patron — similar name"));
      wrongCodes[nearCard] = "Careful — that's " + nearName + ", a different patron with a similar name. Paying their bills with " + first + "'s money helps nobody. Check the name on the card: " + patron + ".";
    }
    steps.push({ kind:"scan", pane:"Pay Bills", activeWizard:"Pay Bills",
      instruction:"Load the right patron first: " + patron + "'s card into the User ID field, then Get User Information." +
        (trap === "near-match" ? " Two similar names are floating around this desk — check the card." : ""),
      short:"User ID, then Get User Information.",
      hint:"Card barcodes start with 10. Confirm the name is " + patron + " before money moves.",
      scan:{ label:"User ID", code:card, button:"Get User Information", placeholder:"Scan user card",
        wrong:wrongCodes,
        genericHint:"No user found for that ID. Check the digits on " + patron + "'s card and scan again." },
      tray:scanTray });
    if (mode === "refund") {
      var refundAmt = 18.00;
      steps.push({ kind:"choice", pane:"Pay Bills", activeWizard:"Pay Bills",
        instruction: first + " paid an $18.00 lost-item charge last month; the book just turned up and is back on the shelf. They want their money back. Which function is that?",
        short:"Refund or void?",
        hint:"A refund returns money from a bill that was already paid. A void cancels a payment mistake made today, before it settles. Last month's payment needs a refund.",
        panel:gPanel("Bill History — " + patron, [["Lost-item charge","$18.00"],["Paid","Last month (card)"],["Item","Returned today"]]),
        options:[
          gOpt("Refund Paid Bill", "Money back for a bill already paid", true, ""),
          gOpt("Void Payment", "Cancel a payment made in error", false, "Voiding is for undoing today's mistaken payment before it settles. This was paid last month — that's a refund."),
          gOpt("Pay Bills", "Take another payment", false, "They're owed money, not owing it. Refund Paid Bill sends it back.")
        ] });
      steps.push({ kind:"amount", pane:"Pay Bills", activeWizard:"Pay Bills",
        instruction:"Refund the full lost-item charge: enter the refund amount, then Refund.",
        short:"Enter the refund amount.",
        hint:"The charge was $18.00, so the refund is $18.00.",
        panel:gPanel("Refund Paid Bill", [["Patron",esc(patron)],["Original charge","$18.00"],["Refund to","Original card"]]),
        amount:{ expected:refundAmt, button:"Refund", label:"Refund amount" },
        tray:[{ icon:"🧾", what:"Lost-item charge receipt", note:"$18.00 · paid last month" }] });
      steps.push({ kind:"confirm", pane:"Pay Bills", activeWizard:"Pay Bills",
        instruction:"Check the summary — patron, amount, back to the original card — then confirm the refund.",
        short:"Confirm the refund.",
        hint:"Confirm Refund commits it. Cancel leaves " + first + " out of pocket for a book that's back.",
        panel:gPanel("Confirm Refund", [["Patron",esc(patron)],["Refund","$18.00"],["To","Original card"],["Balance after","$0.00"]]),
        confirm:{ label:"Confirm Refund", wrongLabel:"Cancel",
          wrongHint:"Cancel abandons the refund. Confirm Refund sends the $18.00 back." } });
      steps.push({ kind:"say", pane:"Pay Bills", activeWizard:"Pay Bills",
        instruction:"Refund done. Finish the rep with the receipt line.",
        short:"Finish the rep.",
        hint:"$18.00 back to the original card, balance clear.",
        panel:gPanel("Refund Complete", [["Refunded","$18.00"],["Balance","$0.00"]]),
        options:gSay(rep, "“That's $18.00 refunded to your card, and your balance is clear. Glad the book turned up!”",
          [["🧾","“Payment taken, thank you!”","Wrong direction","Money went back to them — it's a refund, not a payment."],
           ["🤫","Say nothing, hand over a slip","Efficient","Tell them the amount and where it's going: $18.00 to the original card."]]) });
    } else {
      steps.push({ kind:"multi", pane:"Pay Bills", activeWizard:"Pay Bills",
        instruction: mode === "select"
          ? first + " will pay the two overdue fines today but disputes the replacement card fee. Select just the fines, then Pay Selected Bills."
          : mode === "partial"
            ? first + " owes " + gMoney(total) + " across three bills and can pay part today. Select all the bills the payment will go toward, then Pay Selected Bills."
            : first + " wants to clear everything: " + gMoney(total) + " across three bills. Select them all, then Pay Selected Bills.",
        short:"Select the bills being paid.",
        hint: mode === "select"
          ? "The two overdue fines only — leave the disputed card fee unselected."
          : "All three bills — the payment goes toward the whole balance.",
        panel:'<p class="wf-panel-note">Bills for <b>' + esc(patron) + '</b> — total owing <b>' + gMoney(total) + '</b></p>',
        multi:{ rows:bills.map(function(b){
            return { label:b.label, sub:b.sub || "", amt:gMoney(b.amount), correct:b.correct };
          }),
          button:"Pay Selected Bills",
          emptyHint:"Nothing selected yet — tap the bills being paid, then Pay Selected Bills.",
          wrongHint: mode === "select"
            ? "Only the two overdue fines today — the card fee is disputed and stays unselected."
            : "Select all three bills so the payment covers the whole balance." } });
      steps.push({ kind:"amount", pane:"Pay Bills", activeWizard:"Pay Bills",
        instruction: mode === "partial"
          ? first + " hands over " + gMoney(payAmount) + " of the " + gMoney(total) + " owing. Enter the amount actually being paid, then Pay."
          : "Enter the amount being paid — " + gMoney(payAmount) + (mode === "select" ? " for the two fines" : ", the full balance") + " — then Pay.",
        short:"Enter the payment amount.",
        hint:"Amount paid: " + gMoney(payAmount) + (mode === "partial" ? " — a partial payment, leaving " + gMoney(balance) + "." : "."),
        panel:gPanel("Payment", [["Patron",esc(patron)],["Selected bills",gMoney(selectedTotal)],
          ["Total owing",gMoney(total)]]),
        amount:{ expected:payAmount, button:"Pay", label:"Amount paid" },
        tray:[{ icon: payType === "Cash" ? "💵" : payType === "Check" ? "🏦" : "💳",
          what: payType === "Cash" ? "Cash on the desk" : payType === "Check" ? "A check, signed" : "Card ready for the reader",
          note:gMoney(payAmount) }] });
      steps.push({ kind:"choice", pane:"Pay Bills", activeWizard:"Pay Bills",
        instruction:"Payment type — " + first + " is paying by " + payType.toLowerCase() + ". Record it the way the money actually arrived.",
        short:"Payment type: " + payType + ".",
        hint:"They paid by " + payType.toLowerCase() + " — record " + payType + ", or the till won't reconcile tonight.",
        panel:gPanel("Payment", [["Amount",gMoney(payAmount)],["Patron",esc(patron)]]),
        options:["Cash","Card","Check"].map(function(t){
          return gOpt(t, t === "Cash" ? "Notes and coins in the till" : t === "Card" ? "Through the card reader" : "Paper check, banked later",
            t === payType, "They paid by " + payType.toLowerCase() + ". Recording " + t.toLowerCase() + " makes the till summary wrong tonight.");
        }) });
      var stillBlocked = balance > 5;
      steps.push({ kind:"confirm", pane:"Pay Bills", activeWizard:"Pay Bills",
        instruction:"Read the confirmation before committing: patron, amount, payment type, and the balance that will remain.",
        short:"Check, then confirm payment.",
        hint:"Confirm Payment commits it. Check the remaining balance — " + gMoney(balance) + (stillBlocked ? ", which keeps the card blocked (over $5.00)." : "."),
        panel:gPanel("Confirm Payment", [["Patron",esc(patron)],["Paying",gMoney(payAmount) + " by " + payType],
          ["Balance after","<b>" + gMoney(balance) + "</b>"],
          ["Card status", stillBlocked ? '<span class="wf-status-blocked">Still blocked (over $5.00)</span>' : '<span class="wf-status-ok">Clear to borrow</span>']]),
        confirm:{ label:"Confirm Payment", wrongLabel:"Cancel",
          wrongHint:"Cancel throws the payment away after taking the money. Confirm Payment records it." } });
      steps.push({ kind:"say", pane:"Pay Bills", activeWizard:"Pay Bills",
        instruction:"Payment recorded. Finish the rep with the receipt line — amount, remaining balance, and what it means for the card.",
        short:"Receipt line: balance and card status.",
        hint: stillBlocked
          ? gMoney(payAmount) + " paid, " + gMoney(balance) + " left, card still blocked until it's under $5.00."
          : gMoney(payAmount) + " paid, " + gMoney(balance) + " left, card clear.",
        panel:gPanel("Payment Complete", [["Paid",gMoney(payAmount) + " by " + payType],
          ["Balance",gMoney(balance)],["Card", stillBlocked ? "Still blocked" : "Clear"]]),
        options:gSay(rep,
          stillBlocked
            ? "“That's " + gMoney(payAmount) + " paid, thank you. There's " + gMoney(balance) + " left, and the card stays blocked until the balance is under $5.00 — here's your receipt.”"
            : balance > 0
              ? "“That's " + gMoney(payAmount) + " paid. " + gMoney(balance) + " remains, and your card is clear to borrow. Here's your receipt.”"
              : "“All clear — " + gMoney(payAmount) + " paid and your balance is $0.00. Here's your receipt!”",
          [["🧾", stillBlocked ? "“All paid up — happy borrowing!”" : "“Payment taken, thank you!”",
            stillBlocked ? "Reassuring" : "Brief",
            stillBlocked ? "Not yet — " + gMoney(balance) + " remains and the card is still blocked. They need to hear that now, not at the next checkout."
                         : "Give the remaining balance (" + gMoney(balance) + ") and the receipt offer — that's the desk habit."],
           ["💸","“You still owe the full " + gMoney(total) + ".”","Out of date","They just paid " + gMoney(payAmount) + ". The balance is " + gMoney(balance) + "."]]) });
    }
    queue.push({ rep:rep, label:patron + " — " + (mode === "refund" ? "refund" : mode === "partial" ? "partial payment" : mode === "select" ? "selected bills" : "pay all"),
      trap: trap ? { "near-match":"near-match patron", "still-blocked":"balance keeps card blocked" }[trap]
        : (mode === "refund" ? "refund vs void" : mode === "partial" ? "partial payment" : null),
      steps:steps });
  });
  return queue;
}

/* ---------- 5. User records batch (guide: Working with User Records) ----------
   Eight routines in the user-record windows: Basic / Demographics /
   Addresses / Privilege tabs across the top, red Notes label, bordered
   panels with blue section labels, beige table headers, beveled
   bottom-centered buttons. Same ten reps, fading ring, hints, slips,
   timer, streaks and saved bests as the desk-critical drills. */

var U_MONTHS = ["January","February","March","April","May","June","July",
  "August","September","October","November","December"];
function uDob(y, m, d){
  return { year:y, month:m, monthName:U_MONTHS[m - 1], day:d,
    label:d + " " + U_MONTHS[m - 1] + " " + y };
}
var U_DOBS = {
  adult:  [uDob(1991,3,14), uDob(1985,7,2), uDob(1998,11,23), uDob(1979,5,9),
           uDob(2001,1,30), uDob(1988,9,17), uDob(1995,4,6), uDob(1982,12,1),
           uDob(1993,8,25), uDob(1976,6,19)],
  child:  [uDob(2018,5,12), uDob(2019,10,3), uDob(2017,2,21), uDob(2020,8,15)],
  young:  [uDob(2011,6,8), uDob(2010,3,27), uDob(2012,9,14), uDob(2009,12,5)],
  senior: [uDob(1954,4,18), uDob(1949,11,7), uDob(1958,7,29), uDob(1951,1,11)]
};
var U_PROFILES = {
  adult:  { label:"ADULT",       desc:"18 and over",                 who:"an adult" },
  child:  { label:"CHILD",       desc:"under 12 · guardian on record", who:"a child under 12" },
  young:  { label:"YOUNG ADULT", desc:"aged 12–17",                  who:"a young adult, 12 to 17" },
  senior: { label:"SENIOR",      desc:"60 and over",                 who:"a senior, 60 or over" }
};
var U_ADDRESSES = [
  ["12 Bluebell Lane","Bluebell","01012"], ["4 Willow Lane","Bluebell","01014"],
  ["28 Harbour Road","Riverside","01031"], ["7 Pinewood Avenue","Pinewood","01022"],
  ["19 Riverside Walk","Riverside","01033"], ["3 Acorn Close","Bluebell","01015"],
  ["41 Meadow View","Pinewood","01024"], ["9 Station Road","Bluebell","01011"],
  ["16 Orchard Street","Riverside","01035"], ["22 Fern Hollow","Pinewood","01026"]
];
var U_FIRST_NAMES = ["Elena","Marcus","Tomas","Ingrid","Felix","Rosa","Hugo",
  "Clara","Omar","June","Victor","Alma","Silas","Mira"];
function uSurname(name){ var p = name.replace(/^Mr\.\s+|^Mrs\.\s+|^Ms\.\s+/,"").split(" "); return p[p.length - 1]; }
function uFirst(name){ return name.replace(/^Mr\.\s+|^Mrs\.\s+|^Ms\.\s+/,"").split(" ")[0]; }
function uTabs(active, target){ return { active:active, target:target || null }; }
function uRotate(options, rep){
  var n = options.length, k = rep % n;
  return options.slice(k).concat(options.slice(0, k));
}
function uNotes(name, id, profile, status, privilege){
  return '<p class="wf-notes">Notes</p><div class="wf-summary-lines"><div>' +
    '<div><span class="k">Name:</span> <span class="v">' + esc(name || "") + '</span></div>' +
    '<div><span class="k">Id:</span> <span class="v">' + esc(id || "") + '</span></div>' +
    '<div><span class="k">Profile name:</span> <span class="v">' + esc(profile || "") + '</span></div>' +
    '</div><div>' +
    '<div><span class="k">Status:</span> <span class="v">' + (status || "") + '</span></div>' +
    '<div><span class="k">Privilege expires:</span> <span class="v">' + esc(privilege || "") + '</span></div>' +
    '<div><span class="k">Library:</span> <span class="v">BLUEBELL</span></div>' +
    '</div></div>';
}
function uForm(legend, rows){
  return '<div class="wf-groupbox"><span class="wf-legend">' + esc(legend) + '</span>' +
    '<div class="wf-form">' + rows.map(function(r){
      return '<div class="frow"><span class="fk">' + esc(r[0]) +
        (r[2] ? ' <span class="req">*</span>' : '') + ':</span>' +
        '<span class="fv' + (r[1] ? "" : " empty") + '">' + (r[1] ? esc(r[1]) : "—") + '</span></div>';
    }).join("") + '</div></div>';
}
function uAddressRows(addr, primary){
  var rows = [
    ["Address 1", addr[0] + ", " + addr[1] + " " + addr[2] + " (home)"],
    ["Address 2", "Bluebell Library, 1 Market Square (work / school)"],
    ["Address 3", "Email only — no postal address"]
  ];
  return rows.map(function(r, i){
    return [esc(r[0]), esc(r[1]), primary === i ? "<b>Primary</b>" : ""];
  });
}
function uWizardStep(wizard, instruction, short, hint, tray){
  return { kind:"wizard", wizard:wizard, pane:"Circulation",
    instruction:instruction, short:short, hint:hint, tray:tray || [] };
}
function uTabStep(pane, wizard, from, to, instruction, short, hint, panel){
  return { kind:"tab", pane:pane, activeWizard:wizard, tabs:uTabs(from, to),
    instruction:instruction, short:short, hint:hint, panel:panel || "" };
}
function uSaveStep(pane, wizard, activeTab, panel, instruction, short, hint, label, wrongLabel, wrongHint){
  return { kind:"confirm", pane:pane, activeWizard:wizard, tabs:uTabs(activeTab),
    instruction:instruction, short:short, hint:hint, panel:panel,
    confirm:{ label:label || "Save", wrongLabel:wrongLabel || "Close",
      wrongHint:wrongHint || "Close throws away everything you've just entered — nothing is saved until Save. Save first, then Close." } };
}
function uScanUserStep(pane, wizard, activeTab, patron, card, instruction, short, hint, panel, tray, wrong, button, legend){
  return { kind:"scan", pane:pane, activeWizard:wizard, tabs:uTabs(activeTab),
    instruction:instruction, short:short, hint:hint, panel:panel || "",
    scan:{ label:"User ID", code:card, button:button || "Get User Information",
      placeholder:"Scan user card", legend:legend || null, wrong:wrong || {},
      genericHint:"No user found for that ID. Check the digits on " + patron + "'s card and scan again." },
    tray:tray || [gTrayCard(patron, card)] };
}
function uProfileStep(pane, wizard, patron, typeKey, panel){
  var keys = Object.keys(U_PROFILES).filter(function(k){ return k !== typeKey; });
  var wrongs = keys.slice(0, 2).map(function(k){
    return gOpt(U_PROFILES[k].label, U_PROFILES[k].desc, false,
      U_PROFILES[k].label + " is for " + U_PROFILES[k].who + ". " + patron + " is " +
      U_PROFILES[typeKey].who + " — profile " + U_PROFILES[typeKey].label +
      ". The profile drives loan limits and fines, so it has to match the person.");
  });
  return { kind:"choice", pane:pane, activeWizard:wizard, tabs:uTabs("Basic"),
    instruction:"Profile time. " + patron + " is " + U_PROFILES[typeKey].who +
      " — pick the profile that matches the person in front of you.",
    short:"Profile: " + U_PROFILES[typeKey].label + ".",
    hint:"Profile " + U_PROFILES[typeKey].label + " — " + U_PROFILES[typeKey].desc + ".",
    panel:panel,
    options:uRotate([gOpt(U_PROFILES[typeKey].label, U_PROFILES[typeKey].desc, true, "")].concat(wrongs),
      patron.length) };
}
function uDobStep(pane, wizard, patron, dob, panel){
  return { kind:"calendar", pane:pane, activeWizard:wizard, tabs:uTabs("Demographics"),
    instruction:"Demographics tab: birth date. The form says " + dob.label +
      " — pick that day on the calendar gadget.",
    short:"Birth date: " + dob.label + ". Calendar gadget.",
    hint:"The calendar is open at " + dob.monthName + " " + dob.year + " — pick day " + dob.day + ".",
    panel:panel,
    calendar:{ year:dob.year, month:dob.month, monthName:dob.monthName, day:dob.day,
      label:"Birth date", legend:"Demographics",
      wrongHint:"That's not " + patron + "'s birth date — the form says " + dob.label +
        ". A wrong birth date breaks identity checks later, so pick day " + dob.day + "." } };
}
function uPrimaryAddressStep(pane, wizard, patron, addr, trapPrimary){
  var panel = gTable("Addresses on record", ["Address","Details",""], uAddressRows(addr, trapPrimary ? 1 : -1));
  return { kind:"choice", pane:pane, activeWizard:wizard, tabs:uTabs("Addresses"),
    instruction: trapPrimary
      ? "Addresses tab — look carefully. The home address is Address 1, but the screen has Address 2 marked Primary. Notices would go to the wrong place. Fix it."
      : "Addresses tab. The home address is Address 1 — mark it as the primary address so notices and letters go there.",
    short:"Primary address: Address 1 (home).",
    hint:"Address 1 is home — that's the primary. Address 2 is work or school, Address 3 is email only.",
    panel:panel,
    options:uRotate([
      gOpt("Address 1 — Primary", addr[0] + ", " + addr[1] + " (home)", true, ""),
      gOpt("Address 2 — Primary", "Work / school address", false,
        "That sends overdue notices to work or school. Home — Address 1 — is the primary address."),
      gOpt("Leave primary unselected", "Sort it out later", false,
        "No primary address means notices have nowhere reliable to go. Mark Address 1, the home address, as Primary now.")
    ], patron.length + 1) };
}

/* ---------- 5a. User Registration (Fern) ---------- */
function buildRegisterQueue(used){
  var pool = gPools(used), queue = [];
  /* [profileType, trap] */
  var plan = [
    ["adult",null],["adult",null],["child",null],["adult","duplicate"],
    ["senior","missing"],["young",null],["adult","primary"],["child","profile"],
    ["adult",null],["senior","duplicate"]
  ];
  plan.forEach(function(cfg, idx){
    var rep = idx + 1, typeKey = cfg[0], trap = cfg[1];
    var patron = pool.patron();
    if (typeKey === "child" || typeKey === "young")
      patron = patron.replace(/^Mr\.\s+|^Mrs\.\s+|^Ms\.\s+/, "");
    var first = uFirst(patron), surname = uSurname(patron);
    var dobs = U_DOBS[typeKey], dob = dobs[idx % dobs.length];
    var addr = U_ADDRESSES[idx % U_ADDRESSES.length];
    var card = pool.card(), spareCard = pool.card();
    var phone = "555-01" + (20 + idx * 3);
    var expiry = fmtDue(dueDateFromNow(365));
    var formTray = [{ icon:"📝", what:"Registration form — " + patron,
      note:"Born " + dob.label + " · " + addr[0] + ", " + addr[1] + " · " + phone }];
    var steps = [];
    steps.push(uWizardStep("User Registration",
      patron + " would like to join the library — form filled in, new card ready. First move: User Registration, in the Users group of the wizard list.",
      patron + " is joining. Wizard list, Users group.",
      "Joining a new patron lives in the User Registration wizard — Users group. Copy User is for family members of existing patrons.",
      formTray));
    steps.push({ kind:"entry", pane:"User Registration", activeWizard:"User Registration",
      tabs:uTabs("Basic"),
      instruction:"Basic tab first: type the name exactly as it is on the form — " + patron + " — then Next.",
      short:"Basic tab: name, then Next.",
      hint:"Name as on the form: " + patron + ". Surname spelling matters — it's how they'll be found later.",
      panel:uNotes("", "", "", "", "") +
        uForm("Basic", [["Name","",true],["User ID","",true],["Profile","",true]]),
      entry:{ label:"Name", button:"Next", legend:"Basic", placeholder:"Type the patron's name",
        accept:[surname],
        emptyHint:"Name is a required field — the record can't be saved without it. Type " + patron + " as on the form.",
        genericHint:"That doesn't match the form. It says " + patron + " — check the surname spelling and type it again." },
      tray:formTray });
    steps.push(uScanUserStep("User Registration", "User Registration", "Basic", patron, card,
      "Now the User ID: scan the barcode on the new card from the desk tray, then Next. This number is theirs from today on.",
      "User ID: scan the new card, then Next.",
      "New card barcodes start with 10, User ID field, then Next.",
      uForm("Basic", [["Name",patron,true],["User ID","",true],["Profile","",true]]),
      [gTrayCard(patron, card, "new card, not yet issued")], null, "Next", "Basic"));
    if (trap === "duplicate") {
      steps.push({ kind:"dialog", pane:"User Registration", activeWizard:"User Registration",
        tabs:uTabs("Basic"), dialogTitle:"Duplicate User ID",
        instruction:"An alert — that barcode is already on another patron's record. Read it before you click: this is exactly the muddle the alert exists to prevent.",
        short:"Duplicate User ID alert. Read it.",
        hint:"The ID already belongs to someone else. Scan a different new card — never overwrite or share an ID.",
        panel:uForm("Basic", [["Name",patron,true],["User ID",card,true],["Profile","",true]]),
        dialogBody:"User ID <b>" + esc(card) + "</b> already exists on another user record. Each user must have a unique User ID.",
        options:[
          gOpt("Scan a Different New Card", "", true, ""),
          gOpt("Overwrite the Existing Record", "", false,
            "That would wipe another patron's record and hand their history to " + first + ". A fresh card with a fresh barcode is the fix."),
          gOpt("Save Anyway — Share the ID", "", false,
            "Two patrons, one ID: checkouts, holds and bills would merge into one tangle. Scan a different new card.")
        ],
        feedbackAfter:"💳 Good catch — that card goes back in the drawer. Fresh card, fresh barcode." });
      steps.push(uScanUserStep("User Registration", "User Registration", "Basic", patron, spareCard,
        "Take the spare new card from the tray and scan its barcode into the User ID field, then Next.",
        "User ID: scan the spare card, then Next.",
        "The spare card's barcode — a different number from the duplicate.",
        uForm("Basic", [["Name",patron,true],["User ID","",true],["Profile","",true]]),
        [gTrayCard(patron, spareCard, "spare new card")], null, "Next", "Basic"));
      card = spareCard;
    }
    steps.push(uProfileStep("User Registration", "User Registration", patron, typeKey,
      uForm("Basic", [["Name",patron,true],["User ID",card,true],["Profile","",true],
        ["Guardian", typeKey === "child" ? "Named on the form" : "—"] ])));
    steps.push(uTabStep("User Registration", "User Registration", "Basic", "Demographics",
      "Basic tab done. Birth date lives on the Demographics tab — across the top of the window, second tab.",
      "Demographics tab for the birth date.",
      "Tabs run Basic, Demographics, Addresses, Privilege. Birth date is Demographics.",
      uForm("Basic", [["Name",patron],["User ID",card],["Profile",U_PROFILES[typeKey].label]])));
    steps.push(uDobStep("User Registration", "User Registration", patron, dob,
      uForm("Demographics", [["Birth date","",true],
        ["Guardian", typeKey === "child" ? "Named on the form" : "—"] ])));
    steps.push(uTabStep("User Registration", "User Registration", "Demographics", "Addresses",
      "Birth date in. Now the Addresses tab — third across the top — to set the primary address.",
      "Addresses tab next.",
      "Addresses is the third tab: Basic, Demographics, Addresses, Privilege.",
      uForm("Demographics", [["Birth date",dob.label]])));
    steps.push(uPrimaryAddressStep("User Registration", "User Registration", patron, addr, trap === "primary"));
    if (trap === "missing") {
      steps.push({ kind:"dialog", pane:"User Registration", activeWizard:"User Registration",
        tabs:uTabs("Addresses"), dialogTitle:"Required Field Missing",
        instruction:"You reach for Save and the system stops you: a required field is empty. Read which one — the form in front of you has it.",
        short:"Required field missing alert.",
        hint:"Phone is required and it's on the form: " + phone + ". Go back and add it — saving without it loses the contact number.",
        panel:gTable("Addresses on record", ["Address","Details",""], uAddressRows(addr, 0)),
        dialogBody:"Cannot save: required field <b>Phone</b> is empty. Complete all required fields (marked *) before saving.",
        options:[
          gOpt("Go Back and Add the Phone", "", true, ""),
          gOpt("Save Without It", "", false,
            "The system won't save a record with a required field empty — and without a phone there's no way to reach " + first + " about holds. Add it from the form."),
          gOpt("Close and Start Again", "", false,
            "That throws away the whole registration over one field. Go back, add the phone, save.")
        ],
        feedbackAfter:"📞 Back to the Basic tab to add the phone from the form." });
      steps.push({ kind:"entry", pane:"User Registration", activeWizard:"User Registration",
        tabs:uTabs("Basic"),
        instruction:"Basic tab again: type the phone number from the form — " + phone + " — then Next.",
        short:"Add the phone: " + phone + ".",
        hint:"Phone from the form: " + phone + ".",
        panel:uForm("Basic", [["Name",patron],["User ID",card],
          ["Profile",U_PROFILES[typeKey].label],["Phone","",true]]),
        entry:{ label:"Phone", button:"Next", legend:"Basic", placeholder:"555-01xx",
          accept:[phone.replace(/\D/g,"").slice(-4)],
          emptyHint:"Phone is the required field the alert named — it can't stay blank. It's " + phone + " on the form.",
          genericHint:"That doesn't match the form. The phone number is " + phone + " — type it exactly." },
        tray:formTray });
    }
    steps.push(uSaveStep("User Registration", "User Registration", "Addresses",
      uNotes(patron, card, U_PROFILES[typeKey].label,
        '<span class="wf-status-ok">OK</span>', expiry) +
      gTable("Addresses on record", ["Address","Details",""], uAddressRows(addr, 0)),
      "Everything's in: name, User ID, profile, birth date, primary address. Save commits the new record — bottom center. Close would discard it all.",
      "Save the new record.",
      "Save commits the registration. Close discards it and " + first + " leaves without a record.",
      "Save", "Close",
      "Close discards the whole registration — name, barcode, birth date, all of it. Save first, then Close."));
    steps.push({ kind:"say", pane:"User Registration", activeWizard:"User Registration",
      tabs:uTabs("Addresses"),
      instruction:"Record saved and the card is live. Welcome " + first + " properly — profile and expiry included.",
      short:"Welcome them: card live, expiry date.",
      hint:"Card active, profile " + U_PROFILES[typeKey].label + ", privilege until " + expiry + ".",
      panel:uNotes(patron, card, U_PROFILES[typeKey].label,
        '<span class="wf-status-ok">OK</span>', expiry),
      options:gSay(rep,
        "“Welcome to Bluebell Library! Your card is active now — privilege runs until " + expiry + ", and we'll confirm your address when you renew.”",
        [["🪪","“Card's done. Next!”","Efficient","A new member deserves the welcome and the expiry date — " + expiry + " — so renewal never surprises them."],
         ["📅","“Your card never expires.”","Reassuring","It does — privilege runs to " + expiry + ", then it's a quick address confirmation and renewal. Say so now."]]) });
    queue.push({ rep:rep, label:patron + " — new " + U_PROFILES[typeKey].label + " record",
      trap: trap ? { "duplicate":"duplicate User ID", "missing":"missing required field",
        "primary":"primary address wrong", "profile":"wrong-profile temptation" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 5b. Copy User (Dewey) ---------- */
function buildCopyUserQueue(used){
  var pool = gPools(used), queue = [];
  /* [trap] null | shared-address | another */
  var plan = [null,null,null,"shared-address",null,null,"another",null,"shared-address","another"];
  plan.forEach(function(trap, idx){
    var rep = idx + 1;
    var existing = pool.patron(), surname = uSurname(existing);
    var newFirst = U_FIRST_NAMES[(idx * 3 + 1) % U_FIRST_NAMES.length];
    if (newFirst === uFirst(existing)) newFirst = U_FIRST_NAMES[(idx * 3 + 2) % U_FIRST_NAMES.length];
    var newcomer = newFirst + " " + surname;
    var addr = U_ADDRESSES[(idx + 3) % U_ADDRESSES.length];
    var oldCard = pool.card(), newCard = pool.card();
    var dob = U_DOBS.adult[(idx + 4) % U_DOBS.adult.length];
    var phone = "555-01" + (31 + idx * 2);
    var expiry = fmtDue(dueDateFromNow(365));
    var steps = [];
    steps.push(uWizardStep("Copy User",
      newcomer + " is joining, and their family member " + existing + " already has a card — same home address, same phone. Copying the record carries those details over. First move: Copy User, Users group.",
      newcomer + " joins via family. Wizard list, Users group.",
      "Copy User clones an existing record so shared address and phone carry over. User Registration would mean retyping everything.",
      [gTrayCard(existing, oldCard, "existing family member"),
       { icon:"📝", what:"New member: " + newcomer, note:"Born " + dob.label + " · same address & phone" }]));
    steps.push(uScanUserStep("Copy User", "Copy User", "Basic", existing, oldCard,
      "Load the existing family member first: " + existing + "'s card into the User ID field, then Get User Information.",
      "User ID: existing member, then Get User Information.",
      "The existing member's card — the record you're copying from.",
      uNotes("", "", "", "", ""), null, null, null, "Identify user"));
    steps.push({ kind:"choice", pane:"Copy User", activeWizard:"Copy User", tabs:uTabs("Basic"),
      instruction: existing + "'s record is loaded. Now clone it for " + newcomer + " — without touching the original.",
      short:"Clone/copy this user.",
      hint:"Clone/Copy This User makes a new record from this one. Modify would edit " + existing + "'s own record.",
      panel:uNotes(existing, oldCard, "ADULT", '<span class="wf-status-ok">OK</span>', expiry) +
        uForm("Basic", [["Name",existing],["Address",addr[0] + ", " + addr[1]],["Phone",phone]]),
      options:uRotate([
        gOpt("Clone/Copy This User", "New record, shared details carried over", true, ""),
        gOpt("Modify This User", "Edit " + existing + "'s record", false,
          "That edits the original — " + existing + " would end up with " + newcomer + "'s name on their card. Clone/Copy makes a separate record."),
        gOpt("Register a Brand-New User", "Type everything from scratch", false,
          "It works, but retyping the shared address and phone invites typos. Clone/Copy carries them over exactly.")
      ], rep) });
    steps.push({ kind:"entry", pane:"Copy User", activeWizard:"Copy User", tabs:uTabs("Basic"),
      instruction:"The copy opens on the Basic tab with " + existing + "'s details filled in. The name must change: type " + newcomer + ", then Next. Address and phone stay — they're shared.",
      short:"Basic tab: change the name to " + newcomer + ".",
      hint:"New name: " + newcomer + ". Forgetting this step leaves two records with the same name.",
      panel:uForm("Basic", [["Name",existing,true],["User ID",oldCard,true],
        ["Address",addr[0] + ", " + addr[1]],["Phone",phone]]),
      entry:{ label:"Name", button:"Next", legend:"Basic", placeholder:"Type the new member's name",
        accept:[newFirst],
        emptyHint:"The copied name can't stay — two records, one name, endless confusion. Type " + newcomer + ".",
        genericHint:"That still reads like the original record. The new member is " + newcomer + " — type their name." },
      tray:[{ icon:"📝", what:"New member: " + newcomer, note:"Born " + dob.label }] });
    var wrongOld = {};
    wrongOld[oldCard] = "That's " + existing + "'s barcode — the copy can't share the original's User ID. Scan " + newcomer + "'s new card instead.";
    steps.push(uScanUserStep("Copy User", "Copy User", "Basic", newcomer, newCard,
      "And the User ID must change too: scan " + newcomer + "'s new card from the tray, then Next. The old card is sitting there as well — mind which one you pick up.",
      "User ID: scan the new card, then Next.",
      "The new card's barcode. The original's ID stays with the original.",
      uForm("Basic", [["Name",newcomer,true],["User ID",oldCard,true],
        ["Address",addr[0] + ", " + addr[1]],["Phone",phone]]),
      [gTrayCard(newcomer, newCard, "new card"), gTrayCard(existing, oldCard, "original — not this one")],
      wrongOld, "Next", "Basic"));
    steps.push(uTabStep("Copy User", "Copy User", "Basic", "Demographics",
      "Name and ID are " + newcomer + "'s own now. Their birth date goes on the Demographics tab.",
      "Demographics tab for the birth date.",
      "Demographics is the second tab across the top.",
      uForm("Basic", [["Name",newcomer],["User ID",newCard],["Phone",phone]])));
    steps.push(uDobStep("Copy User", "Copy User", newcomer, dob,
      uForm("Demographics", [["Birth date","",true]])));
    steps.push(uTabStep("Copy User", "Copy User", "Demographics", "Addresses",
      "Now the Addresses tab — the shared home address should already be there, carried over from the copy.",
      "Addresses tab: check the carried-over address.",
      "Addresses is the third tab across the top.",
      uForm("Demographics", [["Birth date",dob.label]])));
    if (trap === "shared-address") {
      steps.push({ kind:"choice", pane:"Copy User", activeWizard:"Copy User", tabs:uTabs("Addresses"),
        instruction:"As you check the address, " + newcomer + " says: “We've actually moved — new street. Just update it on mine.” Careful: what does editing the address here do?",
        short:"Family moved. What does editing here do?",
        hint:"Editing the copy changes only the copy. The original record still holds the old address until it's updated separately — flag it, don't assume.",
        panel:gTable("Addresses on record", ["Address","Details",""], uAddressRows(addr, 0)),
        options:uRotate([
          gOpt("Update the Copy, Flag the Original", "New address here; original needs its own update", true, ""),
          gOpt("Update Here — It Fixes Both Records", "Shared address, one edit", false,
            "It doesn't. The copy is its own record now — editing it leaves " + existing + "'s record pointing at the old house. Update here and flag the original for its own update."),
          gOpt("Leave the Old Address on Both", "Avoid the fuss", false,
            "Notices would go to a house the family left. Update the copy now and flag the original — two small edits beat lost letters.")
        ], rep) });
    } else {
      steps.push(uPrimaryAddressStep("Copy User", "Copy User", newcomer, addr, false));
    }
    steps.push(uSaveStep("Copy User", "Copy User", "Addresses",
      uNotes(newcomer, newCard, "ADULT", '<span class="wf-status-ok">OK</span>', expiry) +
      gTable("Addresses on record", ["Address","Details",""], uAddressRows(addr, 0)),
      "The copy is its own person now: new name, new User ID, shared address and phone carried over. Save commits it.",
      "Save the copied record.",
      "Save commits the new record. Close discards the copy and " + newcomer + " has no card.",
      "Save", "Close",
      "Close discards the copy before it's saved — all that careful name-and-ID changing, gone. Save first."));
    steps.push({ kind:"choice", pane:"Copy User", activeWizard:"Copy User", tabs:uTabs("Addresses"),
      instruction: trap === "another"
        ? "Saved. And there's another sibling waiting at the desk with the same address. The window offers Clone/Copy This User to Another, or Close. Which fits?"
        : "Saved. Nobody else is joining today. The window offers Clone/Copy This User to Another, or Close. Which fits?",
      short: trap === "another" ? "Another sibling waiting — clone again or close?" : "Done — clone again or close?",
      hint: trap === "another"
        ? "Another family member, same shared details: Clone/Copy This User to Another starts the next copy straight away."
        : "Nobody else joining: Close finishes cleanly. Cloning again would create a record nobody asked for.",
      panel:uNotes(newcomer, newCard, "ADULT", '<span class="wf-status-ok">OK</span>', expiry),
      options:uRotate([
        gOpt("Clone/Copy This User to Another", "Start another family copy", trap === "another",
          "Nobody else is joining — that would clone a record with no owner. Close finishes the job."),
        gOpt("Close", "Finish here", trap !== "another",
          "There's another sibling waiting with the same address — Clone/Copy This User to Another keeps the rhythm and the shared details.")
      ], rep + 1) });
    steps.push({ kind:"say", pane:"Copy User", activeWizard:"Copy User", tabs:uTabs("Addresses"),
      instruction:"Finish the rep at the desk: whose card is whose, and what carried over.",
      short:"Read back: new card, shared details.",
      hint: newcomer + "'s own card and ID, family address and phone carried over" +
        (trap === "another" ? ", and the next sibling's copy is started." : "."),
      panel:uNotes(newcomer, newCard, "ADULT", '<span class="wf-status-ok">OK</span>', expiry),
      options:gSay(rep,
        trap === "another"
          ? "“That's your own card, " + newFirst + " — same family address and phone on file. Now let's copy it again for your sibling.”"
          : "“That's your own card, " + newFirst + " — your name and barcode, with the family address and phone already on file. Welcome!”",
        [["👨‍👩‍👧","“You share your family member's card now.”","Cosy","No — the copy has its own name and User ID. Sharing a card merges checkouts and bills."],
         ["🪪","“Card done, off you go.”","Brief","Tell them what carried over — address and phone — so they know the record is complete."]]) });
    queue.push({ rep:rep, label:newcomer + " — copied from " + existing,
      trap: trap ? { "shared-address":"shared-address edit", "another":"clone another sibling" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 5c. Modify User (Fern) ---------- */
function buildModifyUserQueue(used){
  var pool = gPools(used), queue = [];
  /* [privilegeTask, trap] task: pin | expiry ; trap: near-match | pin-override | hurry */
  var plan = [
    ["pin",null],["expiry",null],["pin",null],["pin","near-match"],
    ["expiry",null],["pin","pin-override"],["expiry","hurry"],["pin",null],
    ["expiry","near-match"],["pin","pin-override"]
  ];
  plan.forEach(function(cfg, idx){
    var rep = idx + 1, task = cfg[0], trap = cfg[1];
    var patron = pool.patron(), first = uFirst(patron);
    var card = pool.card(), nearCard = pool.card();
    var addr = U_ADDRESSES[(idx + 5) % U_ADDRESSES.length];
    var oldPhone = "555-01" + (40 + idx), newPhone = "555-01" + (70 + idx * 2);
    var wrongPhone = "555-01" + (71 + idx * 2);
    var expiry = fmtDue(dueDateFromNow(180));
    var newExpiry = fmtDue(dueDateFromNow(545));
    var steps = [];
    steps.push(uWizardStep("Modify User",
      patron + " needs their record updated — new phone, and " +
      (task === "pin" ? "a PIN change." : "their privilege expiry looked at.") +
      " First move: Modify User, Users group.",
      patron + "'s record needs changes. Wizard list, Users group.",
      "Editing an existing record is Modify User. Display User only looks; User Registration creates a new one.",
      [gTrayCard(patron, card)]));
    var tray = [gTrayCard(patron, card)], wrong = {};
    if (trap === "near-match") {
      var nearName = patron + " Jr.";
      tray.push(gTrayCard(nearName, nearCard, "a different patron — similar name"));
      wrong[nearCard] = "Careful — that's " + nearName + ", a different patron. Modifying their record with " + first + "'s details corrupts two records at once. Check the name on the card: " + patron + ".";
    }
    steps.push(uScanUserStep("Modify User", "Modify User", "Basic", patron, card,
      "Load the right record: " + patron + "'s card into the User ID field, then Get User Information." +
      (trap === "near-match" ? " Two similar names are floating around this desk — check the card." : ""),
      "User ID, then Get User Information.",
      "Card barcodes start with 10. Confirm the name is " + patron + " before changing anything.",
      uNotes("", "", "", "", ""), tray, wrong, null, "Identify user"));
    steps.push({ kind:"choice", pane:"Modify User", activeWizard:"Modify User", tabs:uTabs("Basic"),
      instruction:"Basic tab: the phone number. The record shows " + oldPhone + "; " + first +
        " says the new number is " + newPhone + ". Update the Phone field.",
      short:"Basic tab: update the phone.",
      hint:"New phone: " + newPhone + ". One digit off and hold notices go to a stranger.",
      panel:uNotes(patron, card, "ADULT", '<span class="wf-status-ok">OK</span>', expiry) +
        uForm("Basic", [["Name",patron],["Phone",oldPhone],["Address",addr[0] + ", " + addr[1]]]),
      options:uRotate([
        gOpt("Phone: " + newPhone, "The new number " + first + " gave you", true, ""),
        gOpt("Phone: " + wrongPhone, "Close — check the digits", false,
          "One digit out: that's " + wrongPhone + ", not " + newPhone + ". Read numbers back digit by digit."),
        gOpt("Leave phone as " + oldPhone, "The old number", false,
          "That's the number they're replacing — hold notices would keep going to a dead phone. Update it to " + newPhone + ".")
      ], rep) });
    steps.push(uTabStep("Modify User", "Modify User", "Basic", "Privilege",
      task === "pin"
        ? "Phone updated. The PIN lives on the Privilege tab — last tab across the top."
        : "Phone updated. Privilege expiry lives on the Privilege tab — last tab across the top.",
      "Privilege tab next.",
      "Tabs run Basic, Demographics, Addresses, Privilege. PIN and expiry are Privilege.",
      uForm("Basic", [["Name",patron],["Phone",newPhone]])));
    if (trap === "pin-override") {
      steps.push({ kind:"dialog", pane:"Modify User", activeWizard:"Modify User",
        tabs:uTabs("Privilege"), dialogTitle:"Override Required",
        instruction:"The PIN change asks for an override. Overrides exist for a reason — what has to happen before you use one?",
        short:"PIN override alert. What first?",
        hint:"Verify identity first — card plus a detail like birth date or street — then override. Overriding on trust hands the account to whoever asks.",
        panel:uForm("Privilege", [["PIN","••••"],["Privilege expires",expiry]]),
        dialogBody:"Changing the PIN for <b>" + esc(patron) + "</b> requires an override. Verify the patron's identity before proceeding.",
        options:[
          gOpt("Verify Identity, Then Override", "", true, ""),
          gOpt("Override Without Checking", "", false,
            "Anyone could walk in, claim to be " + first + ", and take over the account. Verify identity — card plus birth date or street — then override."),
          gOpt("Refuse the PIN Change", "", false,
            "The patron is here and can prove who they are. Verify, override, change the PIN — that's the routine.")
        ],
        feedbackAfter:"🛡️ Identity verified — card and birth date match. Override away." });
    }
    if (task === "pin") {
      steps.push({ kind:"choice", pane:"Modify User", activeWizard:"Modify User", tabs:uTabs("Privilege"),
        instruction:"Privilege tab: set the new PIN " + first + " chose, entered twice so a typo can't lock them out.",
        short:"Privilege tab: new PIN, entered twice.",
        hint:"Patron's chosen PIN, entered twice to confirm. Never their birth year, never a default left in place.",
        panel:uForm("Privilege", [["PIN","••••"],["Privilege expires",expiry]]),
        options:uRotate([
          gOpt("Enter New PIN Twice", "Patron's choice, confirmed", true, ""),
          gOpt("Set PIN to Birth Year", "Easy to remember", false,
            "Birth year is the first thing a guesser tries — and it's printed in the record. The patron chooses a PIN and enters it twice."),
          gOpt("Leave the Default PIN", "Change it later", false,
            "A default PIN is no PIN at all. Set the patron's chosen PIN now, twice, while they're here.")
        ], rep + 1) });
    } else {
      steps.push({ kind:"choice", pane:"Modify User", activeWizard:"Modify User", tabs:uTabs("Privilege"),
        instruction:"Privilege tab: expiry shows " + expiry + ". " + first +
          " has confirmed their address with you just now, so the privilege can be extended. Set the new expiry.",
        short:"Privilege tab: extend the expiry.",
        hint:"Address confirmed, so extend to " + newExpiry + ". Shortening or leaving it strands the patron at the next checkout.",
        panel:uForm("Privilege", [["PIN","••••"],["Privilege expires",expiry]]),
        options:uRotate([
          gOpt("Privilege expires: " + newExpiry, "Extended after address confirmation", true, ""),
          gOpt("Leave expiry as " + expiry, "No change", false,
            "They confirmed their address precisely so the privilege could extend. Leaving " + expiry + " blocks them again soon."),
          gOpt("Expire the privilege today", "Start fresh", false,
            "That blocks a patron in good standing. Extend to " + newExpiry + ".")
        ], rep + 1) });
    }
    steps.push(uTabStep("Modify User", "Modify User", "Privilege", "Addresses",
      "Privilege sorted. Quick check of the Addresses tab before saving — primary address still home?",
      "Addresses tab: check the primary.",
      "Addresses is the third tab across the top.",
      uForm("Privilege", task === "pin"
        ? [["PIN","•••• (new)"],["Privilege expires",expiry]]
        : [["PIN","••••"],["Privilege expires",newExpiry]])));
    steps.push(uPrimaryAddressStep("Modify User", "Modify User", patron, addr, false));
    steps.push(uSaveStep("Modify User", "Modify User", "Addresses",
      uNotes(patron, card, "ADULT", '<span class="wf-status-ok">OK</span>',
        task === "pin" ? expiry : newExpiry) +
      gPanel("Unsaved changes", [["Phone",esc(newPhone)],
        [task === "pin" ? "PIN" : "Privilege expires", task === "pin" ? "Changed" : esc(newExpiry)],
        ["Primary address","Address 1 (home)"]]),
      trap === "hurry"
        ? first + " is in a hurry and the queue is growing — tempting to just Close. Look at the unsaved changes list first. What commits them?"
        : "Changes made on three tabs. What commits them to the record — Save, or Close?",
      "Save the changes before Close.",
      "Save commits every tab's changes. Close without saving silently discards them all.",
      "Save", "Close",
      "Close without Save discards the phone change and the " +
      (task === "pin" ? "PIN change" : "new expiry") +
      " — the record keeps the old details and nobody knows until it matters. Save first, then Close."));
    steps.push({ kind:"say", pane:"Modify User", activeWizard:"Modify User", tabs:uTabs("Addresses"),
      instruction:"Saved. Read back what changed so " + first + " can spot a mistake while they're still here.",
      short:"Read back the changes.",
      hint:"Phone " + newPhone + (task === "pin" ? ", PIN changed." : ", privilege to " + newExpiry + "."),
      panel:gPanel("Changes Saved", [["Phone",esc(newPhone)],
        [task === "pin" ? "PIN" : "Privilege expires", task === "pin" ? "Changed" : esc(newExpiry)]]),
      options:gSay(rep,
        task === "pin"
          ? "“All saved — phone updated to " + newPhone + " and your new PIN is set. Anything else?”"
          : "“All saved — phone updated to " + newPhone + " and your privilege now runs to " + newExpiry + ".”",
        [["✏️","“Done, next please!”","Brisk","Read the changes back — a wrong digit caught now beats a missed hold notice later."],
         ["📞","“We kept your old phone number.”","Out of date","The record now holds " + newPhone + ". Match what you saved."]]) });
    queue.push({ rep:rep, label:patron + " — " + (task === "pin" ? "phone + PIN" : "phone + expiry"),
      trap: trap ? { "near-match":"near-match patron", "pin-override":"PIN override",
        "hurry":"forgetting to Save" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 5d. Confirm Address (Barnaby) ---------- */
function buildConfirmAddrQueue(used){
  var pool = gPools(used), queue = [];
  /* [trap] null | moved | wrong-tab | hurry */
  var plan = [null,null,null,"moved",null,"wrong-tab",null,"hurry",null,"moved"];
  plan.forEach(function(trap, idx){
    var rep = idx + 1;
    var patron = pool.patron(), first = uFirst(patron);
    var card = pool.card();
    var addr = U_ADDRESSES[(idx + 1) % U_ADDRESSES.length];
    var newAddr = U_ADDRESSES[(idx + 6) % U_ADDRESSES.length];
    var expiry = fmtDue(dueDateFromNow(365));
    var steps = [];
    steps.push(uWizardStep("Confirm Address",
      patron + "'s address on file is due for confirmation before their privilege renews. First move: Confirm Address, Users group.",
      patron + "'s address needs confirming. Wizard list, Users group.",
      "Address confirmation has its own wizard — Confirm Address, Users group. Modify User edits fields but doesn't mark the address confirmed.",
      [gTrayCard(patron, card)]));
    steps.push(uScanUserStep("Confirm Address", "Confirm Address", "Basic", patron, card,
      "Load the record: " + patron + "'s card into the User ID field, then Get User Information.",
      "User ID, then Get User Information.",
      "Card barcodes start with 10, User ID field, then Get User Information.",
      uNotes("", "", "", "", ""), null, null, null, "Identify user"));
    steps.push({ kind:"choice", pane:"Confirm Address", activeWizard:"Confirm Address",
      tabs:uTabs("Basic"),
      instruction: trap === "hurry"
        ? "The queue is long and " + first + " is tapping their foot. The address on screen looks perfectly fine. What's the honest way to confirm it?"
        : "The record shows " + addr[0] + ", " + addr[1] + ". Confirming means checking with the patron — how do you do it?",
      short:"Verify the address with the patron.",
      hint:"Ask " + first + " to confirm the street and town out loud. Clicking Confirm because it looks fine confirms nothing.",
      panel:uNotes(patron, card, "ADULT", '<span class="wf-status-ok">OK</span>', expiry) +
        uForm("Basic", [["Name",patron],["Address on file",addr[0] + ", " + addr[1] + " " + addr[2]]]),
      options:uRotate([
        gOpt("Ask Them to Confirm Street & Town", "“Still at " + addr[0] + "?”", true, ""),
        gOpt("Click Confirm — It Looks Fine", "Save everyone time", false,
          "That confirms your eyesight, not their address. If they moved, notices go to the old house and the record lies. Ask them: still at " + addr[0] + "?"),
        gOpt("Confirm It Next Visit", "Leave it pending", false,
          "They're standing here now — ten seconds of asking beats a pending flag that blocks renewal later.")
      ], rep) });
    steps.push(uTabStep("Confirm Address", "Confirm Address", "Basic", "Addresses",
      trap === "moved"
        ? first + " says: “Actually, we've moved — " + newAddr[0] + ", " + newAddr[1] + " now.” The address needs updating before it can be confirmed. Addresses tab."
        : first + " confirms: still at " + addr[0] + ". Now the Addresses tab to mark it confirmed.",
      "Addresses tab next.",
      "Addresses is the third tab across the top.",
      uForm("Basic", [["Name",patron],
        ["Address on file",addr[0] + ", " + addr[1] + " " + addr[2]]]),
      ));
    if (trap === "moved") {
      steps.push({ kind:"choice", pane:"Confirm Address", activeWizard:"Confirm Address",
        tabs:uTabs("Addresses"),
        instruction:"Update before confirming: the home address on Address 1 changes to the new street, stays Primary, then it can be marked confirmed.",
        short:"Update Address 1 to the new street.",
        hint:"New home: " + newAddr[0] + ", " + newAddr[1] + " — on Address 1, Primary. Confirming the old address would bless a house they left.",
        panel:gTable("Addresses on record", ["Address","Details",""], uAddressRows(addr, 0)),
        options:uRotate([
          gOpt("Address 1: " + newAddr[0] + " — Primary", newAddr[1] + " " + newAddr[2] + " (new home)", true, ""),
          gOpt("Confirm the Old Address Anyway", addr[0] + ", " + addr[1], false,
            "They just told you they moved. Confirming " + addr[0] + " sends every notice to the old house. Update Address 1 first."),
          gOpt("Put the New Address on Address 2", "Keep the old one primary", false,
            "Home belongs on Address 1 as Primary — Address 2 is work or school. Notices follow the primary.")
        ], rep) });
    } else if (trap === "wrong-tab") {
      steps.push({ kind:"choice", pane:"Confirm Address", activeWizard:"Confirm Address",
        tabs:uTabs("Addresses"),
        instruction:"Look at the table: Address 2 — the work address — is sitting there looking confirmable. Which address does confirmation actually apply to?",
        short:"Which address gets confirmed?",
        hint:"Address 1, the home address. Confirming the work address leaves the home address — where notices go — unconfirmed.",
        panel:gTable("Addresses on record", ["Address","Details",""], uAddressRows(addr, 0)),
        options:uRotate([
          gOpt("Address 1 — " + addr[0], "Home · Primary", true, ""),
          gOpt("Address 2 — Work Address", "Bluebell Library, 1 Market Square", false,
            "That's the work address. Confirmation is about where they live — Address 1, " + addr[0] + "."),
          gOpt("Address 3 — Email Only", "No postal address", false,
            "There's no postal address to confirm on Address 3. Home is Address 1.")
        ], rep) });
    } else {
      steps.push(uPrimaryAddressStep("Confirm Address", "Confirm Address", patron, addr, false));
    }
    var shownAddr = trap === "moved" ? newAddr : addr;
    steps.push(uSaveStep("Confirm Address", "Confirm Address", "Addresses",
      gTable("Addresses on record", ["Address","Details",""], uAddressRows(shownAddr, 0)) +
      gPanel("Confirmation", [["Address",esc(shownAddr[0] + ", " + shownAddr[1])],
        ["Verified with","Patron, at the desk"],["Privilege expires",esc(expiry)]]),
      "Address verified with " + first + " and sitting on Address 1 as Primary. Mark it confirmed — Confirm Address, bottom center.",
      "Mark the address confirmed.",
      "Confirm Address records that the patron verified it. Close leaves it unconfirmed and renewal blocked.",
      "Confirm Address", "Close",
      "Close leaves the address unconfirmed after " + first + " just verified it — renewal will hit the same wall. Confirm Address commits it."));
    steps.push({ kind:"say", pane:"Confirm Address", activeWizard:"Confirm Address",
      tabs:uTabs("Addresses"),
      instruction:"Confirmed. Finish the rep: what was verified, and what it unlocks.",
      short:"Read back the confirmed address.",
      hint:shownAddr[0] + ", " + shownAddr[1] + " confirmed; privilege can renew to " + expiry + ".",
      panel:gPanel("Address Confirmed", [["Address",esc(shownAddr[0] + ", " + shownAddr[1])],
        ["Privilege expires",esc(expiry)]]),
      options:gSay(rep,
        trap === "moved"
          ? "“Updated and confirmed — " + newAddr[0] + ", " + newAddr[1] + ". Your privilege can renew now, through " + expiry + ".”"
          : "“Confirmed — " + addr[0] + ", " + addr[1] + ". Your privilege can renew now, through " + expiry + ".”",
        [["🏠","“Address sorted, whatever it was.”","Vague","Read the street back — " + shownAddr[0] + " — so a wrong record would be caught on the spot."],
         ["📬","“We'll write to your work address.”","Wrong address","Notices follow the primary home address: " + shownAddr[0] + ", " + shownAddr[1] + "."]]) });
    queue.push({ rep:rep, label:patron + " — address confirmation",
      trap: trap ? { "moved":"patron has moved", "wrong-tab":"wrong address tab",
        "hurry":"confirm-without-verifying temptation" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 5e. User Lost Card (Miso) ---------- */
function buildLostCardQueue(used){
  var pool = gPools(used), queue = [];
  /* [trap] null | checkouts | hurry | near-match */
  var plan = [null,null,null,"checkouts",null,"hurry",null,"checkouts",null,"near-match"];
  plan.forEach(function(trap, idx){
    var rep = idx + 1;
    var patron = pool.patron(), first = uFirst(patron), surname = uSurname(patron);
    var oldCard = pool.card(), newCard = pool.card();
    var addr = U_ADDRESSES[(idx + 2) % U_ADDRESSES.length];
    var dob = U_DOBS.adult[(idx + 1) % U_DOBS.adult.length];
    var expiry = fmtDue(dueDateFromNow(240));
    var checkouts = trap === "checkouts" ? 3 : (idx % 3);
    var nearName = first + " " + surname + (surname.slice(-1) === "e" ? "s" : "e");
    var steps = [];
    steps.push(uWizardStep("User Lost Card",
      patron + " is at the desk with no card: “I've lost it — somewhere between home and here.” First move: User Lost Card, Users group.",
      patron + " lost their card. Wizard list, Users group.",
      "Lost cards have their own wizard — User Lost Card, Users group. It blocks the old barcode and issues the replacement in one flow.",
      [{ icon:"🗣️", what:patron, note:"No card · born " + dob.label + " · " + addr[0] }]));
    steps.push({ kind:"entry", pane:"User Lost Card", activeWizard:"User Lost Card",
      tabs:uTabs("Basic"),
      instruction:"No card to scan, so find the record by name: type the surname — " + surname + " — into User Search, then Search.",
      short:"Find the record by surname.",
      hint:"Surname search: " + surname + ". Then verify which " + surname + " it is before opening anything.",
      panel:uNotes("", "", "", "", ""),
      entry:{ label:"User Search", button:"Search", legend:"Identify user",
        placeholder:"Type the surname", accept:[surname],
        emptyHint:"No card, no scan — the surname is how the record is found. Type " + surname + ".",
        genericHint:"That search won't find them. The surname is " + surname + " — check the spelling." },
      tray:[{ icon:"🗣️", what:patron, note:"Born " + dob.label + " · " + addr[0] }] });
    steps.push({ kind:"choice", pane:"User Lost Card", activeWizard:"User Lost Card",
      tabs:uTabs("Basic"),
      instruction:"Two similar records came back. Verify before opening: " + first + " gave their birth date as " + dob.label + " and street as " + addr[0] + ". Which record is theirs?",
      short:"Verify: birth date and street.",
      hint:patron + " — born " + dob.label + ", " + addr[0] + ". The near-match is a different person.",
      panel:'<p class="wf-panel-note">User search: <b>' + esc(surname) + '</b> — 2 records found</p>',
      options:uRotate([
        gOpt(patron, "Born " + dob.label + " · " + addr[0], true, ""),
        gOpt(nearName, "Born " + U_DOBS.adult[(idx + 5) % U_DOBS.adult.length].label + " · " +
          U_ADDRESSES[(idx + 7) % U_ADDRESSES.length][0], false,
          "That's " + nearName + " — different birth date, different street. Blocking their card would punish a stranger. Verify: " + dob.label + ", " + addr[0] + "."),
        gOpt("Open the First Record", "Names are close enough", false,
          "Close enough is how the wrong card gets blocked. Match birth date and street: " + patron + ", " + dob.label + ", " + addr[0] + ".")
      ], rep) });
    steps.push({ kind:"choice", pane:"User Lost Card", activeWizard:"User Lost Card",
      tabs:uTabs("Basic"),
      instruction: trap === "hurry"
        ? "Record verified. " + first + " is in a rush: “Just give me a new card, quick.” What's the safe order of operations?"
        : "Record verified — it's really " + first + ". Old card is somewhere in the world with their barcode on it. What's the safe order?",
      short:"Block the old card first, or replace first?",
      hint:"Report the card lost first so the old barcode is blocked, then issue the replacement. A live old barcode can be used by whoever finds it.",
      panel:uNotes(patron, oldCard, "ADULT", '<span class="wf-status-ok">OK</span>', expiry) +
        gPanel("Record", [["Checkouts",String(checkouts)],["Holds",String(idx % 2)],
          ["Old User ID",esc(oldCard)]]),
      options:uRotate([
        gOpt("Report Card Lost — Block Old Barcode", "Then issue the replacement", true, ""),
        gOpt("Issue Replacement First", "Block the old one later", false,
          "Later may be too late — until it's blocked, whoever finds the old card can borrow on " + first + "'s record. Block first, replace second."),
        gOpt("Delete the Record and Start Again", "Clean slate", false,
          "That erases checkouts, holds and history. The record is fine — only the card is lost. Block the barcode, keep the record.")
      ], rep + 1) });
    if (trap === "checkouts") {
      steps.push({ kind:"dialog", pane:"User Lost Card", activeWizard:"User Lost Card",
        tabs:uTabs("Basic"), dialogTitle:"Items Checked Out",
        instruction:"An alert as the old card is blocked: books are still out on this record. Read it — what happens to those checkouts?",
        short:"Checkouts on the old card alert.",
        hint:"Checkouts belong to the record, not the plastic. They stay linked and move to the new card — nothing is discharged or lost.",
        panel:gPanel("Record", [["Checkouts","3"],["Old User ID",esc(oldCard) + " (blocked)"]]),
        dialogBody:"<b>" + esc(patron) + "</b> has <b>3 items</b> checked out. Blocking the lost card does not discharge them.",
        options:[
          gOpt("Keep Checkouts on the Record", "", true, ""),
          gOpt("Discharge All 3 Items", "", false,
            "Those books are at " + first + "'s home, not returned. Discharging them invents a return and loses track of real loans. They stay on the record."),
          gOpt("Block the Patron Entirely", "", false,
            "The patron did the right thing by reporting it. Block the lost barcode, keep the record — and its checkouts — working.")
        ],
        feedbackAfter:"📚 Checkouts stay linked to the record. Now the replacement card." });
    }
    var wrongOld = {};
    wrongOld[oldCard] = "That's the lost card's barcode — it's blocked now and must stay blocked. Scan the replacement card's barcode.";
    steps.push(uScanUserStep("User Lost Card", "User Lost Card", "Basic", patron, newCard,
      "Old barcode blocked. Now issue the replacement: scan the new card from the tray into the User ID field, then Next.",
      "Replacement: scan the new card, then Next.",
      "The replacement card's barcode — a new number. The old one stays blocked.",
      uNotes(patron, oldCard + " (blocked)", "ADULT", '<span class="wf-status-ok">OK</span>', expiry),
      [gTrayCard(patron, newCard, "replacement card"),
       { icon:"📝", what:"Lost card number", note:"Old barcode — blocked", code:oldCard,
         chipLabel:"old lost card" }],
      wrongOld, "Next", "Basic"));
    steps.push(uSaveStep("User Lost Card", "User Lost Card", "Basic",
      uNotes(patron, newCard, "ADULT", '<span class="wf-status-ok">OK</span>', expiry) +
      gPanel("Card Replacement", [["Old User ID",esc(oldCard) + " — blocked"],
        ["New User ID",esc(newCard)],["Checkouts",String(checkouts) + " (still on record)"]]),
      "Old barcode blocked, replacement scanned, checkouts untouched. Save commits the new User ID to the record.",
      "Save the replacement card.",
      "Save commits the new barcode. Close leaves the record pointing at a blocked card.",
      "Save", "Close",
      "Close without Save leaves " + first + " holding a card the system doesn't know, while the record points at the blocked one. Save first."));
    steps.push({ kind:"say", pane:"User Lost Card", activeWizard:"User Lost Card",
      tabs:uTabs("Basic"),
      instruction:"Done. Tell " + first + " what happens if the old card turns up, and what stayed the same.",
      short:"Read back: old blocked, new active.",
      hint:"Old card blocked — useless if found. New card active, checkouts and holds unchanged.",
      panel:gPanel("Card Replacement", [["Old card","Blocked"],["New card","Active"],
        ["Checkouts",String(checkouts) + " unchanged"]]),
      options:gSay(rep,
        "“Your old card is blocked now, so if it turns up it won't work — hand it in if you find it. This new card is active, and your checkouts and holds are exactly as they were.”",
        [["💳","“Here's a new card — the old one still works too, as a spare.”","Generous","A live spare is a security hole: anyone finding it borrows as " + first + ". The old barcode is blocked — say so."],
         ["📚","“We had to cancel your checkouts with the old card.”","Alarming","Checkouts live on the record, not the card — they're unchanged. Reassure, don't alarm."]]) });
    queue.push({ rep:rep, label:patron + " — lost card replaced",
      trap: trap ? { "checkouts":"items checked out on old card",
        "hurry":"replace-before-blocking temptation", "near-match":"near-match record" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 5f. Renew Privilege (Hazel) ---------- */
function buildRenewPrivQueue(used){
  var pool = gPools(used), queue = [];
  /* [trap] null | address-first | blocked */
  var plan = [null,null,null,"address-first",null,"blocked",null,"address-first",null,"blocked"];
  plan.forEach(function(trap, idx){
    var rep = idx + 1;
    var patron = pool.patron(), first = uFirst(patron);
    var card = pool.card();
    var addr = U_ADDRESSES[(idx + 4) % U_ADDRESSES.length];
    var oldExpiry = trap === "blocked" ? fmtDue(dueDateFromNow(90))
      : fmtDue(dueDateFromNow(idx % 2 ? 6 : -20));
    var newExpiry = fmtDue(dueDateFromNow(365));
    var steps = [];
    steps.push(uWizardStep("Renew Privilege",
      patron + "'s card privilege " + (idx % 2 ? "expires this week" : "expired last month") +
      " — the card itself, not any books. First move: Renew Privilege, Users group.",
      patron + "'s privilege needs renewing. Wizard list, Users group.",
      "Renewing the card is Renew Privilege. Renew User renews books for a patron at the desk — different wizard, different job.",
      [gTrayCard(patron, card)]));
    steps.push(uScanUserStep("Renew Privilege", "Renew Privilege", "Basic", patron, card,
      "Load the patron: " + patron + "'s card into the User ID field, then Get User Information.",
      "User ID, then Get User Information.",
      "Card barcodes start with 10, User ID field, then Get User Information.",
      uNotes("", "", "", "", ""), null, null, null, "Identify user"));
    steps.push(uTabStep("Renew Privilege", "Renew Privilege", "Basic", "Privilege",
      "Record loaded. Expiry lives on the Privilege tab — last tab across the top. Check it before renewing anything.",
      "Privilege tab: check the expiry.",
      "Privilege is the last tab: Basic, Demographics, Addresses, Privilege.",
      uNotes(patron, card, "ADULT",
        trap === "blocked" ? '<span class="wf-status-blocked">BLOCKED</span>'
          : '<span class="wf-status-blocked">EXPIRED</span>', oldExpiry)));
    if (trap === "address-first") {
      steps.push({ kind:"dialog", pane:"Renew Privilege", activeWizard:"Renew Privilege",
        tabs:uTabs("Privilege"), dialogTitle:"Address Confirmation Required",
        instruction:"The system stops the renewal: the address on file must be confirmed first. " + first + " is right here — what's the routine?",
        short:"Address must be confirmed first.",
        hint:"Confirm the address with the patron, then renew. Overriding skips the check that keeps notices reaching real homes.",
        panel:uForm("Privilege", [["Privilege expires",oldExpiry],
          ["Address on file",addr[0] + ", " + addr[1]],["Address confirmed","No — due"]]),
        dialogBody:"Privilege for <b>" + esc(patron) + "</b> cannot be renewed until the address on file is confirmed with the patron.",
        options:[
          gOpt("Confirm Address, Then Renew", "", true, ""),
          gOpt("Override and Renew Anyway", "", false,
            "Overriding renews a card pointing at an unconfirmed address — notices may go to a house " + first + " left years ago. Confirm first; they're standing here."),
          gOpt("Cancel the Renewal", "", false,
            "They came in to renew and can confirm the address in ten seconds. Confirm, then renew — don't send them away.")
        ],
        feedbackAfter:"🏠 Address confirmed with " + first + " — still at " + addr[0] + ". Now the renewal can go through." });
    } else if (trap === "blocked") {
      steps.push({ kind:"dialog", pane:"Renew Privilege", activeWizard:"Renew Privilege",
        tabs:uTabs("Privilege"), dialogTitle:"User Blocked",
        instruction:"The status says BLOCKED, and it isn't the expiry — read the reason before touching the renewal.",
        short:"Blocked status alert. Read the reason.",
        hint:"Unpaid bills over the limit block the card. Renewing privilege doesn't clear bills — address the balance first, then renew.",
        panel:uNotes(patron, card, "ADULT", '<span class="wf-status-blocked">BLOCKED</span>', oldExpiry) +
          gPanel("Block Reason", [["Bills owing","$14.25"],["Block threshold","$5.00"]]),
        dialogBody:"<b>" + esc(patron) + "</b> is blocked: unpaid bills of <b>$14.25</b> (block threshold $5.00). Privilege renewal does not clear bills.",
        options:[
          gOpt("Address the Bills First", "Pay Bills wizard, then renew", true, ""),
          gOpt("Renew Privilege Anyway", "Fresh expiry fixes it", false,
            "A new expiry date doesn't pay $14.25 — the block stays and the patron is confused. Address the bills first."),
          gOpt("Remove the Block Silently", "No one will notice", false,
            "Blocks exist so balances get settled. Quietly removing one falsifies the record — deal with the bills openly.")
        ] });
      steps.push({ kind:"say", pane:"Renew Privilege", activeWizard:"Renew Privilege",
        tabs:uTabs("Privilege"),
        instruction:"No renewal yet — and that's the honest outcome. Explain the block and the path out of it.",
        short:"Explain the block and next step.",
        hint:"$14.25 owing blocks the card; paying it down under $5.00 unblocks, then privilege renews.",
        panel:gPanel("Renewal Paused", [["Bills owing","$14.25"],["Next step","Pay Bills, then renew"]]),
        options:gSay(rep,
          "“Your privilege itself is fine to renew, but there's $14.25 in bills blocking the card. Let's settle that first — once it's under $5.00 the block lifts and I'll renew you straight away.”",
          [["🔄","“Renewed! Happy borrowing.”","What they wanted","The block is still there — the next checkout will refuse. Explain the bills first."],
           ["🚫","“You're blocked. Nothing I can do.”","Final","There is: pay the balance down under $5.00 and the block lifts. Give the path, not just the wall."]]) });
      queue.push({ rep:rep, label:patron + " — blocked, bills first",
        trap:"blocked status reason", steps:steps });
      return;
    }
    steps.push({ kind:"choice", pane:"Renew Privilege", activeWizard:"Renew Privilege",
      tabs:uTabs("Privilege"),
      instruction:"Privilege tab: expiry " + oldExpiry + (trap === "address-first" ? ", address now confirmed" : "") +
        ". Renew the privilege for another year.",
      short:"Renew the privilege for a year.",
      hint:"Renew Privilege to " + newExpiry + ". Renewing books or paying bills are different wizards.",
      panel:uForm("Privilege", [["Privilege expires",oldExpiry],
        ["Address confirmed", trap === "address-first" ? "Yes — just now" : "Yes"],
        ["Status",'<span class="wf-status-blocked">EXPIRED</span>']]),
      options:uRotate([
        gOpt("Renew Privilege — " + newExpiry, "Another year from today", true, ""),
        gOpt("Renew User", "Renew their books instead", false,
          "That's the books wizard. The card itself is expired — Renew Privilege is the fix, to " + newExpiry + "."),
        gOpt("Leave Expiry as " + oldExpiry, "Renew next visit", false,
          "They're here now and the card is expired — the next checkout would refuse. Renew to " + newExpiry + ".")
      ], rep) });
    steps.push(uSaveStep("Renew Privilege", "Renew Privilege", "Privilege",
      uNotes(patron, card, "ADULT", '<span class="wf-status-ok">OK</span>', newExpiry) +
      gPanel("Privilege Renewal", [["Was",esc(oldExpiry)],["Now",esc(newExpiry)]]),
      "New expiry set. Save commits the renewal to the record.",
      "Save the renewal.",
      "Save commits the new expiry. Close leaves the card expired.",
      "Save", "Close",
      "Close without Save leaves the privilege expired at " + oldExpiry + " — all that confirming for nothing. Save first."));
    steps.push({ kind:"say", pane:"Renew Privilege", activeWizard:"Renew Privilege",
      tabs:uTabs("Privilege"),
      instruction:"Renewed and saved. Read back the new expiry so " + first + " knows when the next confirmation comes.",
      short:"Read back the new expiry.",
      hint:"Privilege renewed to " + newExpiry + ".",
      panel:gPanel("Privilege Renewed", [["New expiry",esc(newExpiry)]]),
      options:gSay(rep,
        "“All renewed — your privilege now runs to " + newExpiry + ". We'll confirm your address again when that comes round.”",
        [["🔄","“Renewed forever!”","Cheerful","Privilege runs to " + newExpiry + ", then address confirmation and renewal again. Say the date."],
         ["📚","“Your books are renewed too.”","Bonus","No books were touched — this was the card. Don't promise what the screen didn't do."]]) });
    queue.push({ rep:rep, label:patron + " — privilege renewed",
      trap: trap === "address-first" ? "address confirmation first" : null, steps:steps });
  });
  return queue;
}

/* ---------- 5g. Bar User (Miso) ---------- */
function buildBarUserQueue(used){
  var pool = gPools(used), queue = [];
  /* [trap] null | near-match | hurry */
  var plan = [null,null,null,"near-match",null,"hurry",null,"near-match",null,"hurry"];
  var reasons = [
    { note:"Repeated disruptive behaviour reported by staff", key:"disruptive" },
    { note:"Damage to library property under review", key:"damage" },
    { note:"Threatening behaviour toward staff — supervisor informed", key:"threatening" }
  ];
  plan.forEach(function(trap, idx){
    var rep = idx + 1;
    var patron = pool.patron(), first = uFirst(patron);
    var card = pool.card(), nearCard = pool.card();
    var addr = U_ADDRESSES[(idx + 8) % U_ADDRESSES.length];
    var dob = U_DOBS.adult[(idx + 2) % U_DOBS.adult.length];
    var reason = reasons[idx % reasons.length];
    var expiry = fmtDue(dueDateFromNow(300));
    var steps = [];
    steps.push(uWizardStep("Bar User",
      "A staff report needs action on " + patron + "'s record: " + reason.note.toLowerCase() +
      ". Slow, exact, private. First move: Bar User, Users group.",
      "Staff report on " + patron + ". Wizard list, Users group.",
      "Barring a patron is the Bar User wizard — Users group. Removing the record or blocking for bills are different things entirely.",
      [{ icon:"📋", what:"Staff report — " + patron,
         note:reason.note + " · born " + dob.label + " · " + addr[0] }]));
    var tray = [gTrayCard(patron, card, "from the staff report")], wrong = {};
    if (trap === "near-match") {
      var nearName = patron + " Jr.";
      tray.push(gTrayCard(nearName, nearCard, "a different patron — similar name"));
      wrong[nearCard] = "Stop — that's " + nearName + ", a different patron. Barring the near-match punishes an innocent record. The report names " + patron + ", born " + dob.label + ".";
    }
    steps.push(uScanUserStep("Bar User", "Bar User", "Basic", patron, card,
      "Load the record named in the report: " + patron + "'s User ID, then Get User Information." +
      (trap === "near-match" ? " A near-match name is in the tray — this is the step where care matters most." : ""),
      "User ID from the report, then Get User Information.",
      "The User ID from the staff report. Confirm the name is " + patron + " before anything else.",
      uNotes("", "", "", "", ""), tray, wrong, null, "Identify user"));
    steps.push({ kind:"choice", pane:"Bar User", activeWizard:"Bar User", tabs:uTabs("Basic"),
      instruction:"Before any status changes: verify this record is the person in the report. The report says born " +
        dob.label + ", " + addr[0] + ". The record shows the same. What do you do?",
      short:"Verify identity against the report.",
      hint:"Match name, birth date and street against the report before barring. A bar on the wrong record is a serious harm.",
      panel:uNotes(patron, card, "ADULT", '<span class="wf-status-ok">OK</span>', expiry) +
        uForm("Basic", [["Name",patron],["Birth date",dob.label],["Address",addr[0] + ", " + addr[1]]]),
      options:uRotate([
        gOpt("Identity Matches — Proceed", "Name, birth date and street all agree", true, ""),
        gOpt("Bar First, Verify Later", "Speed over certainty", false,
          "A bar stops borrowing, holds and computer use. On the wrong record it's a serious harm to an innocent patron. Verify first — it takes seconds."),
        gOpt("Bar Both Similar Records", "Cover every possibility", false,
          "Never. One report, one verified record. Barring a bystander 'just in case' is exactly what verification prevents.")
      ], rep) });
    steps.push(uTabStep("Bar User", "Bar User", "Basic", "Privilege",
      "Identity verified. Status lives on the Privilege tab — last tab across the top.",
      "Privilege tab for the status.",
      "Privilege is the last tab: Basic, Demographics, Addresses, Privilege.",
      uForm("Basic", [["Name",patron],["Birth date",dob.label]])));
    steps.push({ kind:"choice", pane:"Bar User", activeWizard:"Bar User", tabs:uTabs("Privilege"),
      instruction:"Privilege tab: set the status the report calls for. This is a bar — borrowing and services stop until a supervisor reviews — not a bills block, not a deletion.",
      short:"Set status: Barred.",
      hint:"Status: Barred. Blocked is for bills; removing the record destroys the history the review needs.",
      panel:uForm("Privilege", [["Status","OK"],["Privilege expires",expiry]]),
      options:uRotate([
        gOpt("Status: BARRED", "Services stop pending supervisor review", true, ""),
        gOpt("Status: BLOCKED", "The bills block", false,
          "Blocked is the automatic bills status — it lifts when money is paid. A staff-report bar is BARRED, lifted only by supervisor review."),
        gOpt("Remove the Record", "Delete everything", false,
          "Deleting destroys the history the supervisor review needs, and the patron could simply rejoin. Bar the record; keep the evidence.")
      ], rep + 1) });
    steps.push({ kind:"entry", pane:"Bar User", activeWizard:"Bar User", tabs:uTabs("Privilege"),
      instruction: trap === "hurry"
        ? "The desk is busy and the note field is tempting to skip. Don't: type the reason from the report — “" + reason.note + "” — then Next."
        : "A bar without a reason helps nobody who opens this record next. Type the reason from the report — “" + reason.note + "” — then Next.",
      short:"Reason note from the report, then Next.",
      hint:"Reason: " + reason.note + ". The next staff member — and the supervisor review — need it in writing.",
      panel:uForm("Privilege", [["Status","BARRED"],["Reason note","",true]]),
      entry:{ label:"Reason note", button:"Next", legend:"Privilege",
        placeholder:"Type the reason from the report", accept:[reason.key],
        emptyHint:"The reason note is required — a bar with no note leaves the next staff member guessing and the patron with no explanation. Type: " + reason.note + ".",
        genericHint:"That doesn't match the report. The reason is: " + reason.note + " — type it as written." },
      tray:[{ icon:"📋", what:"Staff report — " + patron, note:reason.note }] });
    steps.push(uSaveStep("Bar User", "Bar User", "Privilege",
      uNotes(patron, card, "ADULT", '<span class="wf-status-blocked">BARRED</span>', expiry) +
      gPanel("Bar", [["Status","BARRED"],["Reason",esc(reason.note)],
        ["Review","Supervisor"]]),
      "Status set, reason noted, identity verified. Save commits the bar to the record.",
      "Save the bar.",
      "Save commits status and reason together. Close discards both and the report goes unactioned.",
      "Save", "Close",
      "Close without Save discards the bar and its reason note — the staff report would go unactioned. Save first."));
    steps.push({ kind:"say", pane:"Bar User", activeWizard:"Bar User", tabs:uTabs("Privilege"),
      instruction:"Saved. How is this handled at the desk — who hears about it, and how?",
      short:"Private handling: supervisor, letter.",
      hint:"Private: supervisor informed, patron notified by letter with the review route. Never announced across the desk.",
      panel:gPanel("Bar Saved", [["Status","BARRED"],["Reason",esc(reason.note)]]),
      options:gSay(rep,
        "Quietly: supervisor informed, and " + first + " is notified by letter with how to request a review. Nothing announced at the desk.",
        [["📣","Announce it so other patrons know.","Transparent","A bar is private. Public shaming helps nobody and breaches the patron's privacy — letter and supervisor only."],
         ["🤫","Tell nobody, not even the supervisor.","Discreet","The supervisor review is how a bar gets lifted or upheld. They must be informed — privately."]]) });
    queue.push({ rep:rep, label:patron + " — barred, reason noted",
      trap: trap ? { "near-match":"near-match patron", "hurry":"no-reason-note temptation" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 5h. Remove User (Willow) ---------- */
function buildRemoveUserQueue(used){
  var pool = gPools(used), queue = [];
  /* [trap] null | checkouts | bills | holds | history | another */
  var plan = [null,null,"another","checkouts",null,"bills",null,"holds","another","history"];
  var clearReasons = ["Duplicate record — patron's real record is the other one",
    "Patron has moved away and asked for the record to be removed",
    "Record created in error at registration"];
  plan.forEach(function(trap, idx){
    var rep = idx + 1;
    var patron = pool.patron(), first = uFirst(patron);
    var card = pool.card(), nearCard = pool.card();
    var addr = U_ADDRESSES[(idx + 6) % U_ADDRESSES.length];
    var dob = U_DOBS.adult[(idx + 3) % U_DOBS.adult.length];
    var expiry = fmtDue(dueDateFromNow(150));
    var why = clearReasons[idx % clearReasons.length];
    var steps = [];
    steps.push(uWizardStep("Remove User",
      patron + "'s record needs removing: " + why.toLowerCase() +
      ". First move: Remove User, Users group.",
      patron + "'s record to remove. Wizard list, Users group.",
      "Deleting a patron record is the Remove User wizard — Users group. Barring stops services but keeps the record; this removes it.",
      [gTrayCard(patron, card),
       { icon:"📋", what:"Removal request — " + patron, note:why + " · born " + dob.label }]));
    var tray = [gTrayCard(patron, card)], wrong = {};
    if (idx % 3 === 1) {
      var nearName = patron + " Jr.";
      tray.push(gTrayCard(nearName, nearCard, "a different patron — similar name"));
      wrong[nearCard] = "Careful — that's " + nearName + ", a different patron whose record must stay. Removal is permanent. The request names " + patron + ".";
    }
    steps.push(uScanUserStep("Remove User", "Remove User", "Basic", patron, card,
      "Load the record: " + patron + "'s User ID, then Get User Information. Removal is permanent, so the right record matters.",
      "User ID, then Get User Information.",
      "The User ID from the removal request. Confirm the name is " + patron + ".",
      uNotes("", "", "", "", ""), tray, wrong, null, "Identify user"));
    steps.push({ kind:"choice", pane:"Remove User", activeWizard:"Remove User", tabs:uTabs("Basic"),
      instruction:"Verify before removing: the request says " + patron + ", born " + dob.label + ", " +
        addr[0] + ". The record matches. What do you do?",
      short:"Verify identity before removal.",
      hint:"Match name, birth date and street against the request. A removed record can't be un-removed.",
      panel:uNotes(patron, card, "ADULT", '<span class="wf-status-ok">OK</span>', expiry) +
        uForm("Basic", [["Name",patron],["Birth date",dob.label],["Address",addr[0] + ", " + addr[1]]]),
      options:uRotate([
        gOpt("Identity Matches — Check the Record", "Then look for anything preventing removal", true, ""),
        gOpt("Remove Immediately", "Name looks right", false,
          "Removal is permanent. Verify birth date and street against the request first — seconds now, no regrets later."),
        gOpt("Remove Both Similar Records", "Tidy desk", false,
          "Never. One request, one verified record. The similar name belongs to a patron who still needs their card.")
      ], rep) });
    var blockers = {
      checkouts: { title:"User Has Checkouts", body:"<b>" + esc(patron) + "</b> has <b>2 items</b> checked out. A user with checkouts cannot be removed.",
        fix:"The books must come back (or be resolved) first. Removing the record would orphan two loans with no borrower." },
      bills: { title:"User Has Unpaid Bills", body:"<b>" + esc(patron) + "</b> owes <b>$9.50</b> in unpaid bills. A user with unpaid bills cannot be removed.",
        fix:"The balance must be settled or formally written off first. Deleting the record would quietly erase money owed." },
      holds: { title:"User Has Holds", body:"<b>" + esc(patron) + "</b> has <b>1 hold</b> in a queue. A user with active holds cannot be removed.",
        fix:"The hold must be cancelled or fulfilled first — otherwise a book travels to the shelf for a patron who no longer exists." },
      history: { title:"Charge History Exists", body:"<b>" + esc(patron) + "</b> has <b>charge history</b> on the record. Users with charge history cannot be removed until it is cleared by a supervisor.",
        fix:"Charge history is the audit trail. A supervisor clears it through the proper route — overriding deletes the evidence with the record." }
    };
    if (blockers[trap]) {
      var b = blockers[trap];
      steps.push({ kind:"dialog", pane:"Remove User", activeWizard:"Remove User",
        tabs:uTabs("Basic"), dialogTitle:b.title,
        instruction:"You reach for Remove User and the system refuses — read why. The alert is protecting the record, and you.",
        short:"Removal refused alert. Read the reason.",
        hint:b.fix,
        panel:uNotes(patron, card, "ADULT", '<span class="wf-status-blocked">BLOCKED</span>', expiry),
        dialogBody:b.body,
        options:[
          gOpt("Cancel Removal — Address the Reason", "", true, ""),
          gOpt("Override and Remove Anyway", "", false,
            "Overriding deletes the record and the problem with it — " + b.fix.charAt(0).toLowerCase() + b.fix.slice(1)),
          gOpt("Bar the User Instead", "", false,
            "Barring doesn't resolve what's preventing removal, and it punishes a patron who may have done nothing wrong. Address the reason first.")
        ] });
      steps.push({ kind:"say", pane:"Remove User", activeWizard:"Remove User", tabs:uTabs("Basic"),
        instruction:"Record kept — correctly. Explain what has to happen before removal can go ahead.",
        short:"Explain what must be addressed first.",
        hint:b.fix,
        panel:gPanel("Removal Paused", [["Record","Kept"],["Reason",esc(b.title)]]),
        options:gSay(rep,
          "“I can't remove the record just yet — " + b.fix.charAt(0).toLowerCase() + b.fix.slice(1) +
          " Once that's sorted, removal takes a moment.”",
          [["🗑️","“Record removed, all done.”","Tidy","The system refused — the record is still there. Don't promise what the screen didn't do."],
           ["🤷","“Computer says no.”","Technically true","Say why and what fixes it. The alert told you both."]]) });
      queue.push({ rep:rep, label:patron + " — removal blocked",
        trap:{ checkouts:"checkouts prevent removal", bills:"unpaid bills prevent removal",
          holds:"holds prevent removal", history:"charge history prevents removal" }[trap],
        steps:steps });
      return;
    }
    steps.push({ kind:"choice", pane:"Remove User", activeWizard:"Remove User", tabs:uTabs("Basic"),
      instruction:"Identity verified. Now check the record is clear: no checkouts, no holds, no unpaid bills, no charge history. The panel shows all four at zero. Proceed?",
      short:"Check the record is clear.",
      hint:"All clear — zero checkouts, holds, bills and history. Removal can proceed.",
      panel:gPanel("Record Check", [["Checkouts","0"],["Holds","0"],
        ["Unpaid bills","$0.00"],["Charge history","None"]]),
      options:uRotate([
        gOpt("Record Is Clear — Proceed", "Nothing prevents removal", true, ""),
        gOpt("Bar the User Instead", "Safer than removing", false,
          "The request is removal and the record is clear. Barring keeps personal data the patron asked to have removed."),
        gOpt("Leave It for Another Day", "Removal feels drastic", false,
          "Verified identity, clear record, valid request — that's exactly when removal is right. Delay keeps data that should go.")
      ], rep + 1) });
    steps.push(uSaveStep("Remove User", "Remove User", "Basic",
      uNotes(patron, card, "ADULT", '<span class="wf-status-ok">OK</span>', expiry) +
      gPanel("Remove User", [["Record",esc(patron) + " (" + esc(card) + ")"],
        ["Reason",esc(why)],["Checkouts / holds / bills","0 / 0 / $0.00"]]),
      "Last look: right patron, verified, record clear, reason noted. Remove User deletes the record permanently — bottom center.",
      "Remove the record.",
      "Remove User commits the deletion. Close keeps the record.",
      "Remove User", "Close",
      "Close keeps the record the patron asked to have removed. Identity verified and record clear — Remove User is the finishing move."));
    steps.push({ kind:"choice", pane:"Remove User", activeWizard:"Remove User", tabs:uTabs("Basic"),
      instruction: trap === "another"
        ? "Removed. There's another duplicate record on the list to clear. The window offers Remove Another User, or Close."
        : "Removed. That was the only record on the list. The window offers Remove Another User, or Close.",
      short: trap === "another" ? "Another record waiting — remove another or close?" : "Done — remove another or close?",
      hint: trap === "another"
        ? "Another verified record waiting: Remove Another User keeps you in the wizard."
        : "List finished: Close. Removing another would go hunting for records nobody asked to delete.",
      panel:gPanel("Record Removed", [["Record",esc(patron)],["Status","Removed"]]),
      options:uRotate([
        gOpt("Remove Another User", "Next record on the list", trap === "another",
          "The list is finished — Close. Don't go looking for records to delete."),
        gOpt("Close", "Finish here", trap !== "another",
          "There's another duplicate on the list — Remove Another User keeps the rhythm without reopening the wizard.")
      ], rep) });
    steps.push({ kind:"say", pane:"Remove User", activeWizard:"Remove User", tabs:uTabs("Basic"),
      instruction:"Finish the rep: what happened to the record, in plain words.",
      short:"Read back: record removed.",
      hint:patron + "'s record removed" + (trap === "another" ? "; next duplicate loading." : "."),
      panel:gPanel("Record Removed", [["Record",esc(patron)],["Status","Removed"]]),
      options:gSay(rep,
        trap === "another"
          ? "“That record's removed. Loading the next duplicate on the list — same checks: verify, clear, remove.”"
          : "“Record removed — " + first + "'s details are off the system, as requested.”",
        [["🗑️","“Deleted a patron, next!”","Brisk","Removal is permanent and personal — plain, respectful words: the record is removed, as requested."],
         ["📋","“We kept a copy just in case.”","Reassuring","Keeping a copy defeats the removal request and the privacy behind it. Removed means removed."]]) });
    queue.push({ rep:rep, label:patron + " — record removed",
      trap: trap === "another" ? "remove another user" : null, steps:steps });
  });
  return queue;
}



/* ================= items batch =================
   The guide's "Working with Items" chapter in the same plain replica
   windows: Items group in the wizard list, toolbar helper icons, red
   Notes, blue section labels, bordered panels, beige-header tables,
   beveled bottom buttons, modal alerts. Ten reps each, changing
   titles/copies/patrons, fading focus ring, hints, slips, timer,
   streaks, saved bests. Labels are functional; icons and wording are
   drawn/written here. */

function iNotes(title, id, type, home, current){
  return '<p class="wf-notes">Notes</p><div class="wf-summary-lines"><div>' +
    '<div><span class="k">Title:</span> <span class="v">' + esc(title || "") + '</span></div>' +
    '<div><span class="k">Item ID:</span> <span class="v">' + esc(id || "") + '</span></div>' +
    '<div><span class="k">Item Type:</span> <span class="v">' + esc(type || "") + '</span></div>' +
    '</div><div>' +
    '<div><span class="k">Home Location:</span> <span class="v">' + esc(home || "") + '</span></div>' +
    '<div><span class="k">Current Location:</span> <span class="v">' + esc(current || "") + '</span></div>' +
    '<div><span class="k">Library:</span> <span class="v">BLUEBELL</span></div>' +
    '</div></div>';
}
function iWizard(wizard, instruction, short, hint, tray){
  return { kind:"wizard", wizard:wizard, pane:"Circulation",
    instruction:instruction, short:short, hint:hint, tray:tray || [] };
}
function iTitleAccept(title){
  var words = title.replace(/[^A-Za-z ]/g, "").split(" ").filter(function(w){ return w.length > 3; });
  return [title].concat(words.slice(0, 2));
}
function iSearchStep(pane, wizard, title, instruction, short, hint, tray){
  return { kind:"entry", pane:pane, activeWizard:wizard,
    instruction:instruction, short:short, hint:hint, tray:tray || [],
    panel:'<p class="wf-panel-note">Search by title, then highlight the title in the hit list.</p>',
    entry:{ legend:"Search", label:"Title", placeholder:"Type the title",
      button:"Search", accept:iTitleAccept(title),
      emptyHint:"The search field is empty — type the title from the desk tray, then Search.",
      genericHint:"No hits for that. Check the title on the desk tray — “" + title + "” — and search again." } };
}
function iHitStep(pane, wizard, title, rows, correctIdx, instruction, short, hint, rep){
  /* rows: [itemId, location, current, sub, wrongHint] */
  var opts = rows.map(function(r, i){
    return gOpt("“" + title + "” — " + r[0], r[3], i === correctIdx, r[4] || "");
  });
  return { kind:"choice", pane:pane, activeWizard:wizard,
    instruction:instruction, short:short, hint:hint,
    panel:gTable("Hit list — highlight the title", ["Title","Item ID","Location","Current"],
      rows.map(function(r){ return ["“" + esc(title) + "”", esc(r[0]), esc(r[1]), esc(r[2])]; })),
    options:uRotate(opts, rep) };
}

/* ---------- 6a. Add Brief Title (Barnaby) ---------- */
function buildBriefQueue(used){
  var pool = gPools(used), queue = [];
  var formats = ["BOOK","DVD","LARGE PRINT","AUDIOBOOK","CHILDREN'S BOOK"];
  var formatWords = { "BOOK":"a book", "DVD":"a DVD", "LARGE PRINT":"a large-print book",
    "AUDIOBOOK":"an audiobook", "CHILDREN'S BOOK":"a children's book" };
  /* [trap, format, home, idMode] trap: ill | blank | type | home | another | changes */
  var plan = [
    [null,"BOOK","BLUEBELL","auto"], [null,"DVD","BLUEBELL","scan"],
    ["ill","BOOK","ILL","auto"], ["blank","AUDIOBOOK","BLUEBELL","auto"],
    ["type","LARGE PRINT","BLUEBELL","scan"], ["home","BOOK","PINEWOOD","auto"],
    ["ill","DVD","ILL","scan"], ["another","CHILDREN'S BOOK","BLUEBELL","auto"],
    ["changes","BOOK","BLUEBELL","scan"], ["type","AUDIOBOOK","RIVERSIDE","auto"]
  ];
  plan.forEach(function(cfg, idx){
    var rep = idx + 1, trap = cfg[0], type = cfg[1], home = cfg[2], idMode = cfg[3];
    var title = pool.title(), code = pool.item();
    var ill = trap === "ill";
    var what = ill ? "an interlibrary loan item" : formatWords[type] + " that isn't fully catalogued yet";
    var presetType = trap === "type" ? (type === "AUDIOBOOK" ? "DVD" : "BOOK") : type;
    var presetHome = trap === "home" ? "BLUEBELL" : home;
    var trayItem = { icon: type === "DVD" ? "💿" : type === "AUDIOBOOK" ? "🎧" : "📖",
      what:"“" + title + "”",
      note:(ill ? "interlibrary loan · " : "not fully catalogued · ") + type + " · home " + home };
    var steps = [];
    steps.push(iWizard("Add Brief Title",
      "On the desk: “" + title + "”, " + what + ". It still needs to circulate, so it gets a brief record. First move: Add Brief Title, in the Items group of the wizard list.",
      "Brief record for “" + title + "”. Wizard list, Items group.",
      "Add Brief Title, Items group. A brief record lets an uncatalogued or interlibrary item circulate without waiting for full cataloguing.",
      [trayItem]));
    steps.push({ kind:"choice", pane:"Add Brief Title", activeWizard:"Add Brief Title",
      instruction:"The Add Brief Title window opens with one field highlighted: REQUIRED FIELD. Which field is it, and where do you start?",
      short:"Highlighted REQUIRED FIELD — start there.",
      hint:"The highlighted REQUIRED FIELD is the title. Everything else can follow; a brief record with no title is useless at the desk.",
      panel:'<p class="wf-panel-note"><b>REQUIRED FIELD</b> is highlighted.</p>' +
        uForm("Brief Title", [["Title","REQUIRED FIELD",true],["Author",""],["Call Number",""]]),
      options:uRotate([
        gOpt("Title — the REQUIRED FIELD", "Highlighted; start here", true, ""),
        gOpt("Author", "Fill this in first", false,
          "Author is nice to have on a brief record, but the highlighted REQUIRED FIELD is the title. Title first, every time."),
        gOpt("Call Number", "Fill this in first", false,
          "Cataloguing will settle the call number later. The highlighted REQUIRED FIELD is the title — start there.")
      ], rep) });
    steps.push({ kind:"entry", pane:"Add Brief Title", activeWizard:"Add Brief Title",
      instruction: trap === "blank"
        ? "Type the title into the REQUIRED FIELD exactly as it is on the item: “" + title + "”. Leaving it blank stops the record being created at all."
        : "Type the title into the REQUIRED FIELD: “" + title + "”.",
      short:"Title in the REQUIRED FIELD.",
      hint:"“" + title + "” — the REQUIRED FIELD can't be left blank.",
      tray:[trayItem],
      panel:uForm("Brief Title", [["Title","REQUIRED FIELD",true],
        ["Item Type",presetType],["Home Location",presetHome]]),
      entry:{ legend:"Brief Title", label:"Title", placeholder:"REQUIRED FIELD",
        button:"Enter Title", accept:iTitleAccept(title),
        emptyHint:"REQUIRED FIELD left blank — the brief record can't be created without a title. Type “" + title + "” and try again.",
        genericHint:"Check the title on the item: “" + title + "”. The brief record is found by this title, so it has to match." } });
    var wrongTypes = formats.filter(function(f){ return f !== type; });
    if (trap === "type") wrongTypes = [presetType].concat(
      wrongTypes.filter(function(f){ return f !== presetType; }));
    steps.push({ kind:"choice", pane:"Add Brief Title", activeWizard:"Add Brief Title",
      instruction: trap === "type"
        ? "Verify the Item Type before you go any further — look at the screen. The window has " + presetType + " filled in, but this is " + formatWords[type] + ". Item Type drives how it circulates."
        : "Verify the Item Type: this is " + formatWords[type] + ", and the window shows " + presetType + ". Item Type drives loan period and fines, so check it every rep.",
      short:"Verify Item Type: " + type + ".",
      hint:"Item Type must be " + type + " — it drives how the item circulates.",
      panel:iNotes(title, "", presetType, presetHome, "") +
        uForm("Brief Title", [["Title",title,true],["Item Type",presetType],["Home Location",presetHome]]),
      options:uRotate([
        gOpt("Item Type: " + type, type === presetType ? "Matches the item — keep it" : "Correct it to match the item", true, ""),
        gOpt("Item Type: " + wrongTypes[0], trap === "type" ? "Leave what's filled in" : "Change it to this", false,
          trap === "type"
            ? "Leaving " + presetType + " means " + formatWords[type] + " circulates under the wrong rules. Set Item Type to " + type + "."
            : "That changes a correct Item Type to a wrong one. This is " + formatWords[type] + " — " + type + " is right; verify and keep it."),
        gOpt("Item Type: " + wrongTypes[1], "Close enough", false,
          "Item Type is never close enough — it sets the loan period and fines. This item is " + type + ".")
      ], rep + 1) });
    var wrongHomes = ["BLUEBELL","PINEWOOD","RIVERSIDE","ILL"].filter(function(h){ return h !== home; });
    if (trap === "home") wrongHomes = [presetHome].concat(
      wrongHomes.filter(function(h){ return h !== presetHome; }));
    steps.push({ kind:"choice", pane:"Add Brief Title", activeWizard:"Add Brief Title",
      instruction: trap === "home"
        ? "Now verify Home Location. The window says " + presetHome + ", but this item belongs to " + home + ". Home Location decides where it travels back to."
        : "Verify Home Location: " + home + (ill ? " — an interlibrary item, so it goes back to the lending library." : ".") + " Home Location decides where the item travels back to.",
      short:"Verify Home Location: " + home + ".",
      hint:"Home Location must be " + home + ".",
      panel:iNotes(title, "", type, presetHome, "") +
        uForm("Brief Title", [["Title",title,true],["Item Type",type],["Home Location",presetHome]]),
      options:uRotate([
        gOpt("Home Location: " + home, home === presetHome ? "Matches — keep it" : "Correct it", true, ""),
        gOpt("Home Location: " + wrongHomes[0], trap === "home" ? "Leave what's filled in" : "Change it to this", false,
          trap === "home"
            ? "Leaving " + presetHome + " sends the item back to the wrong library. Home Location is " + home + "."
            : "That moves a correct Home Location to the wrong library. Verify means check " + home + " — and keep it."),
        gOpt("Home Location: " + wrongHomes[1], "Any branch will do", false,
          "Home Location is where the item returns to — " + home + ", not any branch that comes to mind.")
      ], rep + 2) });
    if (idMode === "scan") {
      steps.push({ kind:"scan", pane:"Add Brief Title", activeWizard:"Add Brief Title",
        instruction:"This one has a barcode label ready. Scan it into the Item ID field — it's on the desk tray.",
        short:"Scan the barcode into Item ID.",
        hint:"Item barcodes start with 30. Scan the label on the desk tray into Item ID.",
        panel:iNotes(title, "", type, home, ""),
        scan:{ label:"Item ID", code:code, button:"Enter Item ID", placeholder:"Scan barcode",
          legend:"Identify item",
          genericHint:"That doesn't match the barcode label for “" + title + "”. Check the digits on the desk tray and scan again." },
        tray:[gTrayBook(title, code, "barcode label ready")] });
    } else {
      steps.push({ kind:"choice", pane:"Add Brief Title", activeWizard:"Add Brief Title",
        instruction:"No barcode label for this one. The Item ID can be auto-generated — what do you do with the Item ID field?",
        short:"Item ID: auto-generated.",
        hint:"Leave Item ID for the system to auto-generate. Making up a number risks colliding with a real barcode.",
        panel:iNotes(title, "", type, home, "") +
          uForm("Brief Title", [["Title",title,true],["Item Type",type],["Home Location",home],["Item ID",""]]),
        options:uRotate([
          gOpt("Leave Item ID blank — auto-generate", "System assigns the ID", true, ""),
          gOpt("Type a number that looks free", "Make one up", false,
            "An invented ID can collide with a real barcode already in use. Leave it blank and let the system auto-generate one."),
          gOpt("Reuse the patron's card number", "It's handy", false,
            "Card numbers identify people, item IDs identify items — mixing them breaks both records. Auto-generate the Item ID.")
        ], rep) });
    }
    var shownId = idMode === "scan" ? code : "auto-generated";
    steps.push({ kind:"confirm", pane:"Add Brief Title", activeWizard:"Add Brief Title",
      instruction:"Title entered, Item Type " + type + ", Home Location " + home + ", Item ID " + shownId + ". Commit it with Add Brief Title, along the bottom.",
      short:"Add Brief Title to commit.",
      hint:"Add Brief Title creates the brief record. Close throws the whole thing away.",
      panel:iNotes(title, shownId, type, home, home) +
        gPanel("Brief Title", [["Title","“" + esc(title) + "”"],["Item Type",esc(type)],
          ["Home Location",esc(home)],["Item ID",esc(shownId)],
          ["Public catalogue","Shadowed — brief record"]]),
      confirm:{ label:"Add Brief Title", wrongLabel:"Close",
        wrongHint:"Close discards the brief record before it exists — the item still can't circulate. Add Brief Title commits it." } });
    var finish = trap === "another" ? "another" : trap === "changes" ? "changes" : "close";
    steps.push({ kind:"choice", pane:"Add Brief Title", activeWizard:"Add Brief Title",
      instruction: finish === "another"
        ? "Brief record created — and there's another uncatalogued item waiting in the pile. Same window, next item. Which button?"
        : finish === "changes"
          ? "Brief record created — wait, you spot the title was typed with a word transposed. Fix it now, while the record is open. Which button?"
          : "Brief record created and the pile is clear. Which button finishes the rep?",
      short:"Finish: " + (finish === "another" ? "Add Another Brief Title." :
        finish === "changes" ? "Make More Changes." : "Close."),
      hint: finish === "another" ? "Add Another Brief Title keeps the window open for the next item."
        : finish === "changes" ? "Make More Changes reopens the record you just created so the title can be fixed."
        : "Pile clear — Close. Add Another would start a record nobody asked for.",
      panel:gPanel("Brief Title Created", [["Title","“" + esc(title) + "”"],
        ["Item ID",esc(shownId)],["Status","Brief record · shadowed"]]),
      options:uRotate([
        gOpt("Add Another Brief Title", "Next uncatalogued item", finish === "another",
          finish === "changes"
            ? "That starts the next record and leaves the transposed title unfixed. Make More Changes and correct this record first."
            : "The pile is clear — Add Another starts a record nobody asked for. Close finishes the rep."),
        gOpt("Make More Changes", "Reopen this record", finish === "changes",
          finish === "another"
            ? "Nothing needs changing on this record, and another item is waiting — Add Another Brief Title."
            : "Nothing needs changing on this record. Close finishes the rep."),
        gOpt("Close", "Finish here", finish === "close",
          finish === "another"
            ? "There's another uncatalogued item in the pile — Add Another Brief Title keeps the rhythm without reopening the wizard."
            : "Closing now leaves the transposed title on the record. Make More Changes and fix it while it's open.")
      ], rep) });
    steps.push({ kind:"say", pane:"Add Brief Title", activeWizard:"Add Brief Title",
      instruction:"Last step: the line that matches what a brief record is — and where it goes next.",
      short:"Read back: brief, shadowed, to cataloguing.",
      hint:"Brief record, shadowed from the public, routes to cataloguing after check-in" +
        (ill ? "; interlibrary item returns to the lender." : "."),
      panel:gPanel("Brief Title Created", [["Title","“" + esc(title) + "”"],
        ["Public catalogue","Shadowed"],["After check-in","Routes to cataloguing"]]),
      options:gSay(rep,
        ill ? "“Brief record created for the interlibrary item — it's shadowed from the public catalogue and goes back to the lending library after check-in.”"
            : "“Brief record created — it's shadowed from the public catalogue for now, and after check-in it routes to cataloguing for the full record.”",
        [["📚","“It's fully catalogued and on the public catalogue now.”","Sounds finished",
          "A brief record is neither — it's shadowed from the public and routes to cataloguing after check-in for the full record."],
         ["🗑️","“Once it's checked in, just delete the record.”","Tidy",
          "Deleting it loses the trail. After check-in the brief record routes to cataloguing — that's how the full record gets made."]]) });
    queue.push({ rep:rep, label:"“" + title + "” — brief record",
      trap: trap ? { ill:"interlibrary item", blank:"REQUIRED FIELD",
        type:"wrong Item Type preset", home:"wrong Home Location preset",
        another:"add another brief title", changes:"make more changes" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 6b. Change Item ID (Dewey) ---------- */
function buildChangeIdQueue(used){
  var pool = gPools(used), queue = [];
  var calls = ["FIC","813.54","QA76","741.5","PS3552","J FIC","796.3","DA910"];
  /* trap: inuse | near | history */
  var plan = [null,null,null,"inuse",null,"near",null,"inuse","history",null];
  plan.forEach(function(trap, idx){
    var rep = idx + 1;
    var title = pool.title();
    var oldId = pool.item(), newId = pool.item(), spareId = pool.item();
    var decoyId1 = pool.item(), decoyId2 = pool.item();
    var call = calls[idx % calls.length];
    var checkouts = 7 + rep * 3;
    var trayBook = { icon:"📖", what:"“" + title + "”",
      note:"barcode unreadable · call " + call + " · BLUEBELL shelves" };
    var steps = [];
    steps.push(iWizard("Change Item ID",
      "“" + title + "” is back at the desk with a barcode nobody can scan. It needs a new Item ID. First move: Change Item ID, in the Items group of the wizard list.",
      "New barcode for “" + title + "”. Wizard list, Items group.",
      "Change Item ID, Items group. Only the barcode field is accessible in this wizard — everything else about the record stays put.",
      [trayBook]));
    steps.push(iSearchStep("Change Item ID", "Change Item ID", title,
      "The old barcode won't scan, so search for the item by title: “" + title + "”. Then you'll highlight it in the hit list.",
      "Search by title: “" + title + "”.",
      "Search the title — “" + title + "” — since the barcode itself is unreadable.",
      [trayBook]));
    steps.push(iHitStep("Change Item ID", "Change Item ID", title, [
      [oldId,"BLUEBELL","BLUEBELL",
        "Copy in hand · call " + call + " · BLUEBELL shelves", ""],
      [decoyId1,"PINEWOOD","PINEWOOD",
        "Pinewood's copy · call " + call,
        "That's Pinewood's copy of “" + title + "”. The copy in your hand is the BLUEBELL one, Item ID " + oldId + " — changing the wrong copy's barcode strands both records."],
      [decoyId2,"BLUEBELL","CHECKED OUT",
        trap === "near" ? "Large-print copy · checked out" : "Another BLUEBELL copy · checked out",
        "That copy is checked out to a patron — it isn't the one on the desk. Highlight the BLUEBELL copy in hand, Item ID " + oldId + "."]
    ], 0,
      "Hit list. Highlight the exact copy in your hand: BLUEBELL shelves, call " + call + ", Item ID " + oldId + ". Near-match copies are lurking.",
      "Highlight the BLUEBELL copy in hand.",
      "The copy in hand: BLUEBELL, call " + call + ", Item ID " + oldId + ".",
      rep));
    steps.push({ kind:"scan", pane:"Change Item ID", activeWizard:"Change Item ID",
      instruction:"Record highlighted. Scan the fresh barcode label into the New Item ID field — it's on the desk tray.",
      short:"New Item ID: scan the fresh label.",
      hint:"New barcode label, desk tray, into the New Item ID field. Only the barcode field is accessible here.",
      panel:iNotes(title, oldId, "BOOK", "BLUEBELL", "BLUEBELL") +
        uForm("Change Item ID", [["Title",title],["Item ID",oldId],["New Item ID",""]]),
      scan:{ label:"New Item ID", code:newId, button:"Enter New Item ID",
        placeholder:"Scan new barcode", legend:"Identify item",
        genericHint:"That doesn't match the fresh barcode label. Check the digits on the desk tray and scan again." },
      tray:[gTrayBook(title, newId, "fresh barcode label")] });
    if (trap === "inuse") {
      steps.push({ kind:"dialog", pane:"Change Item ID", activeWizard:"Change Item ID",
        dialogTitle:"Item ID Already in Use",
        instruction:"An alert window. Read it before clicking — that barcode label isn't as fresh as it looked.",
        hint:"The new ID is already in use by another item. Don't overwrite it — cancel back and scan a different label.",
        panel:iNotes(title, oldId, "BOOK", "BLUEBELL", "BLUEBELL"),
        dialogBody:"Item ID <b>" + esc(newId) + "</b> is already in use by another item record. Item IDs must be unique.",
        options:[
          gOpt("Use a Different Barcode", "", true, ""),
          gOpt("Overwrite Anyway", "", false,
            "Overwriting steals another item's identity — two records, one barcode, chaos at every scan. Use a different barcode label."),
          gOpt("Cancel the Whole Change", "", false,
            "No need to abandon the rep over one bad label. Use a different barcode and carry on.")
        ],
        feedbackAfter:"🏷️ Bad label binned. Scan a different fresh barcode." });
      steps.push({ kind:"scan", pane:"Change Item ID", activeWizard:"Change Item ID",
        instruction:"Different label this time — scan it into New Item ID. It's on the desk tray.",
        short:"New Item ID: scan the replacement label.",
        hint:"Replacement barcode label, desk tray, into New Item ID.",
        panel:iNotes(title, oldId, "BOOK", "BLUEBELL", "BLUEBELL") +
          uForm("Change Item ID", [["Title",title],["Item ID",oldId],["New Item ID",""]]),
        scan:{ label:"New Item ID", code:spareId, button:"Enter New Item ID",
          placeholder:"Scan new barcode", legend:"Identify item",
          genericHint:"That doesn't match the replacement label. Check the digits on the desk tray and scan again." },
        tray:[gTrayBook(title, spareId, "replacement barcode label")] });
    }
    var finalId = trap === "inuse" ? spareId : newId;
    steps.push({ kind:"confirm", pane:"Change Item ID", activeWizard:"Change Item ID",
      instruction:"Old ID " + oldId + ", new ID " + finalId + ". Commit it with Modify, along the bottom — then Close.",
      short:"Modify to commit the new ID.",
      hint:"Modify swaps the barcode. Close leaves the unreadable one in place.",
      panel:iNotes(title, oldId, "BOOK", "BLUEBELL", "BLUEBELL") +
        uForm("Change Item ID", [["Title",title],["Item ID",oldId],["New Item ID",finalId]]) +
        gPanel("Item History", [["Total checkouts",String(checkouts)],
          ["Previous user","Kept on record"]]),
      confirm:{ label:"Modify", wrongLabel:"Close",
        wrongHint:"Close leaves the unreadable barcode " + oldId + " in place — the next scan fails all over again. Modify commits the new ID." } });
    steps.push({ kind:"say", pane:"Change Item ID", activeWizard:"Change Item ID",
      instruction:"Barcode swapped. Finish the rep: what happens to the item's history?",
      short:"Read back: history transfers.",
      hint:"Previous user and total checkouts (" + checkouts + ") transfer to the new ID — only the barcode changed.",
      panel:gPanel("Item ID Changed", [["Title","“" + esc(title) + "”"],
        ["Old Item ID",esc(oldId)],["New Item ID",esc(finalId)],
        ["Total checkouts",String(checkouts) + " — kept"]]),
      options:gSay(rep,
        "“New barcode on, and the history came with it — previous user and all " + checkouts + " checkouts transfer to the new ID. Only the barcode changed.”",
        [["🧹","“Fresh barcode, fresh start — history wiped clean.”","Sounds tidy",
          "History isn't lost in a Change Item ID — previous user and total checkouts transfer to the new barcode."],
         ["📝","“We had to make a whole new record for it.”","Sounds thorough",
          "No new record needed — Change Item ID swaps only the barcode field and keeps the same record, history and all."]]) });
    queue.push({ rep:rep, label:"“" + title + "” — new barcode",
      trap: trap ? { inuse:"barcode already in use", near:"near-match copy",
        history:"history transfer" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 6c. Mark Item Missing (Willow) ---------- */
function buildMissingQueue(used){
  var pool = gPools(used), queue = [];
  var calls = ["FIC","813.54","QA76","741.5","PS3552","J FIC","796.3","DA910","REF 973","LH 929"];
  /* trap: override (doesn't normally circulate) | confusion (missing vs lost) | wrongcopy */
  var plan = [null,null,null,"override","confusion",null,"override","wrongcopy",null,"override"];
  plan.forEach(function(trap, idx){
    var rep = idx + 1;
    var title = pool.title();
    var itemId = pool.item(), decoyId1 = pool.item(), decoyId2 = pool.item();
    var call = calls[idx % calls.length];
    var type = trap === "override" ? (rep % 2 ? "REFERENCE" : "LOCAL HISTORY") : "BOOK";
    var trayBook = { icon:"🔎", what:"“" + title + "”",
      note:"catalogue says BLUEBELL shelves · call " + call + " · not found" };
    var steps = [];
    steps.push(iWizard("Mark Item Missing",
      trap === "confusion"
        ? "Shelf search done twice: “" + title + "” should be at call " + call + " and simply isn't there. No patron has reported anything — staff can't find it. First move: Mark Item Missing, in the Items group."
        : "“" + title + "” should be on the BLUEBELL shelves at call " + call + ", and the shelf search came up empty. First move: Mark Item Missing, in the Items group of the wizard list.",
      "Can't find “" + title + "”. Wizard list, Items group.",
      "Mark Item Missing is for an item staff can't find. Mark Item Lost is the patron-reports-it-lost door — different wizard, different record.",
      [trayBook]));
    steps.push(iSearchStep("Mark Item Missing", "Mark Item Missing", title,
      "Search for the item by title: “" + title + "”. Then pick the correct copy from the hit list.",
      "Search by title: “" + title + "”.",
      "Search the title — “" + title + "” — then choose the BLUEBELL copy that should be on the shelf.",
      [trayBook]));
    var decoy2 = trap === "wrongcopy"
      ? [decoyId2,"BLUEBELL","BLUEBELL",
         "Another BLUEBELL copy · different call number",
         "That BLUEBELL copy sits at a different call number and is accounted for. The missing one is call " + call + ", Item ID " + itemId + " — marking the wrong copy hides a book that's actually there."]
      : [decoyId2,"PINEWOOD","PINEWOOD",
         "Pinewood's copy · on their shelves",
         "That's Pinewood's copy, safe on their shelves. The missing copy is BLUEBELL's, Item ID " + itemId + "."];
    steps.push(iHitStep("Mark Item Missing", "Mark Item Missing", title, [
      [itemId,"BLUEBELL","BLUEBELL",
        "BLUEBELL copy · call " + call + " · should be on shelf", ""],
      [decoyId1,"BLUEBELL","CHECKED OUT",
        "BLUEBELL copy · checked out to a patron",
        "That copy is checked out — its whereabouts are known. The missing copy is the one that should be on the shelf, Item ID " + itemId + "."],
      decoy2
    ], 0,
      "Hit list — several copies. Select the correct item record: the BLUEBELL copy at call " + call + " that should be on the shelf, Item ID " + itemId + ".",
      "Select the BLUEBELL shelf copy, call " + call + ".",
      "Correct copy: BLUEBELL, call " + call + ", Item ID " + itemId + ", current location BLUEBELL but not found.",
      rep));
    steps.push({ kind:"confirm", pane:"Mark Item Missing", activeWizard:"Mark Item Missing",
      instruction:"Correct copy selected. Mark it with Mark Item Missing, along the bottom." +
        (trap === "override" ? " This is a " + type + " item — it doesn't normally circulate, so watch for an override screen." : ""),
      short:"Mark Item Missing to commit.",
      hint:"Mark Item Missing checks it out to the MISSING user and shadows it from the public. Close leaves it showing as available.",
      panel:iNotes(title, itemId, type, "BLUEBELL", "BLUEBELL") +
        gPanel("Item Information", [["Title","“" + esc(title) + "”"],["Call number",esc(call)],
          ["Shelf search","Not found"]]),
      confirm:{ label:"Mark Item Missing", wrongLabel:"Close",
        wrongHint:"Close leaves the catalogue promising a book the shelf doesn't have — the next patron gets sent on the same hunt. Mark Item Missing." } });
    if (trap === "override") {
      steps.push({ kind:"dialog", pane:"Mark Item Missing", activeWizard:"Mark Item Missing",
        dialogTitle:"Override Required",
        instruction:"The override screen — this " + type + " item doesn't normally circulate, so marking it missing needs an override. Read it and pick the finishing button.",
        hint:"Override & Mark Item Missing completes the job. Cancelling leaves a non-circulating item showing as available.",
        panel:iNotes(title, itemId, type, "BLUEBELL", "BLUEBELL"),
        dialogBody:"“<b>" + esc(title) + "</b>” is a <b>" + esc(type) + "</b> item and does not normally circulate. Override and mark it missing?",
        options:[
          gOpt("Override & Mark Item Missing", "", true, ""),
          gOpt("Cancel", "", false,
            "Cancelling abandons the marking halfway — the item still shows as available. Override & Mark Item Missing finishes it."),
          gOpt("Discharge Item", "", false,
            "Discharging checks an item in; this one can't be found to check in. Override & Mark Item Missing is the button.")
        ],
        feedbackAfter:"🔎 Override accepted — item marked missing." });
    }
    steps.push({ kind:"say", pane:"Mark Item Missing", activeWizard:"Mark Item Missing",
      instruction:"Marked. Finish the rep: where the item sits now, and how it comes back if it turns up.",
      short:"Read back: MISSING, shadowed, check-in restores.",
      hint:"Checked out to the MISSING user, current location MISSING, shadowed from the public; checking it in restores it.",
      panel:iNotes(title, itemId, type, "BLUEBELL", "MISSING") +
        gPanel("Item Marked Missing", [["Checked out to","MISSING user"],
          ["Current Location","MISSING"],["Public catalogue","Shadowed"]]),
      options:gSay(rep,
        "“Marked missing — it's checked out to the MISSING user, current location MISSING, and shadowed from the public catalogue. If it turns up, checking it in restores it.”",
        [["🚫","“Marked lost and billed to the last patron.”","Sounds decisive",
          "Nobody lost it — staff can't find it. Missing is the staff-search status; lost and billing belong to a patron reporting a loss."],
         ["🗑️","“Deleted from the catalogue until further notice.”","Tidy",
          "The record isn't deleted — it's shadowed from the public and checked out to MISSING, so a check-in restores it the moment it surfaces."]]) });
    queue.push({ rep:rep, label:"“" + title + "” — marked missing",
      trap: trap ? { override:"override — doesn't normally circulate",
        confusion:"missing vs lost", wrongcopy:"wrong copy" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 6d. Mark Item Lost (Miso) ---------- */
function buildLostItemQueue(used){
  var pool = gPools(used), queue = [];
  /* trap: discharge (discharge-first temptation) | fee | waive | confusion (missing) */
  var plan = [null,null,null,"discharge",null,"fee",null,"waive","confusion",null];
  plan.forEach(function(trap, idx){
    var rep = idx + 1;
    var patron = pool.patron(), first = uFirst(patron);
    var title = pool.title(), decoy1 = pool.title(), decoy2 = pool.title();
    var card = pool.card(), itemId = pool.item();
    var replacement = 14 + rep * 2, fee = 5, total = replacement + fee;
    var steps = [];
    steps.push(iWizard("Mark Item Lost",
      first + " is at the desk: “I've lost “" + title + "”. I've searched everywhere.” The item isn't in hand — the patron is reporting it lost. First move: Mark Item Lost, in the Items group.",
      first + " reports “" + title + "” lost. Wizard list, Items group.",
      "A patron reporting an item lost is Mark Item Lost. Mark Item Missing is staff can't find it on the shelf — not this.",
      [{icon:"🗣️", what:patron, note:"“I've lost “" + title + "”.”"}]));
    steps.push({ kind:"scan", pane:"Mark Item Lost", activeWizard:"Mark Item Lost",
      instruction:"Load " + first + "'s record first: scan their card into User ID — barcode's on the desk tray — then Get User Information.",
      short:"User ID, then Get User Information.",
      hint:"Card barcodes start with 10 and go in the User ID field.",
      scan:{ label:"User ID", code:card, button:"Get User Information",
        placeholder:"Scan user card", legend:"Identify user",
        genericHint:"No user found for that ID. Check the digits on " + patron + "'s card and scan again." },
      tray:[gTrayCard(patron, card)] });
    var checkoutOpts = [
      gOpt("“" + title + "”", "Checked out to " + first + " · due " + standardDue(), true, ""),
      gOpt("“" + decoy1 + "”", "Also on " + first + "'s record", false,
        "That's a different checkout. " + first + " lost “" + title + "” — marking the wrong title lost bills them for a book they still have."),
      gOpt("“" + decoy2 + "”", "Also on " + first + "'s record", false,
        "Not that one — read the whole title. The lost item is “" + title + "”.")
    ];
    steps.push({ kind:"choice", pane:"Mark Item Lost", activeWizard:"Mark Item Lost",
      instruction:first + "'s checkouts are on screen. Select the item they lost: “" + title + "”.",
      short:"Select “" + title + "” from the checkouts.",
      hint:"The lost item is “" + title + "”, Item ID " + itemId + ".",
      panel:gPanel("User Information", [["Name",esc(patron)],["User ID",esc(card)],
        ["Status",'<span class="wf-status-ok">OK</span>']]) +
        gTable("List of checkouts", ["Title","Item ID","Date Due"],
          [[esc(title),esc(itemId),esc(standardDue())],
           [esc(decoy1),esc(pool.item()),esc(standardDue())],
           [esc(decoy2),esc(pool.item()),esc(standardDue())]]),
      options:uRotate(checkoutOpts, rep) });
    steps.push({ kind:"choice", pane:"Mark Item Lost", activeWizard:"Mark Item Lost",
      instruction: trap === "discharge"
        ? "Careful — the tempting move is to discharge the item first to “tidy the record”. Think about what marking lost has to preserve, then pick the action."
        : "Item selected. Which action marks it lost the right way?",
      short:"Mark lost — without discharging first.",
      hint:"Mark Item Lost sets current location LOST-CLAIM and keeps the item on " + first + "'s record. Discharging first cuts that link.",
      panel:iNotes(title, itemId, "BOOK", "BLUEBELL", "CHECKED OUT"),
      options:uRotate([
        gOpt("Mark Item Lost", "Current location becomes LOST-CLAIM", true, ""),
        gOpt("Discharge Item First", "Tidy the record, then mark lost", false,
          "Discharging first takes the item off " + first + "'s record — then there's nothing linking them to the loss or the bill. Mark it lost without discharging."),
        gOpt("Mark Item Missing", "Staff-search status", false,
          "Missing means staff can't find it on the shelf. " + first + " is reporting it lost — that's Mark Item Lost, current location LOST-CLAIM.")
      ], rep + 1) });
    var billOpts;
    if (trap === "waive") {
      billOpts = [
        gOpt("No Lost Bill — Waived", "Supervisor waived replacement and fee", true, ""),
        gOpt("Create Lost Bill — " + gMoney(total), gMoney(replacement) + " replacement + " + gMoney(fee) + " processing fee", false,
          "The supervisor waived this one. Creating the bill anyway charges " + first + " for a loss the library agreed to forgive."),
        gOpt("Create Processing Fee Only — " + gMoney(fee), "Half measures", false,
          "Waived means waived — replacement and processing fee both. No lost bill on this rep.")
      ];
    } else {
      billOpts = [
        gOpt("Create Lost Bill — " + gMoney(total),
          gMoney(replacement) + " replacement + " + gMoney(fee) + " processing fee", true, ""),
        gOpt("Create Lost Bill — " + gMoney(replacement), "Replacement only, no processing fee", false,
          "That forgets the " + gMoney(fee) + " processing fee. The lost bill is replacement plus processing fee: " + gMoney(total) + "."),
        gOpt("No Lost Bill", "Mark lost and move on", false,
          "Marking lost without the bill leaves the library out a book with nothing on the record. Create the lost bill — " + gMoney(total) + " with the processing fee.")
      ];
    }
    steps.push({ kind:"choice", pane:"Mark Item Lost", activeWizard:"Mark Item Lost",
      instruction: trap === "waive"
        ? "The supervisor has waived the charges on this one — replacement and processing fee both. What happens with the lost bill?"
        : trap === "fee"
          ? "Now the money. Replacement is " + gMoney(replacement) + " and there's a " + gMoney(fee) + " processing fee. Which bill do you create?"
          : "Now the money: replacement " + gMoney(replacement) + " plus a " + gMoney(fee) + " processing fee. Which bill do you create?",
      short: trap === "waive" ? "Lost bill: waived." : "Lost bill: " + gMoney(total) + " with fee.",
      hint: trap === "waive" ? "Waived by the supervisor — no lost bill."
        : "Create the lost bill with the processing fee: " + gMoney(replacement) + " + " + gMoney(fee) + " = " + gMoney(total) + ".",
      panel:iNotes(title, itemId, "BOOK", "BLUEBELL", "LOST-CLAIM") +
        gPanel("Lost Item", [["Replacement cost",gMoney(replacement)],
          ["Processing fee",gMoney(fee)]]),
      options:uRotate(billOpts, rep + 2) });
    steps.push({ kind:"confirm", pane:"Mark Item Lost", activeWizard:"Mark Item Lost",
      instruction:"Everything set: “" + title + "” to LOST-CLAIM, " +
        (trap === "waive" ? "bill waived" : "lost bill " + gMoney(total)) +
        ", item staying on " + first + "'s record. Commit with Mark Item Lost, along the bottom.",
      short:"Mark Item Lost to commit.",
      hint:"Mark Item Lost commits it — no discharge. Close leaves the item showing as an ordinary checkout.",
      panel:iNotes(title, itemId, "BOOK", "BLUEBELL", "LOST-CLAIM") +
        gPanel("Mark Item Lost", [["For",esc(patron)],
          ["Lost bill", trap === "waive" ? "Waived" : gMoney(total)],
          ["Public catalogue","Shadowed · holds prevented"]]),
      confirm:{ label:"Mark Item Lost", wrongLabel:"Close",
        wrongHint:"Close abandons the marking — the item still shows as checked out and due, and overdue notices keep coming. Mark Item Lost commits it." } });
    steps.push({ kind:"say", pane:"Mark Item Lost", activeWizard:"Mark Item Lost",
      instruction:"Marked lost. Finish the rep: tell " + first + " where the item sits now and what happens if it turns up.",
      short:"Read back: LOST-CLAIM, stays on record.",
      hint:"Current location LOST-CLAIM, shadowed, holds prevented; stays on the record until the bill is paid, forgiven or waived, or the item is returned.",
      panel:iNotes(title, itemId, "BOOK", "BLUEBELL", "LOST-CLAIM") +
        gPanel("Item Marked Lost", [["Current Location","LOST-CLAIM"],
          ["On " + first + "'s record","Yes — not discharged"],
          ["Lost bill", trap === "waive" ? "Waived" : gMoney(total)]]),
      options:gSay(rep,
        trap === "waive"
          ? "“It's marked lost and the charges are waived. It stays on your record as LOST-CLAIM for now — if the book turns up, bring it in and we'll check it in and clear it.”"
          : "“It's marked lost — current location LOST-CLAIM — with a " + gMoney(total) + " bill including the processing fee. It stays on your record until the bill is paid, forgiven or waived, or the book turns up and comes back.”",
        [["📥","“All discharged and off your record — nothing to worry about.”","Reassuring",
          "It was never discharged — a lost item stays on the record until the bill is settled or the item returns. Don't promise it's gone."],
         ["📌","“Others can still place holds on that copy meanwhile.”","Helpful",
          "A lost item is shadowed and holds are prevented on it. The queue waits for a copy that exists."]]) });
    queue.push({ rep:rep, label:patron + " — “" + title + "” lost",
      trap: trap ? { discharge:"discharge-first temptation", fee:"processing fee",
        waive:"bill waived", confusion:"lost vs missing" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 6e. Claims Returned (Fern) ---------- */
function buildClaimsQueue(used){
  var pool = gPools(used), queue = [];
  /* trap: counter (repeat claim alert) | note (shelf-search note) | near (near-match patron) */
  var plan = [null,null,null,"counter",null,"note",null,"counter","near",null];
  plan.forEach(function(trap, idx){
    var rep = idx + 1;
    var patron = pool.patron(), first = uFirst(patron);
    var nearPatron = pool.patron(), nearFirst = uFirst(nearPatron);
    var title = pool.title(), decoy1 = pool.title(), decoy2 = pool.title();
    var card = pool.card(), nearCard = pool.card(), itemId = pool.item();
    var today = new Date();
    var todayLabel = fmtDue(today);
    var steps = [];
    steps.push(iWizard("Claims Returned",
      first + " is at the desk, certain: “I returned “" + title + "” — I put it in the bookdrop myself.” The record still shows it checked out. First move: Claims Returned, in the Items group.",
      first + " claims “" + title + "” returned. Wizard list, Items group.",
      "Claims Returned marks the claim with a date while the shelf is searched. Discharging on the spot takes their word as the record — that's not the process.",
      [{icon:"🗣️", what:patron, note:"“I returned “" + title + "”.”"}]));
    var scanTray = [gTrayCard(patron, card)];
    var scanWrong = {};
    if (trap === "near") {
      scanTray.push(gTrayCard(nearPatron, nearCard, "card left on the desk"));
      scanWrong[nearCard] = "That's " + nearFirst + "'s card, left on the desk — a claims-returned mark on the wrong record helps nobody. " + first + "'s card is the other one.";
    }
    steps.push({ kind:"scan", pane:"Claims Returned", activeWizard:"Claims Returned",
      instruction:"Load the right patron: scan " + first + "'s card into User ID — barcode's on the desk tray — then Get User Information." +
        (trap === "near" ? " Mind the other card sitting on the desk." : ""),
      short:"User ID, then Get User Information.",
      hint:"Card barcodes start with 10. " + first + "'s card, then Get User Information.",
      scan:{ label:"User ID", code:card, button:"Get User Information",
        placeholder:"Scan user card", legend:"Identify user", wrong:scanWrong,
        genericHint:"No user found for that ID. Check the digits on " + patron + "'s card and scan again." },
      tray:scanTray });
    steps.push({ kind:"choice", pane:"Claims Returned", activeWizard:"Claims Returned",
      instruction:first + "'s checkouts are on screen. Select the item they claim to have returned: “" + title + "”.",
      short:"Select “" + title + "” from the checkouts.",
      hint:"The claimed item is “" + title + "”, Item ID " + itemId + ".",
      panel:gPanel("User Information", [["Name",esc(patron)],["User ID",esc(card)],
        ["Status",'<span class="wf-status-ok">OK</span>']]) +
        gTable("List of checkouts", ["Title","Item ID","Date Due"],
          [[esc(title),esc(itemId),esc(standardDue())],
           [esc(decoy1),esc(pool.item()),esc(standardDue())],
           [esc(decoy2),esc(pool.item()),esc(standardDue())]]),
      options:uRotate([
        gOpt("“" + title + "”", "The one " + first + " claims to have returned", true, ""),
        gOpt("“" + decoy1 + "”", "Also on " + first + "'s record", false,
          "Wrong checkout — " + first + " is claiming “" + title + "”. A claim on the wrong title sends the shelf search after the wrong book."),
        gOpt("“" + decoy2 + "”", "Also on " + first + "'s record", false,
          "Not that one — read the whole title. The claim is for “" + title + "”.")
      ], rep) });
    steps.push({ kind:"choice", pane:"Claims Returned", activeWizard:"Claims Returned",
      instruction:"Item selected. " + first + " is quite sure — but the shelf hasn't been searched yet. Which action is the honest one?",
      short:"Mark claims returned — don't discharge yet.",
      hint:"Mark it claims returned with today's date. It stays on the record pending the shelf search.",
      panel:iNotes(title, itemId, "BOOK", "BLUEBELL", "CHECKED OUT"),
      options:uRotate([
        gOpt("Mark Claims Returned", "Date the claim; search the shelf", true, ""),
        gOpt("Discharge Item Now", "Take their word for it", false,
          "Discharging immediately writes the book off the record on a claim alone — if it never surfaces, there's no trail. Mark claims returned and search first."),
        gOpt("Mark Item Lost", "Bill them and move on", false,
          "Lost is for a patron who says they lost it. " + first + " says they returned it — claims returned, shelf search, then decide.")
      ], rep + 1) });
    steps.push({ kind:"calendar", pane:"Claims Returned", activeWizard:"Claims Returned",
      instruction:"Set the claims returned date: today, " + todayLabel + " — the day the claim is made. Pick it on the calendar gadget.",
      short:"Claims returned date: today, " + todayLabel + ".",
      hint:"The calendar is open at " + U_MONTHS[today.getMonth()] + " " + today.getFullYear() +
        " — pick day " + today.getDate() + ", today.",
      panel:iNotes(title, itemId, "BOOK", "BLUEBELL", "CHECKED OUT"),
      calendar:{ year:today.getFullYear(), month:today.getMonth() + 1,
        monthName:U_MONTHS[today.getMonth()], day:today.getDate(),
        label:"Claims returned date", legend:"Claims Returned",
        wrongHint:"The claims returned date is today — " + todayLabel + ", the day the claim is made. Not the due date, not the day they think they returned it." } });
    if (trap === "counter") {
      steps.push({ kind:"dialog", pane:"Claims Returned", activeWizard:"Claims Returned",
        dialogTitle:"Claims Returned Alert",
        instruction:"An alert window — the counter on this record has something to say. Read it before clicking.",
        hint:"A repeat claim gets noted for a supervisor and the search still happens. It doesn't get discharged or billed on the spot.",
        panel:iNotes(title, itemId, "BOOK", "BLUEBELL", "CHECKED OUT"),
        dialogBody:"<b>" + esc(patron) + "</b> has <b>2 previous claims returned</b> on record. Note this claim for a supervisor and continue with the shelf search?",
        options:[
          gOpt("Continue — Note for Supervisor", "", true, ""),
          gOpt("Discharge Item Anyway", "", false,
            "The alert is exactly why we don't discharge on a claim. Note it for a supervisor, mark the claim, search the shelf."),
          gOpt("Bill the Item Now", "", false,
            "Billing before the search punishes a patron who may well have returned it. Mark the claim, note the counter, search first.")
        ],
        feedbackAfter:"↩️ Claim noted for a supervisor. Now the shelf-search note." });
    }
    steps.push({ kind:"choice", pane:"Claims Returned", activeWizard:"Claims Returned",
      instruction: trap === "note"
        ? "Date set. The desk is busy and the queue is watching — but one step makes the search actually happen. What do you leave behind?"
        : "Date set. What do you leave behind so the shelf search actually happens?",
      short:"Leave the shelf-search note.",
      hint:"Add the shelf-search note — title, call number, where to look. Without it, the claim sits and nobody searches.",
      panel:gPanel("Claims Returned", [["Title","“" + esc(title) + "”"],
        ["For",esc(patron)],["Claims returned date",esc(todayLabel)]]),
      options:uRotate([
        gOpt("Add Shelf-Search Note", "Title and where to look", true, ""),
        gOpt("Skip the Note", "Someone will notice eventually", false,
          "Skipping the shelf-search note is how claims age into bills. The note is what puts “" + title + "” on the search list."),
        gOpt("Tell " + first + " to Search the Shelf", "They know what it looks like", false,
          "The search is staff work, with the record in hand. Add the shelf-search note and let " + first + " go.")
      ], rep + 2) });
    steps.push({ kind:"say", pane:"Claims Returned", activeWizard:"Claims Returned",
      instruction:"Claim marked, note left. Finish the rep: tell " + first + " what happens next — honestly.",
      short:"Read back: on record pending search.",
      hint:"Stays on the record pending the search; found on the shelf means check-in, not found means the bill or lost route.",
      panel:gPanel("Claims Returned", [["Title","“" + esc(title) + "”"],
        ["Claims returned date",esc(todayLabel)],
        ["Status","On record — pending shelf search"]]),
      options:gSay(rep,
        "“I've marked it claims returned as of today and we'll search the shelves. It stays on your record while we look — if we find it, we check it in and that's the end of it; if it doesn't turn up, we'll talk about the bill or marking it lost.”",
        [["📥","“All discharged — off your record, forget about it.”","Reassuring",
          "It isn't discharged — it stays on the record pending the search. Promising it's gone sets up a nasty surprise if it never surfaces."],
         ["🧾","“You'll need to pay for it today, just in case.”","Efficient",
          "No bill before the search. Found on the shelf means check-in; only if it isn't found does the bill or lost route start."]]) });
    queue.push({ rep:rep, label:patron + " — “" + title + "” claimed",
      trap: trap ? { counter:"repeat-claim alert", note:"shelf-search note",
        near:"near-match patron" }[trap] : null,
      steps:steps });
  });
  return queue;
}


/* ---------- 7. Final batch (guide: Special Circulation Functions,
   Cash Management, Appendix A Circulation Sets, Appendix B Refunding
   Paid Bills) ----------
   Same plain replica windows and drill mechanics. Special, In-Transit
   and Cash Management groups join the wizard list. */

function fWizard(wizard, group, instruction, short, hint, tray){
  return { kind:"wizard", wizard:wizard, pane:"Circulation",
    instruction:instruction, short:short, hint:hint, tray:tray || [] };
}
function fScan(pane, wizard, label, code, button, instruction, short, hint, tray, wrong, panel){
  return { kind:"scan", pane:pane, activeWizard:wizard,
    instruction:instruction, short:short, hint:hint, panel:panel || "",
    scan:{ label:label, code:code, button:button,
      placeholder:label === "User ID" ? "Scan user card" : "Scan item barcode",
      wrong:wrong || {},
      genericHint:"No match for that ID. Check the barcode on the desk tray and scan again — " + label + " barcodes are the ones that belong in this field." },
    tray:tray || [] };
}
function fChoice(pane, wizard, instruction, short, hint, panel, options, feedbackAfter){
  return { kind:"choice", pane:pane, activeWizard:wizard, instruction:instruction,
    short:short, hint:hint, panel:panel || "", options:options, feedbackAfter:feedbackAfter };
}
function fConfirm(pane, wizard, instruction, short, hint, panel, label, wrongLabel, wrongHint){
  return { kind:"confirm", pane:pane, activeWizard:wizard, instruction:instruction,
    short:short, hint:hint, panel:panel || "",
    confirm:{ label:label, wrongLabel:wrongLabel, wrongHint:wrongHint } };
}
function fSay(pane, wizard, instruction, hint, panel, options){
  return { kind:"say", pane:pane, activeWizard:wizard, instruction:instruction,
    short:"Finish the rep.", hint:hint, panel:panel || "", options:options };
}
function fPayType(pane, wizard, payType, amount){
  return fChoice(pane, wizard,
    "Payment Type dropdown: the money arrived by " + payType.toLowerCase() + ". Record it the way it actually arrived.",
    "Payment Type: " + payType + ".",
    "They paid by " + payType.toLowerCase() + " — record " + payType + ", or the till summary won't reconcile.",
    gPanel("Payment", [["Amount", gMoney(amount)], ["Payment Type", "— select —"]]),
    ["Cash","Card","Check"].map(function(t){
      return gOpt(t, t === "Cash" ? "Notes and coins in the till" : t === "Card" ? "Through the card reader" : "Paper check, banked later",
        t === payType, "They paid by " + payType.toLowerCase() + ". Recording " + t.toLowerCase() + " makes tonight's till summary wrong.");
    }));
}

/* ---------- 7a. Mark Item Used (Barnaby) ---------- */
function buildMarkUsedQueue(used){
  var pool = gPools(used), queue = [];
  var contexts = [
    "left on the reading-room table after a long study session",
    "found on the returns trolley inside the library — used here, never checked out",
    "brought to the desk from the reference shelves",
    "left by the photocopier after someone copied a chapter",
    "gathered from the children's area after story time",
    "left in a study carrel at closing time",
    "found on a window seat with a bookmark still in it",
    "brought back from the local-history corner",
    "left on the newspaper table this morning",
    "collected from the quiet room after an exam revision session"
  ];
  var traps = [null,null,"patron-card","take-home",null,"checkin",null,"reference",null,"patron-card"];
  for (var idx = 0; idx < 10; idx++) {
    var rep = idx + 1, trap = traps[idx];
    var title1 = pool.title(), title2 = pool.title(), patron = pool.patron();
    var code1 = pool.item(), code2 = pool.item(), card = pool.card();
    var uses1 = 3 + rep, uses2 = 1 + (rep % 5);
    var steps = [];
    steps.push(fWizard("Mark Item Used", "Special",
      "“" + title1 + "” was " + contexts[idx] + ". It never left the building, but the use still counts — in-house use statistics are how the library proves the shelves earn their keep. First move: Mark Item Used, in the Special group of the wizard list.",
      "In-house use to record. Wizard list, Special group.",
      "Mark Item Used, Special group. Check In discharges a loan — this book was never on loan, it was used in the library.",
      [gTrayBook(title1, code1, "used in the library"), gTrayBook(title2, code2, "also used in the library")]));
    var tray1 = [gTrayBook(title1, code1, "used in the library")], wrong1 = {};
    if (trap === "patron-card") {
      tray1.push(gTrayCard(patron, card, "left on the desk by the last patron"));
      wrong1[card] = "That's " + patron + "'s library card — Mark Item Used wants the item's barcode, not a patron. In-house use is about the item, whoever read it. Scan “" + title1 + "”.";
    }
    steps.push(fScan("Mark Item Used", "Mark Item Used", "Item ID", code1, "Mark Item Used",
      "Scan or type the Item ID for “" + title1 + "”, then Mark Item Used." +
        (trap === "patron-card" ? " Mind what's on the desk — not everything with a barcode belongs in this field." : ""),
      "Item ID, then Mark Item Used.",
      "Item barcodes start with 30. Scan “" + title1 + "”, then Mark Item Used.",
      tray1, wrong1,
      gPanel("Mark Item Used", [["Last activity", "—"], ["In-house uses", String(uses1)]])));
    steps.push(fChoice("Mark Item Used", "Mark Item Used",
      "The record updates: Last activity is today, and In-house uses climbs from " + uses1 + " to " + (uses1 + 1) + ". There's another in-house item in the pile. What's the rhythm?",
      "Recorded. Keep scanning?",
      "Keep scanning — Mark Item Used stays open for the next item. Discharging would pretend a loan ended; there never was one.",
      gPanel("“" + title1 + "”", [["Last activity", "Today"], ["In-house uses", String(uses1 + 1)]]),
      uRotate([
        gOpt("Continue scanning", "Next in-house item, same window", true, ""),
        gOpt("Discharge it in Check In", "Treat it as a return", false,
          "Check In is for items coming back from loan. This one never left — Mark Item Used already recorded the use. Continue scanning."),
        gOpt("Check it out to someone", "Put it on a record", false,
          "Nobody is borrowing it. In-house use needs no patron at all — just the item, counted. Continue scanning.")
      ], rep)));
    if (trap === "take-home") {
      steps.push(fChoice("Mark Item Used", "Mark Item Used",
        "Wait — “" + title2 + "” isn't from the reading room. " + patron + " is holding it and wants to take it home. Does it belong in this pile?",
        "One of these is leaving. Which door?",
        "An item going home is a checkout, not an in-house use. Set it aside for the Checkout wizard — Mark Item Used is only for items used in the library.",
        gPanel("On the desk", [["“" + title2 + "”", "In " + patron + "'s hands"], ["Request", "“Can I borrow this one?”"]]),
        uRotate([
          gOpt("Set it aside for Checkout", "It's leaving the building", true, ""),
          gOpt("Mark it used anyway", "A use is a use", false,
            "Marking it used records in-house use and sends it home with no loan on record — the library would have no idea where it went. Items leaving go through Checkout."),
          gOpt("Discharge it", "Clear it off", false,
            "There's no loan to discharge. " + patron + " wants to borrow it — that's Checkout, with their card first.")
        ], rep + 1)));
    } else if (trap === "reference") {
      steps.push(fChoice("Mark Item Used", "Mark Item Used",
        "“" + title2 + "” is a reference item — it never circulates at all. A patron spent an hour with it at the table. Does it still get counted?",
        "Reference item, used in-house. Count it?",
        "Yes — reference items are exactly where in-house use statistics matter most. They never check out, so Mark Item Used is the only count they get.",
        gPanel("“" + title2 + "”", [["Item Type", "REFERENCE"], ["Circulates", "No — library use only"]]),
        uRotate([
          gOpt("Yes — mark it used", "In-house use is its only statistic", true, ""),
          gOpt("No — it never circulates, so skip it", "Nothing to record", false,
            "Skipping it makes reference look unused, and unused-looking collections get cut. Mark Item Used is how reference proves its worth."),
          gOpt("Check it out to the patron", "Give it a loan", false,
            "Reference items don't leave. The use happened here — Mark Item Used records it without inventing a loan.")
        ], rep + 1)));
    }
    steps.push(fScan("Mark Item Used", "Mark Item Used", "Item ID", code2, "Mark Item Used",
      trap === "take-home"
        ? "The next genuine in-house item from the pile is another copy for the count — scan its Item ID, then Mark Item Used."
        : "Second item: scan “" + title2 + "” into Item ID, then Mark Item Used. Same move, every time.",
      "Next Item ID, then Mark Item Used.",
      "Item barcodes start with 30 — scan the book, not a card.",
      [gTrayBook(title2, code2, trap === "take-home" ? "next in-house item" : "used in the library")], {},
      gPanel("Mark Item Used", [["Items marked this session", "1"], ["In-house uses — “" + title2 + "”", String(uses2)]])));
    steps.push(fChoice("Mark Item Used", "Mark Item Used",
      "Both items counted. Where do they go now?",
      "Route the counted items.",
      "Back to the reshelving trolley — they were used here, counted here, and shelve here.",
      gPanel("Session", [["Items marked used", "2"], ["Loans created", "0"], ["Discharges", "0"]]),
      uRotate([
        gOpt("Reshelving trolley", "Back to the shelves", true, ""),
        gOpt("Holds shelf", "Someone must be waiting", false,
          "No hold was trapped — these were simply used and counted. Reshelving trolley."),
        gOpt("Transit bin", "Off to another branch", false,
          "Nothing here is travelling. In-house items go back to their own shelves.")
      ], rep + 2)));
    steps.push(fConfirm("Mark Item Used", "Mark Item Used",
      "Pile counted and routed. Close the Mark Item Used window to finish the rep.",
      "Close to finish.",
      "Close, bottom centre — the session's counts are already recorded.",
      gPanel("Mark Item Used", [["Items marked this session", "2"]]),
      "Close", "Leave Window Open",
      "Leaving it open invites the next scan to land in the wrong window. Close finishes the session cleanly."));
    queue.push({ rep:rep, label:"“" + title1 + "” + 1 more — in-house use",
      trap: trap ? { "patron-card":"patron card scanned", "take-home":"item leaving the library",
        "checkin":"check-in temptation", "reference":"reference item" }[trap] : null,
      steps:steps });
  }
  return queue;
}

/* ---------- 7b. Ephemeral Checkout (Hazel) ---------- */
function buildEphemeralQueue(used){
  var pool = gPools(used), queue = [];
  var materials = [
    ["seed packets", "SEED PACKET"], ["paperback giveaways", "PAPERBACK"],
    ["craft kits", "CRAFT KIT"], ["exam practice papers", "EXAM PAPER"],
    ["seed packets", "SEED PACKET"], ["board-game score sheets", "SCORE SHEET"],
    ["paperback giveaways", "PAPERBACK"], ["craft kits", "CRAFT KIT"],
    ["seed packets", "SEED PACKET"], ["exam practice papers", "EXAM PAPER"]
  ];
  var copiesPlan = [2,3,1,3,2,4,2,3,2,4];
  var traps = [null,null,null,"count","brief","standard",null,"count",null,"brief"];
  for (var idx = 0; idx < 10; idx++) {
    var rep = idx + 1, trap = traps[idx], copies = copiesPlan[idx];
    var patron = pool.patron(), first = patron.split(" ")[0];
    var material = materials[idx][0], itemType = materials[idx][1];
    var card = pool.card(), itemCode = pool.item();
    var steps = [];
    steps.push(fWizard("Ephemeral", "Special",
      patron + " is taking " + copies + " " + material + " — impermanent materials that go out and are gone for good. They still count as circulation, but nobody brings them back. First move: Ephemeral, in the Special group of the wizard list.",
      "Impermanent materials. Wizard list, Special group.",
      "Ephemeral, Special group. Standard Checkout would leave " + copies + " loans sitting on " + first + "'s record for items that will never return.",
      [gTrayCard(patron, card), { icon:"🌱", what:copies + " × " + material, note:"impermanent — not coming back" }]));
    steps.push(fScan("Ephemeral", "Ephemeral", "User ID", card, "Get User Information",
      "Patron first, as always: " + first + "'s card into User ID, then Get User Information.",
      "User ID, then Get User Information.",
      "Card barcodes start with 10, then Get User Information.",
      [gTrayCard(patron, card)], {},
      gPanel("Ephemeral", [["Material", itemType], ["Copies on the desk", String(copies)]])));
    if (trap === "brief") {
      steps.push(fChoice("Ephemeral", "Ephemeral",
        "The " + material + " have no catalogue record yet — no barcode the system knows. What has to happen before they can circulate, even ephemerally?",
        "No record for this material. First?",
        "A brief record first — Add Brief Title gives the material an Item ID to scan. Ephemeral checkout still needs something to charge.",
        gPanel("Ephemeral", [["Material", itemType], ["Catalogue record", "<b>None found</b>"]]),
        uRotate([
          gOpt("Add a brief record first", "Add Brief Title, then come back", true, ""),
          gOpt("Scan the packet anyway", "The beep is what counts", false,
            "An unknown barcode charges nothing — the system has no record to attach it to. Brief record first, then ephemeral checkout."),
          gOpt("Hand them over unrecorded", "They're only " + material, false,
            "Unrecorded means uncounted — and these counts justify the programme. Brief record, then scan.")
        ], rep),
        "📝 Brief record created — the " + material + " have an Item ID now."));
    }
    steps.push({ kind:"entry", pane:"Ephemeral", activeWizard:"Ephemeral",
      instruction: trap === "count"
        ? "Count carefully — there are " + copies + " on the desk, and the number you type is the number charged and discharged. Type the number of copies, then Next."
        : "Type the number of copies — " + copies + " — then Next. The count is what gets charged and discharged.",
      short:"Number of copies: " + copies + ".",
      hint:"Exactly " + copies + " — count the " + material + " on the desk, not from memory.",
      panel:gPanel("Ephemeral", [["For", esc(patron)], ["Material", itemType], ["Copies", "—"]]),
      entry:{ label:"Number of copies", button:"Next", legend:"Ephemeral",
        placeholder:"How many?", accept:[String(copies)], exact:true,
        emptyHint:"The copy count can't be blank — it's the whole point of the window. There are " + copies + " on the desk.",
        genericHint:"That count doesn't match the desk. There are " + copies + " " + material + " — type " + copies + "." },
      tray:[{ icon:"🌱", what:copies + " × " + material, note:"count them on the desk" }] });
    steps.push(fScan("Ephemeral", "Ephemeral", "Item ID", itemCode, "Check Out Item To User",
      "Now scan the Item ID for the " + material + " and Check Out Item To User. One scan covers all " + copies + " copies — the count you typed does the multiplying.",
      "Item ID, then Check Out Item To User.",
      "Item barcodes start with 30. One scan, " + copies + " copies.",
      [gTrayBook(material, itemCode, itemType)], {},
      gPanel("Ephemeral", [["For", esc(patron)], ["Copies", String(copies)]])));
    steps.push(fChoice("Ephemeral", "Ephemeral",
      "Here's the ephemeral trick: each copy is charged to " + first + " and discharged again immediately — " + copies + " checkouts counted, nothing left on the record, no due date to chase. What do you check before closing?",
      "Charged and discharged. Check what?",
      "The count: " + copies + " charged, " + copies + " discharged, balance of loans unchanged. That's the whole ephemeral idea.",
      gPanel("Ephemeral", [["Charged", String(copies)], ["Discharged immediately", String(copies)], ["On " + first + "'s record", "0"]]),
      uRotate([
        gOpt(copies + " charged, " + copies + " discharged, nothing owing", "The ephemeral balance", true, ""),
        gOpt("Due date in three weeks", "Like a normal loan", false,
          "No due date — ephemeral copies are discharged the moment they're charged. They never come back and never go overdue."),
        gOpt("A hold for the next patron", "Queue them up", false,
          "Impermanent materials don't queue. Charged, discharged, counted, gone.")
      ], rep + 1)));
    steps.push(fSay("Ephemeral", "Ephemeral",
      "Finish the rep: tell " + first + " what just happened to their record — which is, happily, nothing.",
      copies + " " + material + ", no due date, nothing to return.",
      gPanel("Ephemeral", [["Copies", String(copies)], ["Due date", "None — ephemeral"]]),
      gSay(rep,
        "“Those " + copies + " " + material + " are yours to keep — no due date and nothing to bring back. Enjoy!”",
        [["📅", "“Due back in three weeks, please!”", "Standard loan line",
          "Ephemeral materials never come back. Promising a due date invents an overdue that will haunt the record."],
         ["🤫", "Say nothing", "Keeps it simple",
          "They'll wonder when to return them. Ten seconds: yours to keep, nothing owing."]])));
    steps.push(fConfirm("Ephemeral", "Ephemeral",
      "Counted and explained. Close the Ephemeral window to finish the rep.",
      "Close to finish.",
      "Close, bottom centre — the copies are already charged and discharged.",
      gPanel("Ephemeral", [["Session copies", String(copies)]]),
      "Close", "Leave Window Open",
      "An open Ephemeral window with the next patron's card scanned into it is how counts go wrong. Close it."));
    queue.push({ rep:rep, label:patron + " — " + copies + " × " + material,
      trap: trap ? { count:"copy count", brief:"brief record needed first",
        standard:"standard checkout temptation" }[trap] : null,
      steps:steps });
  }
  return queue;
}

/* ---------- 7c. In Transit (Fidget) ---------- */
function buildInTransitQueue(used){
  var pool = gPools(used), queue = [];
  /* [mode, trap] mode: pending | receive */
  var plan = [
    ["pending",null],["receive",null],["pending",null],["receive","hold-shelf"],
    ["pending","wrong-library"],["receive","not-transit"],["pending",null],
    ["receive","wrong-destination"],["pending",null],["receive","hold-shelf"]
  ];
  plan.forEach(function(cfg, idx){
    var rep = idx + 1, mode = cfg[0], trap = cfg[1];
    var title1 = pool.title(), title2 = pool.title(), patron = pool.patron();
    var code1 = pool.item(), code2 = pool.item();
    var dest = G_BRANCHES[1 + (idx % 2)]; /* Pinewood or Riverside */
    var other = dest === G_BRANCHES[1] ? G_BRANCHES[2] : G_BRANCHES[1];
    var steps = [];
    if (mode === "pending") {
      steps.push(fWizard("Pending Transits", "In-Transit",
        "The transit bin needs checking: what's still travelling to " + dest + ", and has anything been in transit too long? First move: Pending Transits, in the In-Transit group of the wizard list.",
        "Check the transit list. Wizard list, In-Transit group.",
        "Pending Transits, In-Transit group. Check In receives items — this rep is about seeing what's still on the road.",
        [{ icon:"🚚", what:"Transit bin for " + dest, note:"check what's still travelling" }]));
      steps.push(fChoice("Pending Transits", "Pending Transits",
        "Select Another Library dropdown: whose pending transits are you looking at? The bin on the desk is bound for " + dest + ".",
        "Select Another Library: " + dest + ".",
        dest + " — the bin's destination. The wrong library shows you somebody else's travelling books.",
        gPanel("Pending Transits", [["Select Another Library", "— select —"], ["This library", "Bluebell Library"]]),
        G_BRANCHES.map(function(b){
          return gOpt(b, b === "Bluebell Library" ? "this library" : "pending transits to there",
            b === dest, "That lists transits for " + b + ". The bin in front of you is bound for " + dest + " — pick " + dest + " in the dropdown.");
        })));
      steps.push(fConfirm("Pending Transits", "Pending Transits",
        "Library selected. OK loads the pending transit list for " + dest + ".",
        "OK to load the list.",
        "OK commits the dropdown choice. Cancel backs out with nothing shown.",
        gPanel("Pending Transits", [["Select Another Library", esc(dest)]]),
        "OK", "Cancel",
        "Cancel throws away the selection you just made. OK loads " + dest + "'s pending transits."));
      if (trap === "wrong-library") {
        steps.push(fChoice("Pending Transits", "Pending Transits",
          "The list loads — but read the header: pending transits to " + other + ", not " + dest + ". The dropdown was left on the wrong library. What do you do before touching this list?",
          "Wrong library's list. Fix it how?",
          "Re-select " + dest + " in Select Another Library and OK again. Confirming bin contents against " + other + "'s list marks the wrong items arrived.",
          gPanel("Pending Transits", [["List header", "<b>Pending transits to " + esc(other) + "</b>"], ["Bin on the desk", esc(dest)]]),
          uRotate([
            gOpt("Re-select " + dest + " and OK again", "Load the right list first", true, ""),
            gOpt("Confirm the bin against this list", "Titles are titles", false,
              "This is " + other + "'s list. Confirming against it marks their items arrived and leaves " + dest + "'s bin unchecked. Re-select " + dest + "."),
            gOpt("Close and skip the bin check", "Come back later", false,
              "The bin still needs checking. Re-selecting " + dest + " takes ten seconds — do that.")
          ], rep),
          "🚚 Right list loaded — pending transits to " + dest + "."));
      }
      steps.push({ kind:"multi", pane:"Pending Transits", activeWizard:"Pending Transits",
        instruction:"The pending list for " + dest + ". Select the items that are physically in the bin in front of you — “" + title1 + "” and “" + title2 + "” — then Confirm Bin Contents.",
        short:"Select what's in the bin.",
        hint:"The two titles in the bin: “" + title1 + "” and “" + title2 + "”. The third is still on the road.",
        panel:'<p class="wf-panel-note">Pending transits to <b>' + esc(dest) + '</b> — 3 items</p>',
        multi:{ rows:[
            { label:"“" + title1 + "”", sub:"in transit since yesterday · in the bin", correct:true },
            { label:"“" + title2 + "”", sub:"in transit since yesterday · in the bin", correct:true },
            { label:"“" + pool.title() + "”", sub:"in transit for 6 days · not in the bin", correct:false }
          ],
          button:"Confirm Bin Contents",
          emptyHint:"Nothing selected yet — tap the items that are in the bin, then Confirm Bin Contents.",
          wrongHint:"Only what's physically in the bin: “" + title1 + "” and “" + title2 + "”. The 6-day item is still travelling — that's the one to chase." } });
      steps.push(fChoice("Pending Transits", "Pending Transits",
        "One item has been in transit for 6 days and isn't in the bin. What's the finishing move for that one?",
        "Six days in transit. Chase it how?",
        "Note it and chase the sending branch — six days is long enough to ask. It stays on the pending list until it physically arrives.",
        gPanel("Pending Transits — " + dest, [["In the bin", "2 items"], ["Still travelling", "1 item · 6 days"]]),
        uRotate([
          gOpt("Note it and chase the sending branch", "Six days is worth a phone call", true, ""),
          gOpt("Mark it arrived anyway", "Tidy the list", false,
            "Marking it arrived when it isn't loses the book on paper. It stays pending until it's in someone's hands."),
          gOpt("Remove it from the list", "Probably lost", false,
            "Removing it erases the trail. Chase first — most six-day transits are sitting in the wrong bin somewhere.")
        ], rep)));
      steps.push(fConfirm("Pending Transits", "Pending Transits",
        "Bin checked, straggler noted. Close Pending Transits to finish the rep.",
        "Close to finish.",
        "Close, bottom centre.",
        gPanel("Pending Transits — " + dest, [["Checked", "2 in bin · 1 chased"]]),
        "Close", "Leave Window Open",
        "Leave it open and the next person's dropdown choice starts from your library. Close it."));
    } else {
      var holdShelf = trap === "hold-shelf";
      steps.push(fWizard("Check In", "Common Tasks",
        "A transit delivery just arrived from " + dest + ". Receiving in-transit items happens at check-in: discharge them and the system routes each one. First move: Check In, in the Common Tasks group.",
        "Receive the delivery. Wizard list, Common Tasks.",
        "Check In receives transits — Discharge Item is the receiving move. Pending Transits only lists what's travelling.",
        [gTrayBook(title1, code1, "just arrived from " + dest), gTrayBook(title2, code2, "also in the delivery")]));
      var wrongScan = {};
      steps.push(fScan("Check In", "Check In", "Item ID", code1, "Discharge Item",
        "Scan “" + title1 + "” into Item ID, then Discharge Item. The system knows it was in transit and will say where it goes next.",
        "Item ID, then Discharge Item.",
        "Item barcodes start with 30, then Discharge Item.",
        [gTrayBook(title1, code1, "arrived from " + dest)], wrongScan,
        gPanel("Check In", [["Delivery from", esc(dest)], ["Items", "2"]]))); 
      if (trap === "not-transit") {
        steps.push({ kind:"dialog", pane:"Check In", activeWizard:"Check In",
          dialogTitle:"Item Not In Transit",
          instruction:"An alert window. Read it before clicking — this item's story doesn't match the delivery.",
          hint:"The system has no transit record for it. Set it aside and check Display Item — forcing it through invents a journey it never took.",
          panel:gPanel("Check In", [["Item", "“" + esc(title1) + "”"], ["Status", "<b>Not in transit</b>"]]),
          dialogBody:"“<b>" + esc(title1) + "</b>” is not recorded as in transit. Its current location is <b>BLUEBELL shelves</b>. Discharge anyway?",
          options:[
            gOpt("Set Aside — Check Display Item", "", true, ""),
            gOpt("Discharge Anyway", "", false,
              "Discharging anyway writes over a location that says it never left. Set it aside and check Display Item — it may be a shelf item that wandered into the bin."),
            gOpt("Send It Back to " + dest, "", false,
              "It may never have come from " + dest + " at all. Check Display Item first — facts before journeys.")
          ],
          feedbackAfter:"🔎 Set aside for a Display Item check. Continue with the rest of the delivery." });
      } else if (holdShelf) {
        steps.push({ kind:"dialog", pane:"Check In", activeWizard:"Check In",
          dialogTitle:"Item on Hold",
          instruction:"The discharge traps a hold: this copy is wanted here. Read the dialog and answer it.",
          hint:"OK traps it for the hold shelf — " + patron + " is waiting. Reshelving it sends a wanted book back to the stacks.",
          panel:gPanel("Check In", [["Item", "“" + esc(title1) + "”"], ["Hold for", esc(patron)]]),
          dialogBody:"“<b>" + esc(title1) + "</b>” is on hold for <b>" + esc(patron) + "</b> for pickup at <b>Bluebell Library</b>. Route to the hold shelf?",
          options:[
            gOpt("OK — Hold Shelf", "", true, ""),
            gOpt("Reshelve Instead", "", false,
              patron + " has been waiting for this copy. Reshelving it buries a trapped hold back in the stacks — OK sends it to the hold shelf."),
            gOpt("Send On to " + other, "", false,
              "The hold pickup is here at Bluebell. Sending it to " + other + " starts the journey all over again.")
          ],
          feedbackAfter:"📌 Trapped for " + patron + " — hold shelf, with a slip." });
      } else if (trap === "wrong-destination") {
        steps.push({ kind:"dialog", pane:"Check In", activeWizard:"Check In",
          dialogTitle:"In Transit",
          instruction:"The dialog disagrees with the bin label. Read which destination the system believes in.",
          hint:"The system says " + other + " — that's where the hold pickup is. The bin label is wrong; the record routes the book.",
          panel:gPanel("Check In", [["Item", "“" + esc(title1) + "”"], ["Bin label", esc(dest)], ["System destination", "<b>" + esc(other) + "</b>"]]),
          dialogBody:"“<b>" + esc(title1) + "</b>” is in transit to <b>" + esc(other) + "</b> for a hold pickup there. Print transit slip for " + esc(other) + "?",
          options:[
            gOpt("OK — Transit Slip for " + other, "", true, ""),
            gOpt("Hold Shelf Here", "", false,
              "Nobody here is waiting for it — the pickup is at " + other + ". Hold-shelving it here strands it. OK prints the transit slip."),
            gOpt("Trust the Bin Label — " + dest, "", false,
              "Labels get stuck on wrong bins; the record knows the pickup branch. Follow the system destination: " + other + ".")
          ],
          feedbackAfter:"🚚 Slip printed for " + other + " — label corrected." });
      } else {
        steps.push({ kind:"dialog", pane:"Check In", activeWizard:"Check In",
          dialogTitle:"In Transit",
          instruction:"The system confirms the journey's end. Read the dialog and answer it.",
          hint:"OK completes the transit — the item's location becomes Bluebell shelves, ready to reshelve.",
          panel:gPanel("Check In", [["Item", "“" + esc(title1) + "”"], ["From", esc(dest)]]),
          dialogBody:"“<b>" + esc(title1) + "</b>” has arrived from <b>" + esc(dest) + "</b>. Current location will become <b>BLUEBELL</b>. Continue?",
          options:[
            gOpt("OK", "", true, ""),
            gOpt("Cancel", "", false,
              "Cancel leaves it in transit on paper while it sits in your hand. OK completes the journey."),
            gOpt("Send It Back", "", false,
              "It just travelled here on purpose. OK, then reshelve.")
          ],
          feedbackAfter:"✅ Transit complete — location BLUEBELL." });
      }
      steps.push(fScan("Check In", "Check In", "Item ID", code2, "Discharge Item",
        "Continue scanning the delivery: “" + title2 + "” into Item ID, then Discharge Item. Same rhythm until the bin is empty.",
        "Next Item ID, then Discharge Item.",
        "Item barcodes start with 30 — keep the rhythm going.",
        [gTrayBook(title2, code2, "arrived from " + dest)], {},
        gPanel("Check In", [["Received so far", "1"], ["Remaining in bin", "1"]])));
      steps.push(fChoice("Check In", "Check In",
        "Bin empty, both items received" + (holdShelf ? " — one trapped for " + patron + " on the hold shelf" : "") + ". What's the finishing move?",
        "Delivery received. Finish how?",
        holdShelf
          ? "Hold-shelf item with its slip, the rest to reshelving. Routing is the second half of receiving."
          : "Route what arrived: reshelving trolley for shelf items, transit bin for anything travelling on.",
        gPanel("Check In", [["Received", "2 items"], ["From", esc(dest)]]),
        uRotate([
          gOpt(holdShelf ? "Hold shelf with slip; rest to reshelving" : "Route to reshelving trolley", "Second half of receiving", true, ""),
          gOpt("Leave everything in the bin", "Someone else will sort it", false,
            "Received on screen but stranded in the bin is how holds go stale. Route them now."),
          gOpt("Discharge them again", "Twice is safer", false,
            "They're already received — a second discharge only muddles the record. Route and close.")
        ], rep + 1)));
      steps.push(fConfirm("Check In", "Check In",
        "Delivery received and routed. Close Check In to finish the rep.",
        "Close to finish.",
        "Close, bottom centre.",
        gPanel("Check In", [["Session", "2 received"]]),
        "Close", "Leave Window Open",
        "An open Check In window swallows the next scan meant for somewhere else. Close it."));
    }
    queue.push({ rep:rep, label:(mode === "pending" ? "Pending transits — " + dest : "Receive delivery from " + dest),
      trap: trap ? { "hold-shelf":"hold-shelf trap", "wrong-library":"wrong library list",
        "not-transit":"not in transit alert", "wrong-destination":"wrong destination" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 7d. Cash Management sale (Fern) ---------- */
function buildCashSaleQueue(used){
  var pool = gPools(used), queue = [];
  var saleItems = [
    ["Bluebell Library tote bag", 8.00], ["Friends of the Library book-sale book", 3.00],
    ["Replacement library card", 3.00], ["Bluebell Library tote bag", 8.00],
    ["Local-history print", 12.50], ["Friends book-sale bundle", 5.00],
    ["Bluebell Library tote bag", 8.00], ["Replacement library card", 3.00],
    ["Local-history print", 12.50], ["Friends of the Library book-sale book", 3.00]
  ];
  var payTypes = ["Cash","Card","Cash","Card","Cash","Check","Card","Cash","Card","Cash"];
  var traps = [null,null,"submit-early","add-bills","change",null,"add-bills","wrong-amount",null,"add-bills"];
  for (var idx = 0; idx < 10; idx++) {
    var rep = idx + 1, trap = traps[idx], addBills = trap === "add-bills";
    var patron = pool.patron(), first = patron.split(" ")[0];
    var itemName = saleItems[idx][0], price = saleItems[idx][1];
    var card = pool.card(), itemCode = pool.item();
    var billAmt = 2.50, total = price + (addBills ? billAmt : 0);
    var payType = payTypes[idx];
    var tendered = trap === "change" ? 20.00 : total;
    var steps = [];
    steps.push(fWizard("Cash Management", "Cash Management",
      patron + " is buying a " + itemName.toLowerCase() + " for " + gMoney(price) +
        (addBills ? " — and wants to settle an overdue fine in the same transaction." : ".") +
        " Sales live in Cash Management. First move: Cash Management wizard, in the Cash Management group of the wizard list.",
      "A sale at the desk. Wizard list, Cash Management group.",
      "Cash Management handles sales. Pay Bills alone can't sell the " + itemName.toLowerCase() + ".",
      [gTrayCard(patron, card), { icon:"🛍️", what:itemName, note:gMoney(price) }]));
    steps.push(fScan("Cash Management", "Cash Management", "User ID", card, "Get User Information",
      "Whose sale is it? " + first + "'s card into User ID, then Get User Information. A sale attached to the right patron is a sale that can be refunded later.",
      "User ID, then Get User Information.",
      "Card barcodes start with 10, then Get User Information.",
      [gTrayCard(patron, card)], {},
      gPanel("Cash Management", [["Transaction", "New sale"], ["Total", "$0.00"]])));
    steps.push(fScan("Cash Management", "Cash Management", "Item ID", itemCode, "Add Item",
      "Now the catalogued sale item: scan the " + itemName.toLowerCase() + "'s barcode into Item ID, then Add Item. Catalogued sale items carry their price with them — " + gMoney(price) + ".",
      "Item ID, then Add Item.",
      "Sale-item barcodes start with 30. The price comes from the record: " + gMoney(price) + ".",
      [{ icon:"🛍️", what:itemName, note:gMoney(price), code:itemCode, chipLabel:itemName }], {},
      gPanel("Cash Management", [["For", esc(patron)], ["Total", "$0.00"]])));
    if (addBills) {
      var nearName = patron + " Jr.";
      steps.push({ kind:"helper", pane:"Cash Management", activeWizard:"Cash Management",
        instruction:first + " also owes a " + gMoney(billAmt) + " overdue fine and wants it in the same transaction. The helper for that is in the toolbar across the top.",
        short:"Add their bills to the sale — helper row.",
        hint:"Add a user's bills — the helper that pulls existing bills into this sale. Ad hoc is for uncatalogued items; this fine already exists.",
        panel:gPanel("Cash Management", [["Sale item", esc(itemName) + " · " + gMoney(price)], ["Bills owing", gMoney(billAmt)]]),
        helpers:[
          { id:"addadhoc", icon:"adhoc", label:"Add an ad hoc<br>sale item", hint:"Ad hoc creates a sale item from scratch. This fine already exists on " + first + "'s record — Add a user's bills pulls it in." },
          { id:"addbills", icon:"bills", label:"Add a user's<br>bills", correct:true },
          { id:"display", icon:"user", label:"Display<br>User", hint:"Display User just looks at the record. Add a user's bills is the helper that moves the fine into this sale." },
          { id:"nosale", icon:"cash", label:"New<br>no sale", hint:"No sale opens the drawer without a transaction. We're mid-sale — Add a user's bills." }
        ] });
      steps.push({ kind:"multi", pane:"Cash Management", activeWizard:"Cash Management",
        instruction:"The bills list. Select " + first + "'s overdue fine to add it to the sale — and only theirs. Then Add Bills.",
        short:"Select their fine, then Add Bills.",
        hint:first + "'s " + gMoney(billAmt) + " overdue fine only. The other rows belong to " + nearName + " — a different patron.",
        panel:'<p class="wf-panel-note">Bills for <b>' + esc(patron) + '</b> — check the name on every row</p>',
        multi:{ rows:[
            { label:"Overdue fine — " + patron, sub:"owing since last week", amt:gMoney(billAmt), correct:true },
            { label:"Overdue fine — " + nearName, sub:"a different patron — similar name", amt:"$4.00", correct:false },
            { label:"Replacement card fee — " + nearName, sub:"not " + first + "'s bill", amt:"$3.00", correct:false }
          ],
          button:"Add Bills",
          emptyHint:"Nothing selected — tap " + first + "'s overdue fine, then Add Bills.",
          wrongHint:"Only " + first + "'s " + gMoney(billAmt) + " fine. Adding " + nearName + "'s bills charges " + first + " for someone else's fines." } });
    }
    steps.push(fChoice("Cash Management", "Cash Management",
      "Transaction built: " + itemName + (addBills ? " plus the fine" : "") + ", total " + gMoney(total) + ". No money has moved yet. What's the next button in the rhythm?",
      "Total " + gMoney(total) + ". Next button?",
      "Complete Transaction takes you to payment. Submit Payments before a payment exists submits nothing — or worse, half a sale.",
      gPanel("Cash Management", [["Total due", gMoney(total)], ["Payments added", "None yet"]]),
      uRotate([
        gOpt("Complete Transaction", "Move to payment", true, ""),
        gOpt("Submit Payments", "Finish it now", false,
          "Submit Payments is the last step, after Add Payment. Submitting now closes a sale with no payment recorded — the till will be short " + gMoney(total) + " tonight."),
        gOpt("Start New Transaction", "Begin again", false,
          "That abandons a built transaction. Complete Transaction carries it into payment.")
      ], rep)));
    steps.push({ kind:"amount", pane:"Cash Management", activeWizard:"Cash Management",
      instruction: trap === "change"
        ? first + " hands over a $20.00 bill for a " + gMoney(total) + " sale. Payment Amount is the amount being paid toward the sale — not the bill they handed you. Enter it, then Add Payment."
        : "Payment Amount: " + gMoney(total) + " by " + payType.toLowerCase() + ". Enter the amount, then Add Payment.",
      short:"Payment Amount, then Add Payment.",
      hint: trap === "change"
        ? "Payment Amount is " + gMoney(total) + " — the sale total. The $20.00 is what's tendered; change is " + gMoney(tendered - total) + "."
        : "Exactly " + gMoney(total) + " — the transaction total.",
      panel:gPanel("Payment", [["Total due", gMoney(total)],
        ["Tendered", trap === "change" ? "$20.00" : gMoney(total)],
        ["Change", trap === "change" ? gMoney(tendered - total) : "$0.00"]]),
      amount:{ expected:total, button:"Add Payment", label:"Payment Amount" },
      tray:[{ icon: payType === "Cash" ? "💵" : payType === "Check" ? "🏦" : "💳",
        what: trap === "change" ? "A $20.00 bill" : payType === "Cash" ? "Cash on the desk" : payType === "Check" ? "A signed check" : "Card ready",
        note: trap === "change" ? "change due " + gMoney(tendered - total) : gMoney(total) }] });
    steps.push(fPayType("Cash Management", "Cash Management", payType, total));
    steps.push(fConfirm("Cash Management", "Cash Management",
      "Payment added: " + gMoney(total) + " by " + payType + (trap === "change" ? ", change " + gMoney(tendered - total) + " counted back" : "") + ". Submit Payments commits the sale.",
      "Submit Payments to commit.",
      "Submit Payments is the committing button — now that a payment exists to submit.",
      gPanel("Cash Management", [["Total", gMoney(total)], ["Paid", gMoney(total) + " by " + payType], ["Balance", "$0.00"]]),
      "Submit Payments", "Cancel Transaction",
      "Cancelling now voids a sale after taking the money. Submit Payments records it."));
    steps.push(fSay("Cash Management", "Cash Management",
      "Sale complete. Finish the rep with the receipt line" + (trap === "change" ? " — including the change." : "."),
      gMoney(total) + " by " + payType + (trap === "change" ? ", " + gMoney(tendered - total) + " change." : "."),
      gPanel("Transaction Complete", [["Total", gMoney(total)], ["Paid by", payType]]),
      gSay(rep,
        trap === "change"
          ? "“That's " + gMoney(total) + ", and " + gMoney(tendered - total) + " change. Here's your receipt — enjoy the " + itemName.toLowerCase() + "!”"
          : "“That's " + gMoney(total) + " by " + payType.toLowerCase() + " — here's your receipt. Thank you!”",
        [["🧾", "“Done!”", "Brief", "Give the total" + (trap === "change" ? ", the change," : "") + " and the receipt — that's the desk habit that prevents disputes."],
         ["💸", "“You still owe " + gMoney(total) + ".”", "Out of date", "They just paid it. The balance is $0.00."]])));
    queue.push({ rep:rep, label:patron + " — " + itemName,
      trap: trap ? { "submit-early":"submit before payment", "add-bills":"add user's bills",
        change:"change from $20", "wrong-amount":"payment amount" }[trap] : null,
      steps:steps });
  }
  return queue;
}

/* ---------- 7e. Ad Hoc Sale (Dewey) ---------- */
function buildAdHocQueue(used){
  var pool = gPools(used), queue = [];
  var items = [
    ["Book sale paperback", 2.00, 3, "BOOK SALE", "book sale"],
    ["Printing — 10 pages", 1.00, 1, "PRINTING", "printing"],
    ["Bluebell Library mug", 6.00, 1, "MERCHANDISE", "mug"],
    ["Book sale hardback", 4.00, 2, "BOOK SALE", "book sale"],
    ["Storytime craft pack", 3.50, 2, "PROGRAM FEE", "craft"],
    ["Photocopying — 20 pages", 2.00, 1, "PRINTING", "photocopy"],
    ["Book sale paperback", 2.00, 3, "BOOK SALE", "book sale"],
    ["Bluebell Library tote", 8.00, 1, "MERCHANDISE", "tote"],
    ["Book sale bundle", 5.00, 1, "BOOK SALE", "book sale"],
    ["Printing — 25 pages", 2.50, 2, "PRINTING", "printing"]
  ];
  var payTypes = ["Cash","Cash","Card","Cash","Card","Cash","Cash","Card","Cash","Card"];
  var traps = [null,null,"type",null,"quantity",null,"quantity","description",null,"price"];
  for (var idx = 0; idx < 10; idx++) {
    var rep = idx + 1, trap = traps[idx];
    var desc = items[idx][0], unit = items[idx][1], qty = items[idx][2],
        itemType = items[idx][3], key = items[idx][4];
    var patron = pool.patron(), first = patron.split(" ")[0];
    var total = Math.round(unit * qty * 100) / 100;
    var payType = payTypes[idx];
    var steps = [];
    steps.push(fWizard("Cash Management", "Cash Management",
      patron + " is buying " + (qty > 1 ? qty + " × " : "") + desc.toLowerCase() + " — no catalogue record, no barcode, just a price on a sign. That's an ad hoc sale. First move: Cash Management, in the Cash Management group.",
      "Uncatalogued sale. Wizard list, Cash Management group.",
      "Cash Management, then the ad hoc helper. There's no Item ID to scan — the description and price are typed by hand.",
      [{ icon:"🏷️", what:desc, note:gMoney(unit) + (qty > 1 ? " each × " + qty : "") }]));
    steps.push({ kind:"helper", pane:"Cash Management", activeWizard:"Cash Management",
      instruction:"No barcode to scan, so the sale item is created by hand. Find the helper in the toolbar across the top.",
      short:"Ad hoc helper — toolbar row.",
      hint:"Add an ad hoc sale item — the helper for uncatalogued sales. Add a user's bills is for existing fines.",
      panel:gPanel("Cash Management", [["Transaction", "New sale"], ["Total", "$0.00"]]),
      helpers:[
        { id:"addbills", icon:"bills", label:"Add a user's<br>bills", hint:"That pulls existing fines into a sale. This item doesn't exist in the system yet — Add an ad hoc sale item creates it." },
        { id:"addadhoc", icon:"adhoc", label:"Add an ad hoc<br>sale item", correct:true },
        { id:"displayitem", icon:"display", label:"Display<br>Item", hint:"Display Item looks up a record. There is no record — that's what ad hoc means. Add an ad hoc sale item." },
        { id:"nosale", icon:"cash", label:"New<br>no sale", hint:"No sale just opens the drawer. We're selling something — Add an ad hoc sale item." }
      ] });
    steps.push({ kind:"entry", pane:"Cash Management", activeWizard:"Cash Management",
      instruction: trap === "description"
        ? "Description first — and it matters: tonight's till summary will show exactly what you type. The sign says “" + desc + "”. Type it, then Next."
        : "Type the description exactly as the sign has it — “" + desc + "” — then Next. This text is what the till summary will show tonight.",
      short:"Description: " + desc + ".",
      hint:"“" + desc + "” — a blank or vague description makes the till summary meaningless.",
      panel:gPanel("Add Ad Hoc Sale Item", [["Description", "—"], ["Unit price", "—"], ["Quantity", "—"], ["Item Type", "—"]]),
      entry:{ label:"Description", button:"Next", legend:"Ad Hoc Sale Item",
        placeholder:"What is being sold?", accept:[key],
        emptyHint:"Description can't be blank — an ad hoc item with no description is a mystery line in tonight's summary. Type “" + desc + "”.",
        genericHint:"Match the sign: “" + desc + "”. The description is the audit trail for an uncatalogued sale." },
      tray:[{ icon:"🏷️", what:"Price sign", note:desc + " · " + gMoney(unit) }] });
    steps.push({ kind:"amount", pane:"Cash Management", activeWizard:"Cash Management",
      instruction: trap === "price"
        ? "Unit price — per item, not the total. The sign says " + gMoney(unit) + " each. Enter it, then Next."
        : "Unit price: " + gMoney(unit) + (qty > 1 ? " each — quantity comes next, so don't multiply yet." : ".") + " Enter it, then Next.",
      short:"Unit price: " + gMoney(unit) + ".",
      hint:"Unit price is " + gMoney(unit) + (qty > 1 ? " — one item's price. Quantity multiplies it." : "."),
      panel:gPanel("Add Ad Hoc Sale Item", [["Description", esc(desc)], ["Unit price", "—"]]),
      amount:{ expected:unit, button:"Next", label:"Unit price" },
      tray:[{ icon:"🏷️", what:"Price sign", note:gMoney(unit) + " each" }] });
    steps.push({ kind:"entry", pane:"Cash Management", activeWizard:"Cash Management",
      instruction: trap === "quantity"
        ? "Quantity — count what's actually on the desk: " + qty + ". Typing 1 for " + qty + " items undercharges by " + gMoney(total - unit) + ". Type the quantity, then Next."
        : "Quantity: " + qty + ". Type it, then Next.",
      short:"Quantity: " + qty + ".",
      hint:"Exactly " + qty + " — count the desk, not the sign.",
      panel:gPanel("Add Ad Hoc Sale Item", [["Description", esc(desc)], ["Unit price", gMoney(unit)], ["Quantity", "—"]]),
      entry:{ label:"Quantity", button:"Next", legend:"Ad Hoc Sale Item",
        placeholder:"How many?", accept:[String(qty)], exact:true,
        emptyHint:"Quantity can't be blank. There are " + qty + " on the desk.",
        genericHint:"Count again — " + qty + " on the desk. Quantity " + qty + " × " + gMoney(unit) + " = " + gMoney(total) + "." },
      tray:[{ icon:"🧺", what:qty + " × " + desc, note:"on the desk" }] });
    steps.push(fChoice("Cash Management", "Cash Management",
      "Item Type dropdown: how does this sale get categorised in the reports? “" + desc + "” is…",
      "Item Type for " + desc + "?",
      itemType + " — the category decides which report line the money lands on tonight.",
      gPanel("Add Ad Hoc Sale Item", [["Description", esc(desc)], ["Unit price", gMoney(unit)], ["Quantity", String(qty)], ["Item Type", "— select —"]]),
      ["BOOK SALE","PRINTING","MERCHANDISE","PROGRAM FEE"].map(function(t){
        return gOpt(t, t === "BOOK SALE" ? "Friends book-sale stock" : t === "PRINTING" ? "Printing and copying" : t === "MERCHANDISE" ? "Branded goods" : "Programme and event fees",
          t === itemType, "That files “" + desc + "” under " + t + " in tonight's reports. It's " + itemType + ".");
      })));
    steps.push(fChoice("Cash Management", "Cash Management",
      "Ad hoc item built: " + qty + " × " + desc + " at " + gMoney(unit) + " = " + gMoney(total) + ". No money yet. Next button in the rhythm?",
      "Total " + gMoney(total) + ". Next button?",
      "Complete Transaction moves to payment. Submit Payments comes after Add Payment, never before.",
      gPanel("Cash Management", [["Total due", gMoney(total)], ["Payments added", "None yet"]]),
      uRotate([
        gOpt("Complete Transaction", "Move to payment", true, ""),
        gOpt("Submit Payments", "Finish it now", false,
          "No payment exists yet. Submitting now closes a " + gMoney(total) + " sale with nothing recorded — Complete Transaction first."),
        gOpt("Add another ad hoc item", "Keep building", false,
          first + " is buying what's on the desk, no more. Complete Transaction and take the money.")
      ], rep)));
    steps.push({ kind:"amount", pane:"Cash Management", activeWizard:"Cash Management",
      instruction:"Payment Amount: " + gMoney(total) + " by " + payType.toLowerCase() + ". Enter it, then Add Payment.",
      short:"Payment Amount, then Add Payment.",
      hint:"Exactly " + gMoney(total) + " — " + qty + " × " + gMoney(unit) + ".",
      panel:gPanel("Payment", [["Total due", gMoney(total)]]),
      amount:{ expected:total, button:"Add Payment", label:"Payment Amount" },
      tray:[{ icon: payType === "Cash" ? "💵" : "💳", what: payType === "Cash" ? "Cash on the desk" : "Card ready", note:gMoney(total) }] });
    steps.push(fPayType("Cash Management", "Cash Management", payType, total));
    steps.push(fConfirm("Cash Management", "Cash Management",
      "Payment added. Submit Payments commits the ad hoc sale — description, price, quantity and type all land in tonight's summary.",
      "Submit Payments to commit.",
      "Submit Payments — now that a payment exists.",
      gPanel("Cash Management", [["Item", esc(desc)], ["Total", gMoney(total)], ["Paid", gMoney(total) + " by " + payType]]),
      "Submit Payments", "Cancel Transaction",
      "Cancelling voids the sale after taking the money. Submit Payments records it."));
    steps.push(fSay("Cash Management", "Cash Management",
      "Ad hoc sale complete. Finish with the receipt line.",
      gMoney(total) + " by " + payType + ".",
      gPanel("Transaction Complete", [["Item", esc(desc)], ["Total", gMoney(total)]]),
      gSay(rep,
        "“That's " + gMoney(total) + " by " + payType.toLowerCase() + " — here's your receipt. Thank you!”",
        [["🧾", "“Done!”", "Brief", "Total and receipt — the habit that prevents disputes."],
         ["💸", "“You still owe " + gMoney(total) + ".”", "Out of date", "They just paid it. Balance $0.00."]])));
    queue.push({ rep:rep, label:patron + " — " + desc,
      trap: trap ? { type:"wrong item type", quantity:"quantity count",
        description:"missing description", price:"unit price vs total" }[trap] : null,
      steps:steps });
  }
  return queue;
}

/* ---------- 7f. Refunds / Voids + No Sale (Miso) ---------- */
function buildVoidRefundQueue(used){
  var pool = gPools(used), queue = [];
  /* [mode, trap] mode: void | refund | nosale */
  var plan = [
    ["void",null],["refund",null],["nosale",null],["void","scan-first"],
    ["refund","confusion"],["nosale","reason"],["void","confusion"],
    ["refund",null],["nosale",null],["void","scan-first"]
  ];
  var reasons = [
    ["make change for the desk", "change"], ["check the drawer float", "float"],
    ["supervisor drawer count", "count"]
  ];
  plan.forEach(function(cfg, idx){
    var rep = idx + 1, mode = cfg[0], trap = cfg[1];
    var patron = pool.patron(), first = patron.split(" ")[0];
    var card = pool.card(), itemCode = pool.item();
    var amount = [8.00, 3.00, 0, 12.50, 5.00, 0, 3.00, 8.00, 0, 5.00][idx];
    var reason = reasons[idx % 3];
    var situation = mode === "void"
      ? "You just rang up " + gMoney(amount) + " for " + patron + " — and charged the wrong amount, seconds ago, in this same transaction. The money hasn't settled; the mistake needs unwinding."
      : mode === "refund"
        ? patron + " bought an item for " + gMoney(amount) + " yesterday and is returning it today, receipt in hand. The sale completed; money needs to go back."
        : "You need the cash drawer open — " + reason[0] + " — with no sale happening at all.";
    var steps = [];
    steps.push(fWizard("Cash Management", "Cash Management",
      situation + " First move: Cash Management, in the Cash Management group — and then, crucially, before scanning anything…",
      "Cash drawer job. Wizard list, Cash Management group.",
      "Cash Management. And remember the golden rule of this window: void, refund and no-sale all start before any ID is scanned.",
      [{ icon:"🧾", what: mode === "nosale" ? "Drawer needs opening" : "Receipt", note: mode === "nosale" ? reason[0] : gMoney(amount) }]));
    steps.push(fChoice("Cash Management", "Cash Management",
      trap === "scan-first"
        ? "Your hand hovers over the scanner — " + first + "'s card is right there. Stop. What does this window demand before any User ID or Item ID is scanned?"
        : "Before anything else in this window: what's the first move for a void, refund or no-sale?",
      "Before scanning anything — first move?",
      "Start New Transaction, before scanning any ID. Scanning a user or item first starts a sale and locks out the void/refund/no-sale path.",
      gPanel("Cash Management", [["Transaction", "None started"], ["User ID", "—"], ["Item ID", "—"]]),
      uRotate([
        gOpt("Start New Transaction", "Before scanning any ID", true, ""),
        gOpt("Scan " + first + "'s card first", "Identify the patron", false,
          "Scanning a User ID first starts a sale transaction — and locks out the void/refund path entirely. Start New Transaction comes before any scan."),
        gOpt("Scan the item first", "Identify the goods", false,
          "Same trap: an Item ID scan starts a sale. Void, refund and no-sale all begin with Start New Transaction, before any ID.")
      ], rep)));
    var correctChoice = mode === "void" ? "New void" : mode === "refund" ? "New refund" : "New no sale";
    steps.push(fChoice("Cash Management", "Cash Management",
      mode === "void"
        ? "New transaction started. Same-transaction mistake, seconds old, not settled. Which flavour?"
        : mode === "refund"
          ? "New transaction started. Yesterday's completed sale, money going back today. Which flavour?"
          : "New transaction started. Drawer open, no sale at all. Which flavour?",
      "Void, refund, or no sale?",
      mode === "void"
        ? "New void — a void cancels a mistake in the current transaction before it settles."
        : mode === "refund"
          ? "New refund — a refund returns money after a completed sale."
          : "New no sale — opens the drawer with no transaction, and the reason gets recorded.",
      gPanel("Start New Transaction", [["Situation", mode === "void" ? "Mistake in this transaction" : mode === "refund" ? "Completed sale, money back" : "Drawer only, no sale"]]),
      ["New void","New refund","New no sale"].map(function(c){
        var sub = c === "New void" ? "Cancel a same-transaction mistake" : c === "New refund" ? "Money back after a completed sale" : "Open the drawer, no sale";
        var hint = c === "New void"
          ? "A void only unwinds the current, unsettled transaction. " + (mode === "refund" ? "Yesterday's sale already settled — that's a refund." : "There's no mistake to void — the drawer just needs opening.")
          : c === "New refund"
            ? "A refund returns money from a completed sale. " + (mode === "void" ? "This mistake is seconds old and unsettled — that's a void." : "No money is going back to anyone — this is a no sale.")
            : "No sale just opens the drawer. " + (mode === "void" ? "It doesn't unwind the mistaken charge — that's a void." : "It doesn't return " + first + "'s money — that's a refund.");
        return gOpt(c, sub, c === correctChoice, hint);
      })));
    if (mode === "void") {
      steps.push({ kind:"multi", pane:"Cash Management", activeWizard:"Cash Management",
        instruction:"The current transaction's lines. Select the mistaken " + gMoney(amount) + " line to void — only that line — then Void Selected.",
        short:"Select the mistaken line, then Void Selected.",
        hint:"Only the mistaken " + gMoney(amount) + " line. Voiding the whole transaction throws away the correct lines too.",
        panel:'<p class="wf-panel-note">Current transaction — <b>not yet settled</b></p>',
        multi:{ rows:[
            { label:"Sale line — wrong amount charged", sub:"the mistake, seconds ago", amt:gMoney(amount), correct:true },
            { label:"Sale line — correct item", sub:"this one was right", amt:"$3.00", correct:false },
            { label:"Yesterday's completed sale", sub:"already settled — not voidable", amt:"$8.00", correct:false }
          ],
          button:"Void Selected",
          emptyHint:"Nothing selected — tap the mistaken line, then Void Selected.",
          wrongHint:"Only the mistaken line from this transaction. Yesterday's settled sale can't be voided at all — that would be a refund." } });
      steps.push(fConfirm("Cash Management", "Cash Management",
        "Mistaken line selected. Confirm the void — the " + gMoney(amount) + " charge unwinds as if it never happened, and the correct lines stay.",
        "Confirm the void.",
        "Confirm Void unwinds the mistake. Cancel leaves the wrong charge standing.",
        gPanel("New Void", [["Voiding", gMoney(amount)], ["Transaction", "Current — unsettled"]]),
        "Confirm Void", "Cancel",
        "Cancel leaves " + first + " charged the wrong amount. Confirm Void unwinds it."));
      steps.push(fSay("Cash Management", "Cash Management",
        "Void complete. Finish the rep: explain it to " + first + " plainly.",
        "Mistake voided, correct charge only.",
        gPanel("Void Complete", [["Voided", gMoney(amount)]]),
        gSay(rep,
          "“Sorry about that — I've voided the mistaken " + gMoney(amount) + " charge completely. You're only paying for the correct items.”",
          [["🧾", "“I'll refund you in a few days.”", "Sounds official",
            "No refund needed — a void means the charge never settled. Tell them it's already unwound."],
           ["🤫", "Say nothing and re-ring it", "Efficient",
            "They saw the wrong amount. A plain explanation now prevents a dispute later."]])));
    } else if (mode === "refund") {
      steps.push(fScan("Cash Management", "Cash Management", "User ID", card, "Get User Information",
        "Now scanning is allowed — the refund path is open. Load " + first + "'s record: card into User ID, then Get User Information, so the refund attaches to the right patron.",
        "User ID, then Get User Information.",
        "Card barcodes start with 10. The refund must land on " + patron + "'s record.",
        [gTrayCard(patron, card)], {},
        gPanel("New Refund", [["Receipt", gMoney(amount) + " · yesterday"]])));
      steps.push({ kind:"amount", pane:"Cash Management", activeWizard:"Cash Management",
        instruction:"Refund amount: the receipt says " + gMoney(amount) + ". Enter exactly that, then Add Refund.",
        short:"Refund amount, then Add Refund.",
        hint:"Exactly " + gMoney(amount) + " — the receipt amount, no more, no less.",
        panel:gPanel("New Refund", [["Original sale", gMoney(amount)], ["For", esc(patron)]]),
        amount:{ expected:amount, button:"Add Refund", label:"Refund amount" },
        tray:[{ icon:"🧾", what:"Yesterday's receipt", note:gMoney(amount) }] });
      steps.push(fConfirm("Cash Management", "Cash Management",
        "Refund built: " + gMoney(amount) + " back to " + patron + ". Submit Payments commits the refund — money out of the till, recorded.",
        "Submit Payments to commit the refund.",
        "Submit Payments records money leaving the till. Cancel keeps " + first + "'s money.",
        gPanel("New Refund", [["Refunding", gMoney(amount)], ["To", esc(patron)]]),
        "Submit Payments", "Cancel Refund",
        "Cancelling keeps money that should go back. Submit Payments completes the refund."));
      steps.push(fSay("Cash Management", "Cash Management",
        "Refund complete. Finish with the receipt line.",
        gMoney(amount) + " refunded.",
        gPanel("Refund Complete", [["Refunded", gMoney(amount)]]),
        gSay(rep,
          "“That's " + gMoney(amount) + " refunded — here's your receipt. Sorry it didn't work out!”",
          [["🧾", "“Voided!”", "Wrong word, wrong thing",
            "Yesterday's sale settled, so this was a refund, not a void. The words matter in the till summary."],
           ["🤫", "Hand over cash silently", "Efficient",
            "Amount and receipt, out loud — that's what prevents 'I never got my refund' disputes."]])));
    } else {
      steps.push({ kind:"entry", pane:"Cash Management", activeWizard:"Cash Management",
        instruction: trap === "reason"
          ? "The drawer is about to open with no sale — every no-sale needs its reason on record. The reason: " + reason[0] + ". Type it, then Next."
          : "Record the reason for opening the drawer: " + reason[0] + ". Type it, then Next.",
        short:"Reason: " + reason[0] + ".",
        hint:"“" + reason[0] + "” — an unexplained no-sale looks exactly like money going missing.",
        panel:gPanel("New No Sale", [["Reason", "— required —"]]),
        entry:{ label:"Reason", button:"Next", legend:"New No Sale",
          placeholder:"Why is the drawer opening?", accept:[reason[1]],
          emptyHint:"No reason, no drawer. An unexplained no-sale is an audit red flag — type “" + reason[0] + "”.",
          genericHint:"Record the actual reason: " + reason[0] + "." },
        tray:[{ icon:"🗄️", what:"Cash drawer", note:reason[0] }] });
      steps.push(fConfirm("Cash Management", "Cash Management",
        "Reason recorded. Open Drawer — the no-sale is logged with your reason attached.",
        "Open Drawer.",
        "Open Drawer commits the logged no-sale. Cancel leaves the drawer shut and the job undone.",
        gPanel("New No Sale", [["Reason", esc(reason[0])]]),
        "Open Drawer", "Cancel",
        "Cancel abandons the logged no-sale. Open Drawer does the job with the reason on record."));
      steps.push(fChoice("Cash Management", "Cash Management",
        "Drawer open, job done. Finishing move?",
        "Drawer open. Finish how?",
        "Close the drawer and confirm it's shut — an open drawer is an invitation, and the no-sale log should match a drawer that opened and closed.",
        gPanel("New No Sale", [["Drawer", "Open"], ["Reason logged", esc(reason[0])]]),
        uRotate([
          gOpt("Close the drawer and check it's shut", "Logged, opened, closed", true, ""),
          gOpt("Leave it open for the next person", "Saves time", false,
            "An open drawer with cash in it is never a time-saver. Close it and check."),
          gOpt("Ring a small sale to balance it", "Make the numbers match", false,
            "Inventing a sale to match a no-sale falsifies the till. The log already explains the opening.")
        ], rep + 1)));
    }
    steps.push(fConfirm("Cash Management", "Cash Management",
      "Done and recorded. Close Cash Management to finish the rep.",
      "Close to finish.",
      "Close, bottom centre.",
      gPanel("Cash Management", [["Transaction", mode === "void" ? "Void complete" : mode === "refund" ? "Refund complete" : "No sale logged"]]),
      "Close", "Leave Window Open",
      "An open Cash Management window invites the next scan into the wrong transaction. Close it."));
    queue.push({ rep:rep, label:(mode === "void" ? "Void — " : mode === "refund" ? "Refund — " : "No sale — ") + patron,
      trap: trap ? { "scan-first":"scanning first locks the path", confusion:"void vs refund",
        reason:"no-sale reason" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 7g. Till Summary (Barnaby) ---------- */
function buildTillQueue(used){
  var pool = gPools(used), queue = [];
  /* [mode, trap] mode: day | shift | close */
  var plan = [
    ["day",null],["shift",null],["close",null],["day","confusion"],
    ["shift","discrepancy"],["close","print-first"],["day",null],
    ["shift","confusion"],["close","discrepancy"],["day",null]
  ];
  plan.forEach(function(cfg, idx){
    var rep = idx + 1, mode = cfg[0], trap = cfg[1];
    var cash = 42.50 + rep * 3, card = 61.00 + rep * 2, checks = rep % 3 === 0 ? 12.00 : 0;
    var total = cash + card + checks;
    var counted = trap === "discrepancy" ? cash - 5.00 : cash;
    var steps = [];
    steps.push(fWizard("Till Summary", "Cash Management",
      mode === "day"
        ? "End of the day: the till needs its summary of sales for the day, printed for the records. First move: Till Summary, in the Cash Management group."
        : mode === "shift"
          ? "Your shift is ending and the next person takes the desk. They need the summary of shift sales — your shift, not the whole day. First move: Till Summary, Cash Management group."
          : "Time to summarize and close the shift properly — summary first, print, then close. First move: Till Summary, Cash Management group.",
      "Till needs its summary. Wizard list, Cash Management group.",
      "Till Summary, Cash Management group. Cash Management itself is for selling; this window is for counting what was sold.",
      [{ icon:"🧮", what:"Cash drawer", note:mode === "day" ? "end of day" : "end of shift" }]));
    var wantDay = mode === "day";
    steps.push(fChoice("Till Summary", "Till Summary",
      wantDay
        ? "Which summary? The records need every sale today, across all shifts."
        : "Which summary? The handover needs your shift's sales only — the morning shift already summarized theirs.",
      wantDay ? "Summary for the day." : "Summary for the shift.",
      wantDay
        ? "Summary of sales for day — the whole day's trading, all shifts."
        : "Summary of shift sales — your shift only. The day summary would double-count the morning.",
      gPanel("Till Summary", [["Cash", gMoney(cash)], ["Card", gMoney(card)], ["Check", gMoney(checks)]]),
      uRotate([
        gOpt("Summary of sales for day", "Every sale today, all shifts", wantDay,
          "The day summary covers all shifts. " + (mode === "shift" ? "For a shift handover that double-counts the morning — Summary of shift sales is yours." : "Closing your shift needs the shift summary first.")),
        gOpt("Summary of shift sales", "This shift only", !wantDay,
          "Shift sales cover one shift. The day-end records need the whole day — Summary of sales for day."),
        gOpt("Summarize and close shift", "Close it all down now", false,
          "Closing before you've even viewed — let alone printed — the summary locks the numbers away. Summary first, print, then close.")
      ], rep)));
    steps.push(fChoice("Till Summary", "Till Summary",
      "The summary is on screen: cash " + gMoney(cash) + ", card " + gMoney(card) + ", check " + gMoney(checks) + ", total " + gMoney(total) + ". " +
        (mode === "close" ? "Before anything is closed, what happens to this summary?" : "What do you do with it?"),
      "Summary on screen. Print it how?",
      "File → Print Screen. The printed summary is the record; the screen version vanishes when the window closes.",
      gTable("Till Summary — " + (wantDay ? "sales for day" : "shift sales"),
        ["Payment Type", "Amount"],
        [["Cash", gMoney(cash)], ["Card", gMoney(card)], ["Check", gMoney(checks)],
         ["<b>Total</b>", "<b>" + gMoney(total) + "</b>"]]),
      uRotate([
        gOpt("File → Print Screen", "Paper record for the file", true, ""),
        gOpt("Summarize and close shift", "Close first, print later", false,
          "Closing the shift before printing buries the summary. Print Screen first — paper in hand — then close."),
        gOpt("Close the window", "Seen it, done", false,
          "An unprinted summary is no record at all. File → Print Screen, then close.")
      ], rep + 1),
      "🖨️ Summary printed — paper record in hand."));
    if (trap === "discrepancy") {
      steps.push(fChoice("Till Summary", "Till Summary",
        "Count the drawer against the summary: cash counted is " + gMoney(counted) + ", but the summary says " + gMoney(cash) + " — " + gMoney(cash - counted) + " short. What's the honest move?",
        "Drawer is short. Honest move?",
        "Recount, then note the discrepancy on the printed summary and tell a supervisor. The summary records what the system sold; the note records what the drawer held.",
        gPanel("Count", [["Summary cash", gMoney(cash)], ["Counted cash", "<b>" + gMoney(counted) + "</b>"], ["Difference", "<b>−" + gMoney(cash - counted) + "</b>"]]),
        uRotate([
          gOpt("Recount, note it on the summary, tell a supervisor", "Facts on paper", true, ""),
          gOpt("Adjust a sale to make it balance", "Tidy numbers", false,
            "Adjusting sales to hide a short drawer falsifies the record. Recount, note the discrepancy, escalate."),
          gOpt("Add your own money to balance it", "Kind and quiet", false,
            "Kind, but it hides a problem that will repeat. Recount, note it, tell a supervisor — that's how the cause gets found.")
        ], rep + 2)));
    } else {
      steps.push(fChoice("Till Summary", "Till Summary",
        "Count the drawer: cash " + gMoney(counted) + " against the summary's " + gMoney(cash) + ". It balances. What do you do with that fact?",
        "Drawer balances. Record it how?",
        "Note the count on the printed summary and file it — a balanced count, recorded, is the audit trail working as intended.",
        gPanel("Count", [["Summary cash", gMoney(cash)], ["Counted cash", gMoney(counted)], ["Difference", "$0.00"]]),
        uRotate([
          gOpt("Note the count on the printed summary and file it", "Balanced, on paper", true, ""),
          gOpt("Throw the printout away — it balanced", "No news is good news", false,
            "The filed printout is the proof it balanced. Binning it leaves a gap in the records."),
          gOpt("Reprint until it looks tidier", "Presentation matters", false,
            "One summary, one count, filed. Reprints muddy which copy is the record.")
        ], rep + 2)));
    }
    if (mode === "close") {
      steps.push(fChoice("Till Summary", "Till Summary",
        "Summary printed, drawer counted. Now the shift itself can close. Which move?",
        "Printed and counted. Close how?",
        "Summarize and close shift — now that the summary is printed, closing locks the shift's numbers in.",
        gPanel("Till Summary", [["Summary", "Printed"], ["Drawer", "Counted"]]),
        uRotate([
          gOpt("Summarize and close shift", "Lock the shift's numbers", true, ""),
          gOpt("Just close the window", "Walk away", false,
            "Closing the window leaves the shift open in the system — tomorrow's sales land in today's shift. Summarize and close shift."),
          gOpt("Start a new sale", "Keep trading", false,
            "The shift is ending. Summarize and close shift, then the next shift starts clean.")
        ], rep)));
      steps.push({ kind:"dialog", pane:"Till Summary", activeWizard:"Till Summary",
        dialogTitle:"Summarize and Close Shift",
        instruction:"The confirmation dialog. You've printed and counted — read it and answer.",
        hint:"Yes closes the shift. No backs out — and the shift stays open.",
        panel:gPanel("Till Summary", [["Shift total", gMoney(total)]]),
        dialogBody:"Summarize and close this shift? Sales after closing will belong to the next shift. Continue?",
        options:[
          gOpt("Yes", "", true, ""),
          gOpt("No", "", false,
            "No leaves the shift open after you've printed and counted. Yes closes it cleanly."),
          gOpt("Cancel", "", false,
            "Same as No — the shift stays open. Yes is the finishing move.")
        ],
        feedbackAfter:"🔒 Shift closed. One last print for the file." });
      steps.push(fChoice("Till Summary", "Till Summary",
        "Shift closed. The closing summary is on screen. Last step?",
        "Closing summary on screen. Last step?",
        "File → Print Screen again — the closing summary is the final record of the shift.",
        gTable("Shift Summary — closed", ["Payment Type", "Amount"],
          [["Cash", gMoney(cash)], ["Card", gMoney(card)], ["<b>Total</b>", "<b>" + gMoney(total) + "</b>"]]),
        uRotate([
          gOpt("File → Print Screen", "Final record, on paper", true, ""),
          gOpt("Close without printing", "Already printed once", false,
            "The first print was pre-close. The closing summary is the final record — print it."),
          gOpt("Reopen the shift", "One more sale", false,
            "The shift is closed and counted. Print the closing summary and hand over clean.")
        ], rep + 1)));
    }
    steps.push(fConfirm("Till Summary", "Till Summary",
      mode === "close" ? "Shift closed, summaries printed and filed. Close Till Summary to finish the rep."
        : "Summary printed, drawer counted, printout filed. Close Till Summary to finish the rep.",
      "Close to finish.",
      "Close, bottom centre.",
      gPanel("Till Summary", [["Total", gMoney(total)], ["Printed", "Yes"]]),
      "Close", "Leave Window Open",
      "An open Till Summary invites the next shift to summarize over yours. Close it."));
    queue.push({ rep:rep, label:(mode === "day" ? "Day summary" : mode === "shift" ? "Shift summary" : "Close shift") + " — " + gMoney(total),
      trap: trap ? { confusion:"day vs shift summary", discrepancy:"count discrepancy",
        "print-first":"close before printing" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 7h. Circulation Sets, Appendix A (Hazel) ---------- */
function buildCircSetsQueue(used){
  var pool = gPools(used), queue = [];
  var sets = [
    ["Storytime Kit", ["Picture book — “" + "The Moonlight Bakery" + "”", "Puppet — fox", "Song cards"]],
    ["Book Club Set", ["Novel — copy 1", "Novel — copy 2", "Discussion guide"]],
    ["STEM Kit", ["Magnets set", "Circuit board", "Activity booklet"]],
    ["Storytime Kit", ["Picture book", "Puppet — wolf", "Song cards"]],
    ["Book Club Set", ["Novel — copy 1", "Novel — copy 2", "Discussion guide"]],
    ["Garden Kit", ["Seed tray", "Hand tools", "Planting guide"]],
    ["STEM Kit", ["Magnets set", "Circuit board", "Activity booklet"]],
    ["Storytime Kit", ["Picture book", "Puppet — ferret", "Song cards"]],
    ["Book Club Set", ["Novel — copy 1", "Novel — copy 2", "Discussion guide"]],
    ["Garden Kit", ["Seed tray", "Hand tools", "Planting guide"]]
  ];
  /* [mode, trap] mode: create | checkout | modify | remove */
  var plan = [
    ["create",null],["checkout",null],["modify",null],["checkout","pieces"],
    ["create",null],["remove",null],["checkout",null],["remove","checked-out"],
    ["modify",null],["checkout","pieces"]
  ];
  plan.forEach(function(cfg, idx){
    var rep = idx + 1, mode = cfg[0], trap = cfg[1];
    var setName = sets[idx][0], pieces = sets[idx][1];
    var patron = pool.patron(), first = patron.split(" ")[0];
    var card = pool.card(), setCode = pool.item();
    var steps = [];
    if (mode === "create") {
      steps.push(fWizard("Circulation Sets", "Special",
        "A new " + setName + " is ready: " + pieces.join(", ").toLowerCase() + ". The pieces travel together, so they circulate as one set with one barcode. First move: Circulation Sets, in the Special group.",
        "New set to create. Wizard list, Special group.",
        "Circulation Sets, Special group. Cataloguing each piece separately means three loans where one set loan belongs.",
        [{ icon:"🧰", what:setName, note:pieces.length + " pieces, one set" }]));
      steps.push({ kind:"entry", pane:"Circulation Sets", activeWizard:"Circulation Sets",
        instruction:"Name the set so staff and patrons recognise it: type “" + setName + "”, then Next.",
        short:"Set name: " + setName + ".",
        hint:"“" + setName + "” — the name on the box is the name in the system.",
        panel:gPanel("Adding a Circulation Set", [["Set name", "—"], ["Pieces", "0"]]),
        entry:{ label:"Set name", button:"Next", legend:"Circulation Set",
          placeholder:"Name the set", accept:[setName.split(" ")[0].toLowerCase()],
          emptyHint:"A set with no name is a mystery box. Type “" + setName + "”.",
          genericHint:"Match the box: “" + setName + "”." },
        tray:[{ icon:"🧰", what:setName + " box", note:"name on the lid" }] });
      steps.push({ kind:"multi", pane:"Circulation Sets", activeWizard:"Circulation Sets",
        instruction:"Select every piece that belongs in the " + setName + " — all " + pieces.length + " of them — then Add Pieces to Set. Leave the stray item from the next box out.",
        short:"Select all the set's pieces.",
        hint:"All " + pieces.length + " pieces of the " + setName + ". The stray belongs to another box.",
        panel:'<p class="wf-panel-note">Pieces on the desk — <b>' + esc(setName) + '</b></p>',
        multi:{ rows:pieces.map(function(p){
            return { label:p, sub:"belongs in the set", correct:true };
          }).concat([{ label:"Loose bookmark", sub:"from the next box — not part of this set", correct:false }]),
          button:"Add Pieces to Set",
          emptyHint:"Nothing selected — tap every piece of the set, then Add Pieces to Set.",
          wrongHint:"Every piece of the " + setName + ", and nothing else. A missing piece means the set checks out incomplete on paper." } });
      steps.push(fConfirm("Circulation Sets", "Circulation Sets",
        "Set built: " + setName + ", " + pieces.length + " pieces, one set barcode. Add Circulation Set commits it.",
        "Add Circulation Set to commit.",
        "Add Circulation Set creates the set. Cancel throws the built set away.",
        gPanel("Circulation Set", [["Name", esc(setName)], ["Pieces", String(pieces.length)], ["Set barcode", esc(setCode)]]),
        "Add Circulation Set", "Cancel",
        "Cancel discards the set you've just built. Add Circulation Set commits it."));
      steps.push(fChoice("Circulation Sets", "Circulation Sets",
        "Set created. What goes on the box before it hits the shelf?",
        "Set created. Label it how?",
        "The set barcode and a contents list — so the next person can check the pieces at a glance.",
        gPanel("Circulation Set", [["Name", esc(setName)], ["Status", "Created"]]),
        uRotate([
          gOpt("Set barcode + contents list on the box", "Checkable at a glance", true, ""),
          gOpt("A barcode on every piece instead", "Individual loans", false,
            "Piece barcodes invite piece-by-piece checkout — the exact thing sets exist to prevent. One set barcode, contents list on the box."),
          gOpt("Nothing — staff will remember", "Trust the team", false,
            "Memory retires and goes on holiday. Barcode and contents list on the box.")
        ], rep)));
    } else if (mode === "checkout") {
      steps.push(fWizard("Checkout", "Common Tasks",
        patron + " is borrowing the " + setName + " — all " + pieces.length + " pieces, travelling as one unit. Sets check out like any item, by the set barcode. First move: Checkout, Common Tasks group.",
        "Set going out. Wizard list, Common Tasks.",
        "Checkout, as usual — the set barcode is the Item ID. One scan loans the whole set.",
        [gTrayCard(patron, card), { icon:"🧰", what:setName, note:pieces.length + " pieces, one barcode", code:setCode, chipLabel:setName }]));
      steps.push(fScan("Checkout", "Checkout", "User ID", card, "Get User Information",
        "Patron first: " + first + "'s card into User ID, then Get User Information.",
        "User ID, then Get User Information.",
        "Card barcodes start with 10, then Get User Information.",
        [gTrayCard(patron, card)], {},
        gPanel("Checkout", [["Borrowing", esc(setName)]])));
      if (trap === "pieces") {
        steps.push(fChoice("Checkout", "Checkout",
          "The box is open and every piece is tempting to scan one by one. What's the set rule?",
          "Pieces in hand. Set rule?",
          "Scan the set barcode once — the set is one unit. Scanning pieces individually creates separate loans with separate due dates, and the set falls apart on paper.",
          gPanel("Checkout", [["Set", esc(setName)], ["Pieces", pieces.join(" · ")]]),
          uRotate([
            gOpt("Scan the set barcode once", "One unit, one loan", true, ""),
            gOpt("Scan each piece separately", "Thoroughness", false,
              "Piece-by-piece scanning splits one set into " + pieces.length + " loans. When one piece comes back late, nobody can tell the set is incomplete. Set barcode, once."),
            gOpt("Scan the biggest piece only", "Representative loan", false,
              "Then only that piece is on record as out. The set barcode loans the whole unit.")
          ], rep)));
      }
      steps.push(fScan("Checkout", "Checkout", "Item ID", setCode, "Check Out Item To User",
        "Scan the set barcode into Item ID, then Check Out Item To User. One scan: " + pieces.length + " pieces, one loan, one due date.",
        "Set barcode, then Check Out Item To User.",
        "The set barcode on the box — item barcodes start with 30.",
        [{ icon:"🧰", what:setName, note:"set barcode on the box", code:setCode, chipLabel:setName }], {},
        gPanel("Checkout", [["For", esc(patron)], ["Set", esc(setName)]])));
      steps.push(fSay("Checkout", "Checkout",
        "Set loaned as one unit. Finish the rep: tell " + first + " the set rule for returning it.",
        "Whole set back together, one due date.",
        gPanel("Checkout", [["Set", esc(setName)], ["Pieces", String(pieces.length)], ["Due", esc(standardDue())]]),
        gSay(rep,
          "“The whole " + setName + " is yours until " + standardDue() + " — please bring all " + pieces.length + " pieces back together in the box.”",
          [["🧰", "“Bring the pieces back whenever, separately is fine.”", "Flexible",
            "Separately is how sets lose pieces. Together in the box, one due date."],
           ["📅", "“No due date on sets!”", "Generous",
            "Sets have due dates like everything else: " + standardDue() + "."]])));
      steps.push(fConfirm("Checkout", "Checkout",
        "Loan complete. Check Out To New User clears the window for the next patron.",
        "Check Out To New User to finish.",
        "Check Out To New User keeps you in Checkout, ready for the queue.",
        gPanel("Checkout", [["Loaned", esc(setName) + " to " + esc(patron)]]),
        "Check Out To New User", "Close",
        "Close shuts Checkout entirely. Check Out To New User clears the window and keeps the rhythm."));
    } else if (mode === "modify") {
      steps.push(fWizard("Circulation Sets", "Special",
        "The " + setName + " has a replacement piece — the contents list needs updating so the set record matches the box. First move: Circulation Sets, Special group.",
        "Set contents to update. Wizard list, Special group.",
        "Circulation Sets, Special group — display the set, modify its pieces, save.",
        [{ icon:"🧰", what:setName, note:"contents changed" }]));
      steps.push(fScan("Circulation Sets", "Circulation Sets", "Set ID", setCode, "Display Set",
        "Scan the set barcode into Set ID, then Display Set. Always look at the set before modifying it.",
        "Set ID, then Display Set.",
        "Set barcodes start with 30, then Display Set.",
        [{ icon:"🧰", what:setName, note:"set barcode on the box", code:setCode, chipLabel:setName }], {},
        gPanel("Circulation Sets", [["Set", esc(setName)]])));
      steps.push({ kind:"multi", pane:"Circulation Sets", activeWizard:"Circulation Sets",
        instruction:"The set's pieces. Select the full, current contents — including the replacement piece — then Modify Set. The worn-out piece being retired stays unselected.",
        short:"Select the current contents.",
        hint:"Current contents only: " + pieces.join(", ") + ". The retired piece comes off the record.",
        panel:'<p class="wf-panel-note">Display Set — <b>' + esc(setName) + '</b></p>',
        multi:{ rows:pieces.map(function(p){
            return { label:p, sub:"in the box now", correct:true };
          }).concat([{ label:"Worn-out piece (retired)", sub:"being removed from the set", correct:false }]),
          button:"Modify Set",
          emptyHint:"Nothing selected — tap the current contents, then Modify Set.",
          wrongHint:"Current contents only. Leaving the retired piece selected keeps it on the record; missing a current piece makes the set incomplete on paper." } });
      steps.push(fConfirm("Circulation Sets", "Circulation Sets",
        "Contents updated to match the box. Save commits the modification.",
        "Save the modification.",
        "Save commits it. Cancel leaves the record describing a box that no longer exists.",
        gPanel("Circulation Set", [["Name", esc(setName)], ["Pieces", String(pieces.length)]]),
        "Save", "Cancel",
        "Cancel discards the update. Save makes the record match the box."));
      steps.push(fChoice("Circulation Sets", "Circulation Sets",
        "Record saved. What else has to match before the set goes back out?",
        "Record updated. Match what else?",
        "The contents list on the box — record and label telling the same story is what makes sets checkable.",
        gPanel("Circulation Set", [["Name", esc(setName)], ["Status", "Modified"]]),
        uRotate([
          gOpt("Update the contents list on the box", "Label matches record", true, ""),
          gOpt("Nothing — the system knows", "Trust the record", false,
            "The next person checks pieces against the box label. Update it to match the record."),
          gOpt("Create a brand-new set", "Fresh start", false,
            "A new set orphans the old record and its history. Modify, save, relabel — done.")
        ], rep)));
    } else { /* remove */
      var checkedOut = trap === "checked-out";
      steps.push(fWizard("Circulation Sets", "Special",
        checkedOut
          ? "The " + setName + " is being retired from the collection — but check its status before removing anything. First move: Circulation Sets, Special group."
          : "The " + setName + " is worn out and being retired from the collection. Its set record needs removing. First move: Circulation Sets, Special group.",
        "Set to retire. Wizard list, Special group.",
        "Circulation Sets, Special group — display first, then remove.",
        [{ icon:"🧰", what:setName, note:"being retired" }]));
      steps.push(fScan("Circulation Sets", "Circulation Sets", "Set ID", setCode, "Display Set",
        "Scan the set barcode into Set ID, then Display Set. Never remove what you haven't looked at.",
        "Set ID, then Display Set.",
        "Set barcodes start with 30, then Display Set.",
        [{ icon:"🧰", what:setName, note:"set barcode on the box", code:setCode, chipLabel:setName }], {},
        gPanel("Circulation Sets", [["Set", esc(setName)]])));
      if (checkedOut) {
        steps.push({ kind:"dialog", pane:"Circulation Sets", activeWizard:"Circulation Sets",
          dialogTitle:"Set Checked Out",
          instruction:"The display shows a problem. Read the dialog before clicking anything.",
          hint:"The set is checked out to " + patron + ". Removing it now orphans a live loan. Wait for its return, then remove.",
          panel:gPanel("Display Set", [["Set", esc(setName)], ["Status", "<b>Checked out</b>"], ["To", esc(patron)], ["Due", esc(standardDue())]]),
          dialogBody:"The <b>" + esc(setName) + "</b> is currently checked out to <b>" + esc(patron) + "</b>, due " + esc(standardDue()) + ". A set with items checked out cannot be removed.",
          options:[
            gOpt("Cancel — Remove After Return", "", true, ""),
            gOpt("Remove Anyway", "", false,
              "Removing a checked-out set orphans " + first + "'s loan — the pieces would come back to no record. Wait for the return."),
            gOpt("Discharge It Remotely", "", false,
              "Discharging a set that's in " + first + "'s home pretends it came back. Wait for the actual return, then remove.")
          ],
          feedbackAfter:"🧰 Removal postponed until the set is back. Note left on the record." });
        steps.push(fChoice("Circulation Sets", "Circulation Sets",
          "Removal postponed. What makes sure it actually happens after the return?",
          "Postponed. Guarantee it how?",
          "A note on the record and the retirement list — so whoever checks it in knows the set comes off the shelf, not back onto it.",
          gPanel("Circulation Set", [["Name", esc(setName)], ["Status", "Checked out — removal pending"]]),
          uRotate([
            gOpt("Note on the record + retirement list", "Whoever checks it in will see it", true, ""),
            gOpt("Trust memory", "Someone will remember", false,
              "Memory goes on holiday. A note on the record travels with the set."),
            gOpt("Bar " + first + " until they return it", "Motivation", false,
              first + " has done nothing wrong — the set isn't due yet. Note it and wait.")
          ], rep)));
      } else {
        steps.push(fChoice("Circulation Sets", "Circulation Sets",
          "The set is on the shelf, complete, no loans, no holds. Retiring it means…",
          "Set clear to retire. Which move?",
          "Remove Set — the whole set record goes, pieces and all, in one move.",
          gPanel("Display Set", [["Set", esc(setName)], ["Status", "On shelf"], ["Checkouts", "0"], ["Holds", "0"]]),
          uRotate([
            gOpt("Remove Set", "Whole set record, one move", true, ""),
            gOpt("Remove each piece individually", "Piece by piece", false,
              "Sets are removed as sets. Piece-by-piece removal leaves an empty set record haunting the catalogue."),
            gOpt("Mark every piece missing", "Clear the shelf", false,
              "Missing means staff can't find it. These pieces are right here being retired — Remove Set.")
          ], rep)));
        steps.push(fConfirm("Circulation Sets", "Circulation Sets",
          "Confirm the removal: " + setName + ", " + pieces.length + " pieces, record deleted.",
          "Confirm removal.",
          "Remove Set commits it. Cancel keeps a retired set in the catalogue.",
          gPanel("Remove Set", [["Set", esc(setName)], ["Pieces", String(pieces.length)]]),
          "Remove Set", "Cancel",
          "Cancel keeps the worn-out set borrowable. Remove Set retires it."));
        steps.push(fChoice("Circulation Sets", "Circulation Sets",
          "Record removed. Finishing move for the physical box?",
          "Record gone. Box goes where?",
          "Off the shelf and out of circulation — a box with no record that stays shelved will be borrowed with no loan possible.",
          gPanel("Circulation Sets", [["Set", esc(setName)], ["Status", "Removed"]]),
          uRotate([
            gOpt("Off the shelf, to the retirement pile", "No record, no shelf", true, ""),
            gOpt("Back on the shelf just in case", "Someone might want it", false,
              "With no set record it can't be checked out — it can only walk away unrecorded. Retirement pile."),
            gOpt("Split the pieces into individual loans", "Recycle the contents", false,
              "That decision belongs to collection management, not the desk. Retirement pile, as a set.")
          ], rep + 1)));
      }
    }
    if (mode !== "checkout") steps.push(fConfirm("Circulation Sets", "Circulation Sets",
      "Done. Close Circulation Sets to finish the rep.",
      "Close to finish.",
      "Close, bottom centre.",
      gPanel("Circulation Sets", [["Set", esc(setName)]]),
      "Close", "Leave Window Open",
      "An open sets window invites the next scan into the wrong set. Close it."));
    queue.push({ rep:rep, label:setName + " — " + mode,
      trap: trap ? { pieces:"pieces individually", "checked-out":"remove while checked out" }[trap] : null,
      steps:steps });
  });
  return queue;
}

/* ---------- 7i. Refunding Paid Bills, Appendix B (Fern) ---------- */
function buildRefundPaidQueue(used){
  var pool = gPools(used), queue = [];
  var charges = [
    ["Lost-item charge", 18.00], ["Lost-item charge", 14.00],
    ["Replacement card fee", 3.00], ["Lost-item charge", 22.50],
    ["Damaged-item charge", 9.00], ["Lost-item charge", 18.00],
    ["Lost-item charge", 16.00], ["Damaged-item charge", 7.50],
    ["Lost-item charge", 20.00], ["Lost-item charge", 15.00]
  ];
  var payTypes = ["Card","Cash","Card","Card","Cash","Card","Check","Cash","Card","Card"];
  var traps = [null,null,"unpaid","near-match",null,"amount","unpaid",null,"near-match",null];
  for (var idx = 0; idx < 10; idx++) {
    var rep = idx + 1, trap = traps[idx];
    var patron = pool.patron(), first = patron.split(" ")[0];
    var title = pool.title();
    var chargeName = charges[idx][0], amount = charges[idx][1];
    var payType = payTypes[idx];
    var card = pool.card();
    var steps = [];
    steps.push(fWizard("Refund Paid Bills", "Cash Management",
      patron + " paid a " + gMoney(amount) + " " + chargeName.toLowerCase() + " for “" + title + "” — and the book has just turned up and been checked back in. Money that was paid needs to go back. First move: Refund Paid Bills, in the Cash Management group.",
      "Paid bill, book returned. Wizard list, Cash Management group.",
      "Refund Paid Bills, Cash Management group. Pay Bills takes money in; this window sends paid money back.",
      [gTrayCard(patron, card), { icon:"🧾", what:chargeName + " receipt", note:gMoney(amount) + " · paid" }]));
    var tray = [gTrayCard(patron, card)], wrong = {};
    if (trap === "near-match") {
      var nearName = patron + " Jr.", nearCard = pool.card();
      tray.push(gTrayCard(nearName, nearCard, "a different patron — similar name"));
      wrong[nearCard] = "Careful — that's " + nearName + ", a different patron. Refunding into the wrong record gives " + nearName + " money " + first + " paid. Check the name: " + patron + ".";
    }
    steps.push(fScan("Refund Paid Bills", "Refund Paid Bills", "User ID", card, "Get User Information",
      "Find the right user first: " + patron + "'s card into User ID, then Get User Information." +
        (trap === "near-match" ? " Two similar names are on this desk — check the card." : ""),
      "User ID, then Get User Information.",
      "Card barcodes start with 10. Confirm the name is " + patron + " before money moves back.",
      tray, wrong,
      gPanel("Refund Paid Bills", [["Receipt", gMoney(amount) + " · " + chargeName]])));
    steps.push({ kind:"multi", pane:"Refund Paid Bills", activeWizard:"Refund Paid Bills",
      instruction:"Bill history for " + patron + ". Select the paid " + chargeName.toLowerCase() + " — " + gMoney(amount) + ", marked PAID — then Refund Selected Bill." +
        (trap === "unpaid" ? " Read every row's status before you tap." : ""),
      short:"Select the paid bill.",
      hint:"The PAID " + chargeName.toLowerCase() + " for " + gMoney(amount) + ". An unpaid bill can't be refunded — there's no money to give back; that's a waiver or forgive, a different path.",
      panel:'<p class="wf-panel-note">Bill history — <b>' + esc(patron) + '</b></p>',
      multi:{ rows:[
          { label:chargeName + " — “" + title + "”", sub:"PAID last month by " + payType.toLowerCase() + " · item now returned", amt:gMoney(amount), correct:true },
          { label:"Overdue fine — “" + pool.title() + "”", sub:"UNPAID — still owing", amt:"$2.50", correct:false },
          { label:"Replacement card fee", sub:"PAID two years ago · unrelated", amt:"$3.00", correct:false }
        ],
        button:"Refund Selected Bill",
        emptyHint:"Nothing selected — tap the paid " + chargeName.toLowerCase() + ", then Refund Selected Bill.",
        wrongHint:"Only the paid " + chargeName.toLowerCase() + " (" + gMoney(amount) + "). The unpaid fine has no money to refund — waiving or forgiving it is a different path — and the old card fee is unrelated." } });
    steps.push({ kind:"amount", pane:"Refund Paid Bills", activeWizard:"Refund Paid Bills",
      instruction: trap === "amount"
        ? "Refund amount — the receipt says " + gMoney(amount) + ". " + first + " mentions a processing fee and wonders about a bit extra. The refund is the amount paid: enter it exactly, then Refund."
        : "Refund amount: exactly what was paid — " + gMoney(amount) + ". Enter it, then Refund.",
      short:"Refund amount, then Refund.",
      hint:"Exactly " + gMoney(amount) + " — the paid amount on the receipt. A refund returns what was paid, no more, no less.",
      panel:gPanel("Refund Paid Bill", [["Patron", esc(patron)], ["Bill", esc(chargeName)], ["Paid", gMoney(amount) + " by " + payType.toLowerCase()]]),
      amount:{ expected:amount, button:"Refund", label:"Refund amount" },
      tray:[{ icon:"🧾", what:chargeName + " receipt", note:gMoney(amount) + " · paid by " + payType.toLowerCase() }] });
    steps.push(fChoice("Refund Paid Bills", "Refund Paid Bills",
      "Payment Type for the refund: the original payment was by " + payType.toLowerCase() + ". Refunds travel back the way the money came.",
      "Refund by " + payType + ".",
      payType + " — back the way it came, so the till and the card records both reconcile.",
      gPanel("Refund Paid Bill", [["Refund", gMoney(amount)], ["Original payment", payType]]),
      ["Cash","Card","Check"].map(function(t){
        return gOpt(t, t === payType ? "the way the money came in" : "a different route out",
          t === payType, "The original payment was by " + payType.toLowerCase() + ". Refunding by " + t.toLowerCase() + " breaks the reconciliation — refunds go back the way they came.");
      })));
    steps.push(fConfirm("Refund Paid Bills", "Refund Paid Bills",
      "Check the summary — patron, bill, amount, payment type — then confirm the refund.",
      "Confirm the refund.",
      "Confirm Refund sends " + gMoney(amount) + " back. Cancel leaves " + first + " out of pocket for a book that's back.",
      gPanel("Confirm Refund", [["Patron", esc(patron)], ["Bill", esc(chargeName)], ["Refund", gMoney(amount) + " by " + payType], ["Balance after", "$2.50 (unpaid fine remains)"]]),
      "Confirm Refund", "Cancel",
      "Cancel abandons the refund after all that checking. Confirm Refund completes it."));
    steps.push(fSay("Refund Paid Bills", "Refund Paid Bills",
      "Refund done. Finish the rep with the receipt line — amount, route, and the small balance that remains.",
      gMoney(amount) + " back by " + payType.toLowerCase() + "; $2.50 fine still owing.",
      gPanel("Refund Complete", [["Refunded", gMoney(amount) + " by " + payType], ["Balance", "$2.50"]]),
      gSay(rep,
        "“That's " + gMoney(amount) + " refunded by " + payType.toLowerCase() + " — glad the book turned up! There's just a $2.50 overdue fine left on the account.”",
        [["🧾", "“All clear — nothing owing!”", "Reassuring",
          "Not quite — the $2.50 unpaid fine remains. Refunding one bill doesn't clear the others."],
         ["💸", "“Here's your refund, plus a little extra for the trouble.”", "Generous",
          "Refunds return exactly what was paid: " + gMoney(amount) + ". Extra money out of the till is a discrepancy tonight."]])));
    queue.push({ rep:rep, label:patron + " — refund " + gMoney(amount),
      trap: trap ? { unpaid:"unpaid bill in history", "near-match":"near-match patron",
        amount:"refund amount mismatch" }[trap] : null,
      steps:steps });
  }
  return queue;
}

export const GENERIC_DRILLS: Record<string, DrillDef> = {
  holds:    { title:"📌 Placing holds drill", guide:"fidget", guideLabel:"Fidget · holds ferret",
              build:buildHoldsQueue, doneLine:"is in the queue with a place saved." },
  checkin:  { title:"📥 Check-in drill", guide:"willow", guideLabel:"Willow · returns wolf",
              build:buildCheckinQueue, doneLine:"is discharged and routed." },
  renewals: { title:"🔁 Renewals drill", guide:"hazel", guideLabel:"Hazel · circulation coach",
              build:buildRenewalsQueue, doneLine:"has their new due dates." },
  bills:    { title:"🧾 Paying bills drill", guide:"fern", guideLabel:"Fern · accounts fox",
              build:buildBillsQueue, doneLine:"has their receipt." },
  register: { title:"🪪 User Registration drill", guide:"fern", guideLabel:"Fern · records fox",
              build:buildRegisterQueue, doneLine:"has a live card and a record of their own." },
  copyuser: { title:"👨‍👩‍👧 Copy User drill", guide:"dewey", guideLabel:"Dewey · family greeter",
              build:buildCopyUserQueue, doneLine:"has their own card, family details carried over." },
  modifyuser:{ title:"✏️ Modify User drill", guide:"fern", guideLabel:"Fern · records fox",
              build:buildModifyUserQueue, doneLine:"has their updated record, saved." },
  confirmaddr:{ title:"🏠 Confirm Address drill", guide:"barnaby", guideLabel:"Professor Barnaby · detail bear",
              build:buildConfirmAddrQueue, doneLine:"has a confirmed address on file." },
  lostcard: { title:"💳 User Lost Card drill", guide:"miso", guideLabel:"Miso · alerts cat",
              build:buildLostCardQueue, doneLine:"has a new card, and the old one is blocked." },
  renewpriv:{ title:"🔄 Renew Privilege drill", guide:"hazel", guideLabel:"Hazel · circulation coach",
              build:buildRenewPrivQueue, doneLine:"has a renewed privilege — or a clear next step." },
  baruser:  { title:"🚫 Bar User drill", guide:"miso", guideLabel:"Miso · alerts cat",
              build:buildBarUserQueue, doneLine:"is barred with the reason noted, privately." },
  removeuser:{ title:"🗑️ Remove User drill", guide:"willow", guideLabel:"Willow · calm returns wolf",
              build:buildRemoveUserQueue, doneLine:"has their record removed — or kept for a clear reason." },
  brief:    { title:"📝 Add Brief Title drill", guide:"barnaby", guideLabel:"Professor Barnaby · cataloguing bear",
              build:buildBriefQueue, doneLine:"has a brief record, shadowed until cataloguing finishes it." },
  changeid: { title:"🏷️ Change Item ID drill", guide:"dewey", guideLabel:"Dewey · barcode cat",
              build:buildChangeIdQueue, doneLine:"has a fresh barcode, history intact." },
  missing:  { title:"🔎 Mark Item Missing drill", guide:"willow", guideLabel:"Willow · shelf-search wolf",
              build:buildMissingQueue, doneLine:"is marked missing — shadowed until it turns up." },
  lostitem: { title:"🚫 Mark Item Lost drill", guide:"miso", guideLabel:"Miso · alerts cat",
              build:buildLostItemQueue, doneLine:"is marked lost, bill sorted, still on the record." },
  claims:   { title:"↩️ Claims Returned drill", guide:"fern", guideLabel:"Fern · records fox",
              build:buildClaimsQueue, doneLine:"has a claims-returned date and a shelf search to run." },
  markused: { title:"📖 Mark Item Used drill", guide:"barnaby", guideLabel:"Professor Barnaby · in-house use bear",
              build:buildMarkUsedQueue, doneLine:"is counted — last activity today, in-house uses up." },
  ephemeral:{ title:"🌱 Ephemeral Checkout drill", guide:"hazel", guideLabel:"Hazel · circulation coach",
              build:buildEphemeralQueue, doneLine:"has their copies — charged, discharged, nothing owing." },
  intransit:{ title:"🚚 In Transit drill", guide:"fidget", guideLabel:"Fidget · transit ferret",
              build:buildInTransitQueue, doneLine:"is routed — hold shelf, transit bin, or shelves." },
  cashsale: { title:"🛍️ Cash Management Sale drill", guide:"fern", guideLabel:"Fern · accounts fox",
              build:buildCashSaleQueue, doneLine:"has their purchase and their receipt." },
  adhoc:    { title:"🏷️ Ad Hoc Sale drill", guide:"dewey", guideLabel:"Dewey · till cat",
              build:buildAdHocQueue, doneLine:"has their purchase — described, priced, and in the summary." },
  voidrefund:{ title:"↩️ Refunds, Voids & No Sale drill", guide:"miso", guideLabel:"Miso · alerts cat",
              build:buildVoidRefundQueue, doneLine:"has it sorted — voided, refunded, or drawer logged." },
  till:     { title:"🧮 Till Summary drill", guide:"barnaby", guideLabel:"Professor Barnaby · detail bear",
              build:buildTillQueue, doneLine:"is counted, printed, and filed." },
  circsets: { title:"🧰 Circulation Sets drill", guide:"hazel", guideLabel:"Hazel · set wrangler",
              build:buildCircSetsQueue, doneLine:"is one set, one barcode, one loan." },
  refundpaid:{ title:"💸 Refunding Paid Bills drill", guide:"fern", guideLabel:"Fern · accounts fox",
              build:buildRefundPaidQueue, doneLine:"has their money back, receipt in hand." }
};

