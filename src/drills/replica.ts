// @ts-nocheck -- replica-window HTML generators ported from the prototype
// (plain gray-beige staff-client windows matching the 2015 training-guide
// screenshots; original icons, functional labels only). Rendered by the
// React drill engines via dangerouslySetInnerHTML for the replica panels.
import { dueDateFromNow, esc, fmtDue, standardDue } from './builders'

export function barcodeChip(code, label){
  return '<button class="barcode-chip" type="button" data-fill-barcode="'+code+'" ' +
    'aria-label="Fill in barcode '+code+' for '+esc(label)+'">' +
    '<span class="stripes" aria-hidden="true"></span>' +
    '<span class="num">'+code+'</span>' +
    '<span class="tap-note">tap to fill in</span></button>';
}

export function drillOptionsHTML(options){
  return '<div class="options">' + options.map(function(o, i){
    return '<button class="option" type="button" data-drill-option="'+i+'"'+(o.correct ? ' data-drill-target="1"' : '')+'>' +
      '<span class="ico" aria-hidden="true">'+o.icon+'</span>' +
      '<span><b>'+esc(o.label)+'</b>' + (o.sub ? '<small>'+esc(o.sub)+'</small>' : '') + '</span></button>';
  }).join("") + '</div>';
}

/* ----- replica staff-client shell (icons drawn here, no vendor art) ----- */
export const WF_ICON_PATHS: Record<string, string> = {
  checkout:'<path d="M5 4h11l3 3v13H5z" fill="#fff"/><path d="M8 4v16M11 9h5M11 12h5" stroke="#2e5a8f" fill="none"/><path d="M13 20l6-4-6-4v3h-4v2h4z" fill="#1fb6a6"/>',
  checkin:'<path d="M5 4h11l3 3v13H5z" fill="#fff"/><path d="M8 4v16M11 9h5M11 12h5" stroke="#2e5a8f" fill="none"/><path d="M19 20l-6-4 6-4v3h4v2h-4z" fill="#e08a00" transform="translate(-3,0)"/>',
  renew:'<path d="M19 12a7 7 0 1 1-2-4.9" fill="none" stroke="#2e5a8f" stroke-width="2.4"/><path d="M17.5 2.8v5h-5z" fill="#1fb6a6"/>',
  discharge:'<path d="M5 4h11l3 3v13H5z" fill="#fff"/><path d="M8 4v16" stroke="#2e5a8f"/><path d="M10.5 14.5l2.5 2.5 4.5-5" fill="none" stroke="#14663a" stroke-width="2.4"/>',
  display:'<rect x="4" y="5" width="16" height="13" fill="#fff" stroke="#2e5a8f"/><path d="M7 9h10M7 12h7M7 15h5" stroke="#51657a"/><path d="M9 21h6" stroke="#2e5a8f" stroke-width="2"/>',
  search:'<circle cx="10" cy="10" r="6" fill="#eaf3fe" stroke="#2e5a8f" stroke-width="2.2"/><path d="M14.5 14.5L21 21" stroke="#2e5a8f" stroke-width="2.6"/>',
  newuser:'<circle cx="10" cy="8" r="4" fill="#bcd4ef" stroke="#2e5a8f"/><path d="M3 20c1-4 4-6 7-6s6 2 7 6z" fill="#7cc0ff" stroke="#2e5a8f"/><path d="M19 4v6M16 7h6" stroke="#14663a" stroke-width="2.4"/>',
  privilege:'<rect x="3" y="6" width="18" height="12" rx="2" fill="#fff" stroke="#2e5a8f"/><circle cx="8.5" cy="11" r="2.2" fill="#bcd4ef" stroke="#2e5a8f"/><path d="M13 10h5M13 13.5h5M5.5 16h4" stroke="#51657a"/>',
  bills:'<circle cx="12" cy="12" r="8.5" fill="#ffe9ad" stroke="#b8860b" stroke-width="2"/><path d="M12 6.5v11M14.8 8.8c-.6-1-4.9-1.1-4.9 1s5 1.3 5 3.2-4.4 2.1-5.2.9" fill="none" stroke="#7a5200" stroke-width="1.8"/>',
  hold:'<path d="M7 3h10v18l-5-4-5 4z" fill="#ffb3d1" stroke="#a63d6e" stroke-width="1.6"/>',
  holds:'<path d="M4 6h13M4 11h13M4 16h8" stroke="#51657a" stroke-width="2.2"/><path d="M16 13h5v8l-2.5-2L16 21z" fill="#ffb3d1" stroke="#a63d6e"/>',
  modify:'<path d="M5 19l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L9 18z" fill="#ffe9ad" stroke="#b8860b"/><path d="M14.5 6.5l3 3" stroke="#b8860b"/>',
  remove:'<path d="M7 3h10v18l-5-4-5 4z" fill="#e3e8ee" stroke="#71859a" stroke-width="1.6"/><path d="M9.5 8l5 5M14.5 8l-5 5" stroke="#b3261e" stroke-width="2.2"/>',
  calendar:'<rect x="4" y="6" width="16" height="14" fill="#fff" stroke="#2e5a8f"/><path d="M4 10h16" stroke="#2e5a8f"/><path d="M8 3.5V8M16 3.5V8" stroke="#b3261e" stroke-width="2.2"/><path d="M7.5 13.5h3M11 13.5h3M14.5 13.5h3M7.5 16.8h3M11 16.8h3" stroke="#51657a" stroke-width="1.8"/>',
  user:'<circle cx="12" cy="8" r="4" fill="#bcd4ef" stroke="#2e5a8f"/><path d="M4.5 20c1.2-4.2 4.2-6.2 7.5-6.2s6.3 2 7.5 6.2z" fill="#7cc0ff" stroke="#2e5a8f"/>',
  book:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-3.5-2.6L12 21l-3.5-2.6L5 21V4a1 1 0 0 1 1-1z" fill="#7cc0ff" stroke="#1d3a5c"/>',
  finefree:'<circle cx="12" cy="12" r="8.5" fill="#e6f8ee" stroke="#14663a" stroke-width="2"/><path d="M12 6.5v11M14.8 8.8c-.6-1-4.9-1.1-4.9 1s5 1.3 5 3.2-4.4 2.1-5.2.9" fill="none" stroke="#14663a" stroke-width="1.8"/><path d="M5 19L19 5" stroke="#b3261e" stroke-width="2.4"/>',
  bookdrop:'<path d="M3 10l9-5 9 5v9H3z" fill="#dde6f0" stroke="#2e5a8f"/><path d="M3 10h18M8 15h8" stroke="#2e5a8f"/><path d="M12 2v6M9.5 5.5L12 8l2.5-2.5" fill="none" stroke="#e08a00" stroke-width="2.2"/>',
  limit:'<path d="M4 5h16l-6 7v6l-4 2v-8z" fill="#bcd4ef" stroke="#2e5a8f"/><path d="M7 8h10" stroke="#2e5a8f"/>',
  refund:'<circle cx="12" cy="12" r="8.5" fill="#ffe9ad" stroke="#b8860b" stroke-width="2"/><path d="M15.5 9.5a4.5 4.5 0 1 0 .8 3.2" fill="none" stroke="#7a5200" stroke-width="2"/><path d="M16.5 5.8v4h-4z" fill="#7a5200"/>',
  copyuser:'<circle cx="8" cy="8" r="3.4" fill="#bcd4ef" stroke="#2e5a8f"/><path d="M2.5 20c.9-3.6 3-5.4 5.5-5.4s4.6 1.8 5.5 5.4z" fill="#7cc0ff" stroke="#2e5a8f"/><circle cx="17" cy="9" r="3" fill="#ffe9ad" stroke="#b8860b"/><path d="M13 20c.7-3.2 2.2-4.8 4-4.8s3.3 1.6 4 4.8z" fill="#ffc94d" stroke="#b8860b"/>',
  confirmaddr:'<path d="M4 11l8-7 8 7v9H4z" fill="#fff" stroke="#2e5a8f"/><path d="M9.5 20v-6h5v6" fill="#bcd4ef" stroke="#2e5a8f"/><path d="M15.5 15.5l2 2 3.5-4" fill="none" stroke="#14663a" stroke-width="2.2"/>',
  lostcard:'<rect x="3" y="6" width="18" height="12" rx="2" fill="#fff" stroke="#2e5a8f"/><circle cx="8.5" cy="11" r="2.2" fill="#bcd4ef" stroke="#2e5a8f"/><path d="M13 10h5M13 13.5h5" stroke="#51657a"/><path d="M5 20L19 4" stroke="#b3261e" stroke-width="2.4"/>',
  baruser:'<circle cx="12" cy="8" r="4" fill="#e3e8ee" stroke="#51657a"/><path d="M4.5 20c1.2-4.2 4.2-6.2 7.5-6.2s6.3 2 7.5 6.2z" fill="#c9d4e2" stroke="#51657a"/><circle cx="12" cy="12" r="9" fill="none" stroke="#b3261e" stroke-width="2.4"/><path d="M5.6 18.4L18.4 5.6" stroke="#b3261e" stroke-width="2.4"/>',
  removeuser:'<circle cx="10" cy="8" r="3.6" fill="#e3e8ee" stroke="#51657a"/><path d="M3.5 20c1-3.8 3.4-5.8 6.5-5.8s5.5 2 6.5 5.8z" fill="#c9d4e2" stroke="#51657a"/><path d="M16.5 5l5 5M21.5 5l-5 5" stroke="#b3261e" stroke-width="2.4"/>',
  brief:'<path d="M6 3h9l4 4v14H6z" fill="#fff" stroke="#2e5a8f"/><path d="M15 3v4h4" fill="#bcd4ef" stroke="#2e5a8f"/><path d="M9 12h7M9 15.5h5" stroke="#51657a"/><path d="M18.5 15v6M15.5 18h6" stroke="#14663a" stroke-width="2.4"/>',
  changeid:'<rect x="3" y="7" width="13" height="10" fill="#fff" stroke="#2e5a8f"/><path d="M6 10v4M8.5 10v4M11 10v4M13.5 10v4" stroke="#333" stroke-width="1.6"/><path d="M15 4.5a6 6 0 0 1 5 4M20 4v5h-5" fill="none" stroke="#e08a00" stroke-width="2.2"/>',
  missing:'<circle cx="10.5" cy="10.5" r="6.5" fill="#eaf3fe" stroke="#2e5a8f" stroke-width="2.2"/><path d="M15.5 15.5L21 21" stroke="#2e5a8f" stroke-width="2.6"/><path d="M8 8.5c.4-1.4 4.6-1.4 5 .2.3 1.3-2.5 1.8-2.5 3.3" fill="none" stroke="#b3261e" stroke-width="2"/><circle cx="10.5" cy="14.6" r="1.1" fill="#b3261e"/>',
  lostitem:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-3.5-2.6L12 21l-3.5-2.6L5 21V4a1 1 0 0 1 1-1z" fill="#e3e8ee" stroke="#51657a"/><circle cx="12" cy="11" r="5.5" fill="none" stroke="#b3261e" stroke-width="2.4"/><path d="M8.2 14.8L15.8 7.2" stroke="#b3261e" stroke-width="2.4"/>',
  claims:'<path d="M5 4h11l3 3v13H5z" fill="#fff" stroke="#2e5a8f"/><path d="M8 4v16" stroke="#2e5a8f"/><path d="M10.5 9h5M10.5 12h5" stroke="#51657a"/><path d="M15 20l-5-3.5L15 13v2.4h5v2.2h-5z" fill="#1fb6a6"/>',
  markused:'<path d="M5 4h11l3 3v13H5z" fill="#fff" stroke="#2e5a8f"/><path d="M8 4v16" stroke="#2e5a8f"/><circle cx="15" cy="15" r="5.5" fill="#eaf3fe" stroke="#14663a" stroke-width="2"/><path d="M12.8 15l1.6 1.6 2.8-3.2" fill="none" stroke="#14663a" stroke-width="2"/>',
  ephemeral:'<path d="M12 21v-8" stroke="#14663a" stroke-width="2.4"/><path d="M12 13c0-4 3-7 8-7 0 5-3 8-8 7z" fill="#bfe8c9" stroke="#14663a"/><path d="M12 13c0-4-3-7-8-7 0 5 3 8 8 7z" fill="#dff3e4" stroke="#14663a"/>',
  transit:'<path d="M2 7h12v9H2z" fill="#dde6f0" stroke="#2e5a8f"/><path d="M14 10h4l4 3v3h-8z" fill="#bcd4ef" stroke="#2e5a8f"/><circle cx="6.5" cy="18" r="2.2" fill="#fff" stroke="#333"/><circle cx="17.5" cy="18" r="2.2" fill="#fff" stroke="#333"/>',
  cash:'<rect x="3" y="7" width="18" height="11" fill="#e6f8ee" stroke="#14663a"/><circle cx="12" cy="12.5" r="3.2" fill="#ffe9ad" stroke="#b8860b"/><path d="M6 10.5h.01M18 14.5h.01" stroke="#14663a" stroke-width="2.4"/>',
  adhoc:'<path d="M4 4h9l7 7-9 9-7-7z" fill="#ffe9ad" stroke="#b8860b"/><circle cx="8.5" cy="8.5" r="1.8" fill="#fff" stroke="#b8860b"/><path d="M13 15l4-4M13.2 11.2h.01M16.8 14.8h.01" stroke="#7a5200" stroke-width="1.8"/>',
  void:'<circle cx="12" cy="12" r="8.5" fill="#fff" stroke="#b3261e" stroke-width="2.2"/><path d="M6 6l12 12" stroke="#b3261e" stroke-width="2.2"/>',
  till:'<rect x="5" y="3" width="14" height="18" fill="#fff" stroke="#2e5a8f"/><path d="M8 7h8" stroke="#2e5a8f" stroke-width="2"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h7" stroke="#51657a" stroke-width="2.2"/>',
  circset:'<path d="M3 9l9-5 9 5v10H3z" fill="#dde6f0" stroke="#2e5a8f"/><path d="M3 9h18M12 4v5" stroke="#2e5a8f"/><path d="M9 14h6" stroke="#14663a" stroke-width="2.2"/>'
};
export function wfIcon(name){
  return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (WF_ICON_PATHS[name] || "") + '</svg>';
}

