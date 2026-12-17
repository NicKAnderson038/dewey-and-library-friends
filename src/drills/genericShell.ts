// @ts-nocheck -- generic-drill replica shell ported from the prototype.
import { esc, GENERIC_DRILLS } from './builders'
import type { DrillStep, ToolbarHelper } from './types'
import { wfTitlebarHTML, wfWizardListHTML, wfIcon } from './replica'

export function gOptionsHTML(options, inDialog){
  if (inDialog) {
    return options.map(function(o, i){
      return '<button class="wf-btn" type="button" data-g-option="' + i + '"' +
        (o.correct ? ' data-g-target="1"' : '') + '>' + esc(o.label) + '</button>';
    }).join("");
  }
  return '<div class="wf-choice-list">' + options.map(function(o, i){
    return '<button class="wf-choice" type="button" data-g-option="' + i + '"' +
      (o.correct ? ' data-g-target="1"' : '') + '>' +
      '<span class="wf-choice-main">' + esc(o.label) +
      (o.sub ? '<small>' + esc(o.sub) + '</small>' : '') + '</span>' +
      (o.amt ? '<span class="wf-choice-amt">' + esc(o.amt) + '</span>' : '') + '</button>';
  }).join("") + '</div>';
}
export const G_TOOLBAR: ToolbarHelper[] = [
  { id:"display", icon:"user", label:"Display<br>User",
    hint:"Display User opens the full record — handy for account questions, but it pauses this rep. The window already shows what you need." },
  { id:"modify", icon:"modify", label:"Modify<br>User",
    hint:"Modify User edits the patron record — address and contact details. Nothing to edit mid-rep." },
  { id:"privilege", icon:"privilege", label:"Renew<br>Privilege",
    hint:"Renew Privilege extends an expired card. That's not what this rep needs right now." },
  { id:"pay", icon:"bills", label:"Pay<br>Bills",
    hint:"Pay Bills settles fines and fees. Stay with the window you're in and finish this rep." },
  { id:"hold", icon:"hold", label:"Place<br>Hold",
    hint:"Place Hold reserves a title. Stay with the window you're in and finish this rep." }
];
export const G_USER_TOOLBAR: ToolbarHelper[] = [
  { id:"display", icon:"user", label:"Display<br>User",
    hint:"Display User opens the full record to look at. You're already in the record window — stay with this rep." },
  { id:"modify", icon:"modify", label:"Modify<br>User",
    hint:"Modify User edits the patron record. Stay in the window you're in and finish this rep first." },
  { id:"register", icon:"newuser", label:"Register<br>New User",
    hint:"Register New User starts a brand-new record. That's not this rep — stay with the window you're in." },
  { id:"privilege", icon:"privilege", label:"Renew<br>Privilege",
    hint:"Renew Privilege extends an expired card. Stay with the window you're in and finish this rep." },
  { id:"pay", icon:"bills", label:"Pay<br>Bills",
    hint:"Pay Bills settles fines and fees. Stay with the window you're in and finish this rep." }
];
export const G_ITEM_TOOLBAR: ToolbarHelper[] = [
  { id:"displayitem", icon:"display", label:"Display<br>Item",
    hint:"Display Item opens the full item record to look at. The window you're in already shows what this rep needs — stay with it." },
  { id:"brief", icon:"brief", label:"Add Brief<br>Title",
    hint:"Add Brief Title creates a brief record for an uncatalogued or interlibrary item. That's a different rep — finish this one first." },
  { id:"changeid", icon:"changeid", label:"Change<br>Item ID",
    hint:"Change Item ID swaps a barcode. Stay in the window you're in and finish this rep." },
  { id:"missing", icon:"missing", label:"Mark Item<br>Missing",
    hint:"Mark Item Missing is for an item staff can't find. Missing and lost are different doors — stay with this rep." },
  { id:"lostitem", icon:"lostitem", label:"Mark Item<br>Lost",
    hint:"Mark Item Lost is for an item a patron reports lost. Stay in the window you're in and finish this rep." }
];
["register","copyuser","modifyuser","confirmaddr","lostcard","renewpriv","baruser","removeuser"]
  .forEach(function(id){ GENERIC_DRILLS[id].toolbar = G_USER_TOOLBAR; });
["brief","changeid","missing","lostitem","claims"]
  .forEach(function(id){ GENERIC_DRILLS[id].toolbar = G_ITEM_TOOLBAR; });