export const WF_PALETTE: [string, string[]][] = [
  { group:"Common Tasks", wizards:[
    ["Checkout","checkout"],["Check In","checkin"],["Renew User","renew"],
    ["Renew Item","renew"],["Discharge","discharge"],["Display Item","display"],
    ["Fine Free Discharge","finefree"],["Discharging Bookdrop","bookdrop"]
  ]},
  { group:"Users", wizards:[
    ["User Search","search"],["User Registration","newuser"],
    ["Copy User","copyuser"],["Modify User","modify"],
    ["Confirm Address","confirmaddr"],["User Lost Card","lostcard"],
    ["Renew Privilege","privilege"],["Bar User","baruser"],
    ["Remove User","removeuser"],["Pay Bills","bills"]
  ]},
  { group:"Holds", wizards:[
    ["Place Hold","hold"],["Display Holds","holds"],
    ["Modify Hold","modify"],["Remove Hold","remove"]
  ]},
  { group:"Items", wizards:[
    ["Add Brief Title","brief"],["Change Item ID","changeid"],
    ["Mark Item Missing","missing"],["Mark Item Lost","lostitem"],
    ["Claims Returned","claims"]
  ]},
  { group:"Special", wizards:[
    ["Mark Item Used","markused"],["Ephemeral","ephemeral"],
    ["Circulation Sets","circset"]
  ]},
  { group:"In-Transit", wizards:[
    ["Pending Transits","transit"],["Receive Transit","transit"]
  ]},
  { group:"Cash Management", wizards:[
    ["Cash Management","cash"],["Till Summary","till"],
    ["Refund Paid Bills","refund"]
  ]}
];