export const G_SPECIAL_TOOLBAR: ToolbarHelper[] = [
  { id:"markused", icon:"markused", label:"Mark Item<br>Used",
    hint:"Mark Item Used records in-house use. Stay in the window you're in and finish this rep." },
  { id:"ephemeral", icon:"ephemeral", label:"Ephemeral<br>Checkout",
    hint:"Ephemeral is for impermanent materials. Stay with this rep's window." },
  { id:"displayitem", icon:"display", label:"Display<br>Item",
    hint:"Display Item opens the full item record. This window already shows what the rep needs." },
  { id:"transit", icon:"transit", label:"Pending<br>Transits",
    hint:"Pending Transits lists what's travelling between branches. Finish this rep first." },
  { id:"circset", icon:"circset", label:"Circulation<br>Sets",
    hint:"Circulation Sets manages kits that travel as one unit. Stay with this rep." }
];
export const G_CASH_TOOLBAR: ToolbarHelper[] = [
  { id:"addadhoc", icon:"adhoc", label:"Add an ad hoc<br>sale item",
    hint:"Add an ad hoc sale item creates an uncatalogued sale item by hand. That's its own rep — finish this one first." },
  { id:"addbills", icon:"bills", label:"Add a user's<br>bills",
    hint:"Add a user's bills pulls existing fines into a sale. Stay in the window you're in and finish this rep." },
  { id:"nosale", icon:"cash", label:"New<br>no sale",
    hint:"New no sale opens the drawer with a reason logged. Not mid-rep — finish this one first." },
  { id:"till", icon:"till", label:"Till<br>Summary",
    hint:"Till Summary counts the day's or shift's sales. Finish this rep before counting anything." },
  { id:"refund", icon:"refund", label:"Refund<br>Paid Bills",
    hint:"Refund Paid Bills sends paid money back. Stay with this rep's window." }
];
["markused","ephemeral","intransit","circsets"]
  .forEach(function(id){ GENERIC_DRILLS[id].toolbar = G_SPECIAL_TOOLBAR; });
["cashsale","adhoc","voidrefund","till","refundpaid"]
  .forEach(function(id){ GENERIC_DRILLS[id].toolbar = G_CASH_TOOLBAR; });