export function wfWizardListHTML(attr, activeName, targetName){
  return '<nav class="wf-list" aria-label="Wizard list">' + WF_PALETTE.map(function(g){
    return '<div class="wf-list-group">' + esc(g.group) + '</div>' +
      g.wizards.map(function(w){
        var active = activeName === w[0];
        var target = targetName === w[0];
        return '<button class="wf-list-item' + (active ? " active" : "") + '" type="button" ' +
          attr + '="' + esc(w[0]) + '"' +
          (target ? ' data-' + (attr === "data-drill-wizard" ? "drill" : "g") + '-target="1"' : '') +
          (active ? ' aria-current="true"' : '') + '>' +
          wfIcon(w[1]) + '<span>' + esc(w[0]) + '</span></button>';
      }).join("");
  }).join("") + '</nav>';
}
export function wfTitlebarHTML(title){
  return '<div class="wf-titlebar"><span class="wf-appicon">' + wfIcon("book") + '</span>' +
    '<span>' + esc(title) + '</span>' +
    '<span class="wf-winbtns" aria-hidden="true"><i>–</i><i>▢</i><i>✕</i></span></div>';
}

export function wfUserSummaryHTML(r, d){
  var loaded = ["blocked","item","hold","special","complete"].indexOf(d.step) > -1;
  var blocked = d.step === "blocked";
  var status = !loaded ? "" : blocked ? '<span class="wf-status-blocked">BLOCKED</span>'
    : '<span class="wf-status-ok">OK' + (d.renewed ? " (privilege renewed)" : "") + '</span>';
  var left = [
    ["Name:", loaded ? esc(r.patron) : ""],
    ["Id:", loaded ? esc(r.cardBarcode) : ""],
    ["Group ID:", loaded ? "BLUEBELL" : ""],
    ["Profile name:", loaded ? "ADULT" : ""]
  ];
  var right = [
    ["Status:", status],
    ["Privilege expires:", loaded ? (blocked ? "Expired last month" : esc(fmtDue(dueDateFromNow(365)))) : ""],
    ["Checkouts:", loaded ? String((r.rep % 3) + d.loaned.length) : ""],
    ["Bills:", loaded ? "$0.00" : ""]
  ];
  return '<p class="wf-notes">Notes</p><div class="wf-summary-lines"><div>' +
    left.map(function(c){ return '<div><span class="k">' + c[0] + '</span> <span class="v">' + c[1] + '</span></div>'; }).join("") +
    '</div><div>' +
    right.map(function(c){ return '<div><span class="k">' + c[0] + '</span> <span class="v">' + c[1] + '</span></div>'; }).join("") +
    '</div></div>';
}
export function wfAddressHTML(loaded){
  var rows = loaded
    ? [["Street:", "12 Bluebell Lane"], ["City, state:", "Bluebell"], ["Zip:", "00000"], ["Phone:", "555-0100"]]
    : [["Street:", ""], ["City, state:", ""], ["Zip:", ""], ["Phone:", ""]];
  return '<div class="wf-address">' + rows.map(function(c){
    return '<div><span class="k">' + c[0] + '</span> ' + esc(c[1]) + '</div>';
  }).join("") + '</div>';
}

export function wfChargeTableHTML(r, d){
  /* Check Out To New User clears the window, list included */
  var loaned = d.step === "receipt" ? [] : d.loaned;
  var rows = loaned.map(function(item){
    return '<tr><td>' + esc(item.title) + (item.special ? ' <b>(special due date)</b>' : '') + '</td>' +
      '<td class="mono">' + esc(item.barcode) + '</td><td>' + esc(item.due || standardDue()) + '</td>' +
      '<td></td><td></td><td>BOOK</td><td></td></tr>';
  });
  if (d.step === "hold") {
    var held = r.items[d.itemIndex];
    rows.push('<tr class="held"><td>' + esc(held.title) + '</td><td class="mono">' + esc(held.barcode) +
      '</td><td><b>ON HOLD</b></td><td></td><td></td><td>BOOK</td><td></td></tr>');
  }
  while (rows.length < 6) rows.push('<tr><td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>');
  return '<div class="wf-table-caption">List of checkouts: ' + loaned.length + '</div>' +
    '<div class="wf-table-wrap"><table class="wf-table">' +
    '<colgroup><col style="width:30%"><col style="width:15%"><col style="width:19%"><col style="width:9%"><col style="width:13%"><col style="width:8%"><col style="width:6%"></colgroup><thead><tr>' +
    '<th>Title</th><th>Item ID</th><th>Date Due</th><th>Billed</th><th>Amount Paid...</th><th>Type</th><th>Set...</th>' +
    '</tr></thead><tbody>' + rows.join("") + '</tbody></table></div>';
}