function gToolbarHTML(drillId: string, step: DrillStep){
  var def = GENERIC_DRILLS[drillId];
  var helpers = step.kind === "helper" ? step.helpers : (def.toolbar || G_TOOLBAR);
  return '<div class="wf-toolbar" role="group" aria-label="Helpers">' + helpers.map(function(h){
    return '<button class="wf-helper" type="button" data-g-helper="' + h.id + '"' +
      (h.correct ? ' data-g-target="1"' : '') + '>' + wfIcon(h.icon) + '<span>' + h.label + '</span></button>';
  }).join("") + '</div>';
}
var G_USER_TABS = ["Basic","Demographics","Addresses","Privilege"];
function gTabsHTML(step){
  if (!step.tabs) return "";
  return '<div class="wf-tabs" role="tablist" aria-label="User record tabs">' +
    G_USER_TABS.map(function(t){
      var active = step.tabs.active === t;
      var target = step.kind === "tab" && step.tabs.target === t;
      return '<button class="wf-tab' + (active ? " active" : "") + '" type="button" role="tab"' +
        ' aria-selected="' + active + '" data-g-tab="' + t + '"' +
        (target ? ' data-g-target="1"' : '') + '>' + t + '</button>';
    }).join("") + '</div>';
}
function gCalendarHTML(cal){
  var first = new Date(cal.year, cal.month - 1, 1);
  var startOffset = (first.getDay() + 6) % 7; /* Monday-first */
  var daysInMonth = new Date(cal.year, cal.month, 0).getDate();
  var cells = [];
  for (var i = 0; i < startOffset; i++) cells.push('<td></td>');
  for (var d = 1; d <= daysInMonth; d++) {
    cells.push('<td><button type="button" data-g-cal="' + d + '"' +
      (d === cal.day ? ' data-g-target="1"' : '') +
      ' aria-label="' + d + ' ' + esc(cal.monthName) + ' ' + cal.year + '">' + d + '</button></td>');
  }
  while (cells.length % 7) cells.push('<td></td>');
  var weeks = "";
  for (var w = 0; w < cells.length; w += 7)
    weeks += '<tr>' + cells.slice(w, w + 7).join("") + '</tr>';
  return '<div class="wf-cal"><div class="wf-cal-head"><span>◂</span><span>' +
    esc(cal.monthName) + ' ' + cal.year + '</span><span>▸</span></div>' +
    '<table><thead><tr>' +
    ["Mo","Tu","We","Th","Fr","Sa","Su"].map(function(x){ return '<th>' + x + '</th>'; }).join("") +
    '</tr></thead><tbody>' + weeks + '</tbody></table></div>';
}
export function gShellHTML(drillId: string, step: DrillStep, selected: Record<number, boolean> = {}): string {
  if (step.kind === "wizard") {
    return '<div class="wf" id="drill-system">' + wfTitlebarHTML("Circulation") +
      '<div class="wf-select-body">' +
        wfWizardListHTML("data-g-wizard", null, step.wizard) +
        '<div class="wf-empty"><div><b>Select a wizard.</b><br>' +
          'The ' + esc(step.wizard) + ' window opens from the list.</div></div>' +
      '</div></div>';
  }
  var content = "", dialog = "", footer = "";
  if (step.panel) content += step.panel;
  if (step.kind === "scan") {
    var legend = step.scan.legend || (step.scan.label === "User ID" ? "Identify user" : "Identify item");
    content += '<div class="wf-groupbox"><span class="wf-legend">' + legend + '</span>' +
      '<div class="wf-fieldrow"><label for="g-input">' + esc(step.scan.label) + ':</label>' +
      '<input class="wf-input" id="g-input" type="text" inputmode="numeric" autocomplete="off" placeholder="' +
      esc(step.scan.placeholder) + '" aria-label="' + esc(step.scan.label) + '" data-g-target="1"></div></div>';
    footer = '<button class="wf-btn" type="button" id="g-scan-btn">' + esc(step.scan.button) + '</button>';
  } else if (step.kind === "amount") {
    content += '<div class="wf-groupbox"><span class="wf-legend">Payment</span>' +
      '<div class="wf-fieldrow"><label for="g-input">' + esc(step.amount.label) + ':</label>' +
      '<input class="wf-input wf-money" id="g-input" type="text" inputmode="decimal" autocomplete="off" placeholder="$0.00" aria-label="' +
      esc(step.amount.label) + '" data-g-target="1"></div></div>';
    footer = '<button class="wf-btn" type="button" id="g-scan-btn">' + esc(step.amount.button) + '</button>';
  } else if (step.kind === "entry") {
    content += '<div class="wf-groupbox"><span class="wf-legend">' + esc(step.entry.legend || step.tabs && step.tabs.active || "Basic") + '</span>' +
      '<div class="wf-fieldrow"><label for="g-input">' + esc(step.entry.label) + ':</label>' +
      '<input class="wf-input" id="g-input" type="text" autocomplete="off" placeholder="' +
      esc(step.entry.placeholder || "") + '" aria-label="' + esc(step.entry.label) + '" data-g-target="1"></div></div>';
    footer = '<button class="wf-btn" type="button" id="g-scan-btn">' + esc(step.entry.button) + '</button>';
  } else if (step.kind === "calendar") {
    content += '<div class="wf-groupbox"><span class="wf-legend">' + esc(step.calendar.legend || "Demographics") + '</span>' +
      '<div class="wf-fieldrow"><label>' + esc(step.calendar.label) + ':</label>' +
      '<input class="wf-input" type="text" readonly value="" placeholder="— pick a date —" aria-label="' +
      esc(step.calendar.label) + '"></div>' + gCalendarHTML(step.calendar) + '</div>';
  } else if (step.kind === "choice") {
    content += gOptionsHTML(step.options, false);
  } else if (step.kind === "multi") {
    content += '<div class="wf-choice-list" data-g-target="1">' + step.multi.rows.map(function(r, i){
      var sel = !!selected[i];
      return '<button class="wf-choice' + (sel ? " selected" : "") + '" type="button" data-g-row="' + i + '"' +
        ' aria-pressed="' + sel + '"><span class="wf-check" aria-hidden="true">' + (sel ? "✓" : "") + '</span>' +
        '<span class="wf-choice-main">' + esc(r.label) +
        (r.sub ? '<small>' + esc(r.sub) + '</small>' : '') + '</span>' +
        (r.amt ? '<span class="wf-choice-amt">' + esc(r.amt) + '</span>' : '') + '</button>';
    }).join("") + '</div>';
    footer = '<button class="wf-btn" type="button" id="g-multi-btn">' + esc(step.multi.button) + '</button>';
  } else if (step.kind === "confirm") {
    footer = '<button class="wf-btn" type="button" id="g-confirm-btn" data-g-target="1">' +
      esc(step.confirm.label) + '</button>' +
      '<button class="wf-btn" type="button" id="g-confirm-wrong">' + esc(step.confirm.wrongLabel) + '</button>';
  }
  if (step.kind === "dialog") {
    var warnIcon = '<svg class="wf-dialog-icon" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M12 3L22 20H2z" fill="#ffc94d" stroke="#7a5200" stroke-width="1.6"/>' +
      '<path d="M12 9.5v5" stroke="#7a5200" stroke-width="2.4"/><circle cx="12" cy="17.2" r="1.4" fill="#7a5200"/></svg>';
    dialog = '<div class="wf-modal-wrap"><div class="wf-dialog" role="dialog" aria-modal="true" aria-label="' +
      esc(step.dialogTitle) + '">' +
      '<div class="wf-dialog-title">' + esc(step.dialogTitle) + '<span class="x" aria-hidden="true">✕</span></div>' +
      '<div class="wf-dialog-body">' + warnIcon + '<div>' + step.dialogBody + '</div></div>' +
      '<div class="wf-dialog-btns">' + gOptionsHTML(step.options, true) + '</div></div></div>';
  }
  if (step.kind !== "confirm") {
    footer += '<button class="wf-btn" type="button" id="g-close"' +
      (step.kind === "say" ? ' disabled' : '') + '>Close</button>';
  }
  return '<div class="wf" id="drill-system">' + wfTitlebarHTML(step.pane) +
    gToolbarHTML(drillId, step) + gTabsHTML(step) +
    '<div class="wf-content">' + content + '</div>' +
    '<div class="wf-footer">' + footer + '</div>' +
    dialog +
  '</div>';
}