export function wfCalendarHTML(d){
  var target = specialTargetDue();
  var year = target.getFullYear(), month = target.getMonth();
  var first = new Date(year, month, 1);
  var startOffset = (first.getDay() + 6) % 7; /* Monday-first */
  var daysInMonth = new Date(year, month + 1, 0).getDate();
  var today = new Date(); today.setHours(0,0,0,0);
  var cells = [];
  for (var i = 0; i < startOffset; i++) cells.push('<td></td>');
  for (var d = 1; d <= daysInMonth; d++) {
    var date = new Date(year, month, d);
    var key = year + "-" + (month + 1) + "-" + d;
    var cls = (d.specialPicked === key ? "picked" : "") +
      (date.getTime() === today.getTime() ? " today" : "");
    cells.push('<td><button type="button" data-cal-day="' + key + '"' +
      (cls ? ' class="' + cls.trim() + '"' : '') +
      (date < today ? ' disabled' : '') +
      ' aria-label="' + esc(fmtDue(date)) + '">' + d + '</button></td>');
  }
  while (cells.length % 7) cells.push('<td></td>');
  var weeks = "";
  for (var w = 0; w < cells.length; w += 7)
    weeks += '<tr>' + cells.slice(w, w + 7).join("") + '</tr>';
  var monthName = target.toLocaleDateString("en-GB", { month:"long", year:"numeric" });
  return '<div class="wf-cal"><div class="wf-cal-head"><span>◂</span><span>' + esc(monthName) +
    '</span><span>▸</span></div><table><thead><tr>' +
    ["Mo","Tu","We","Th","Fr","Sa","Su"].map(function(x){ return '<th>' + x + '</th>'; }).join("") +
    '</tr></thead><tbody>' + weeks + '</tbody></table></div>';
}

export function wfDialogHTML(r, options, d){
  if (d.step === "special") {
    var pickedDate = d.specialPicked
      ? new Date(d.specialPicked.split("-")[0], d.specialPicked.split("-")[1] - 1, d.specialPicked.split("-")[2])
      : null;
    var scopes = [
      ["from-now-on", "From now on"],
      ["user-only", "For this user only"],
      ["checkout-only", "For this checkout only"]
    ];
    return '<div class="wf-modal-wrap"><div class="wf-dialog" role="dialog" aria-modal="true" aria-label="CheckOut : Enter Special Due Date">' +
      '<div class="wf-dialog-title">CheckOut : Enter Special Due Date<span class="x" aria-hidden="true">✕</span></div>' +
      '<div class="wf-dialog-body" style="display:block">' +
        '<div class="wf-fieldrow"><label for="wf-special-field">Special due date:</label>' +
          '<input class="wf-input" id="wf-special-field" type="text" readonly value="' +
            (pickedDate ? esc(fmtDue(pickedDate)) : "") + '" placeholder="— pick a date —" aria-label="Special due date">' +
          '<button class="wf-btn wf-iconbtn" type="button" title="Calendar gadget" aria-label="Calendar gadget">' +
            wfIcon("calendar") + '</button></div>' +
        wfCalendarHTML(d) +
        '<div class="wf-scope" role="radiogroup" aria-label="How widely the special due date applies">' +
          scopes.map(function(s){
            return '<label><input type="radio" name="wf-scope" value="' + s[0] + '"' +
              (d.specialScope === s[0] ? " checked" : "") + '>' + s[1] + '</label>';
          }).join("") + '</div>' +
      '</div>' +
      '<div class="wf-dialog-btns">' +
        '<button class="wf-btn" type="button" id="wf-special-ok">OK</button>' +
        '<button class="wf-btn" type="button" id="wf-special-cancel">Cancel</button>' +
      '</div></div></div>';
  }
  var isBlocked = d.step === "blocked";
  var title = isBlocked ? "User Blocked" : "Item on Hold";
  var held = r.items[d.itemIndex];
  var message = isBlocked
    ? '<b>' + esc(r.patron) + '</b> is blocked: the user privilege expired last month. ' +
      'Items cannot be checked out to this user until the privilege is renewed.'
    : '“<b>' + esc(held.title) + '</b>” is on hold for another user and cannot be checked out to ' +
      '<b>' + esc(r.patron) + '</b>. Trap the item for the hold, or check it out anyway.';
  var warnIcon = '<svg class="wf-dialog-icon" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M12 3L22 20H2z" fill="#ffc94d" stroke="#7a5200" stroke-width="1.6"/>' +
    '<path d="M12 9.5v5" stroke="#7a5200" stroke-width="2.4"/><circle cx="12" cy="17.2" r="1.4" fill="#7a5200"/></svg>';
  return '<div class="wf-modal-wrap"><div class="wf-dialog" role="dialog" aria-modal="true" aria-label="' + title + '">' +
    '<div class="wf-dialog-title">' + title + '<span class="x" aria-hidden="true">✕</span></div>' +
    '<div class="wf-dialog-body">' + warnIcon + '<div>' + message + '</div></div>' +
    '<div class="wf-dialog-btns">' + options.map(function(o, i){
      return '<button class="wf-btn" type="button" data-drill-option="' + i + '"' +
        (o.correct ? ' data-drill-target="1"' : '') + '>' + esc(o.label) + '</button>';
    }).join("") + '</div></div></div>';
}

export const WF_HELPERS: [string, string, string][] = [
  ["display",  "user",      "Display<br>User",       "Display User helper"],
  ["modify",   "modify",    "Modify<br>User",        "Modify User helper"],
  ["register", "newuser",   "Register<br>New User",  "Register New User helper"],
  ["renew",    "privilege", "Renew<br>Privilege",    "Renew Privilege helper"],
  ["pay",      "bills",     "Pay<br>Bills",          "Pay Bills helper"],
  ["special",  "calendar",  "Special<br>Due Date",   "Special Due Date helper"]
];
export function wfHelperRowHTML(step, item, d){
  var enabled = step !== "receipt";
  return '<div class="wf-toolbar" role="group" aria-label="Checkout helpers">' +
    WF_HELPERS.map(function(h){
      var isSpecial = h[0] === "special";
      return '<button class="wf-helper' + (isSpecial && d.specialArmed ? " armed" : "") +
        '" type="button" data-wf-helper="' + h[0] + '"' +
        (isSpecial ? ' id="wf-helper-special"' : '') +
        (isSpecial && step === "item" && item.special && !d.specialArmed ? ' data-drill-target="1"' : '') +
        (enabled ? '' : ' disabled') +
        ' title="' + h[3] + '" aria-label="' + h[3] + '">' +
        wfIcon(h[1]) + '<span>' + h[2] + '</span></button>';
    }).join("") + '</div>';
}

export function wfShellHTML(r, options, d){
  var step = d.step;
  if (step === "wizard") {
    return '<div class="wf" id="drill-system">' + wfTitlebarHTML("Circulation") +
      '<div class="wf-select-body">' +
        wfWizardListHTML("data-drill-wizard", null, "Checkout") +
        '<div class="wf-empty"><div><b>Select a wizard.</b><br>' +
          esc(r.patron) + ' is waiting with ' +
          r.items.map(function(i){ return '“' + esc(i.title) + '”'; }).join(" and ") + '.</div></div>' +
      '</div></div>';
  }
  var item = r.items[Math.min(d.itemIndex, r.items.length - 1)];
  var userLoaded = ["blocked","item","hold","special","complete"].indexOf(step) > -1;
  var userField = step === "card"
    ? '<div class="wf-fieldrow"><label for="drill-input">User ID:</label>' +
        '<input class="wf-input" id="drill-input" type="text" inputmode="numeric" autocomplete="off" ' +
        'placeholder="Scan user card" aria-label="User ID" data-drill-target="1">' +
        '<button class="wf-btn wf-iconbtn" type="button" id="wf-user-search" title="User Search helper" aria-label="User Search helper">' + wfIcon("search") + '</button></div>'
    : '<div class="wf-fieldrow"><label for="drill-user-input">User ID:</label>' +
        '<input class="wf-input" id="drill-user-input" type="text" disabled value="' +
        (userLoaded ? esc(r.cardBarcode) : "") + '" aria-label="User ID"></div>';
  var itemField;
  if (step === "item") {
    var needHelper = item.special && !d.specialArmed;
    itemField = '<div class="wf-fieldrow"><label for="drill-input">Item ID:</label>' +
      '<input class="wf-input" id="drill-input" type="text" inputmode="numeric" autocomplete="off" ' +
      'placeholder="Scan item" aria-label="Item ID"' + (needHelper ? '' : ' data-drill-target="1"') + '></div>';
  } else {
    var shownItem = (step === "hold" || step === "special") ? esc(item.barcode) : "";
    itemField = '<div class="wf-fieldrow"><label for="drill-item-input">Item ID:</label>' +
      '<input class="wf-input" id="drill-item-input" type="text" disabled value="' + shownItem + '" aria-label="Item ID"></div>';
  }
  var content = wfUserSummaryHTML(r, d) +
    '<div class="wf-groupbox"><span class="wf-legend">Identify user</span>' +
      '<div class="wf-identify"><div>' + userField + '</div>' + wfAddressHTML(userLoaded) + '</div></div>' +
    '<div class="wf-groupbox"><span class="wf-legend">Identify item</span>' +
      '<div class="wf-identify"><div>' + itemField + '</div>' +
      '<div class="wf-address"><div><span class="k">Title:</span> ' +
        (step === "hold" || step === "special" ? esc(item.title) : "") + '</div></div></div></div>' +
    wfChargeTableHTML(r, d);
  var dialog = (step === "blocked" || step === "hold" || step === "special") ? wfDialogHTML(r, options, d) : "";
  var footer =
    (step === "card"
      ? '<button class="wf-btn" type="button" id="drill-scan">Get User Information</button>'
      : '<button class="wf-btn" type="button" disabled>Get User Information</button>') +
    (step === "item"
      ? '<button class="wf-btn" type="button" id="drill-scan">Check Out Item To User</button>'
      : '<button class="wf-btn" type="button" disabled>Check Out Item To User</button>') +
    '<button class="wf-btn" type="button" id="wf-new-user"' +
      (step === "complete" ? ' data-drill-target="1"' : ' disabled') + '>Check Out To New User</button>' +
    '<button class="wf-btn" type="button" id="wf-close"' +
      (step !== "receipt" ? '' : ' disabled') + '>Close</button>';
  return '<div class="wf" id="drill-system">' + wfTitlebarHTML("Checkout") +
    wfHelperRowHTML(step, item, d) +
    '<div class="wf-content">' + content + '</div>' +
    '<div class="wf-footer">' + footer + '</div>' +
    dialog +
  '</div>';
}


