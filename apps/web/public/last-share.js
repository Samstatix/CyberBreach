"use strict";
const records = [
  ["Identity","14:01 Dhaka","S2 · staff · Mira signed in"],
  ["Storage","08:04 UTC","F17 · Mira created a guest link"],
  ["Gateway","08:05 UTC","F17 · S8 · external · denied · 0 B"],
  ["Gateway","14:06 Dhaka","F17 · S2 · internal · download complete · 2 MB"],
  ["Identity","14:07 Dhaka","S9 · external · guest link accepted"],
  ["Gateway","08:09 UTC","F71 · S8 · external · download complete · 2 MB"],
  ["Gateway","14:11 Dhaka","F17 · S9 · external · download complete · 2 MB"],
  ["Storage","08:13 UTC","F17 · Mira revoked the link"]
];
const tasks = [
  ["When was the first successful external download of F17 (UTC)?",["08:05","08:06","08:09","08:11"],"08:11","E07 occurred at 14:11 in Dhaka, or 08:11 UTC."],
  ["Which session downloaded it externally?",["S2","S9","S8"],"S9","S9 appears on the completed external transfer of F17."],
  ["Which Identity record establishes that session’s access?",["E01","E02","E05","E07"],"E05","E05 ties S9 to guest access."],
  ["Which record proves that bytes were transferred to that guest?",["E03","E04","E06","E07"],"E07","E03 was denied, E04 was internal and E06 concerns F71."],
  ["What can you conclude?",["Mira intended to leak F17","A guest downloaded F17","Revocation erased all copies"],"A guest downloaded F17","The records establish a transfer. They leave intent and the fate of the copy unknown."]
];
const source = document.querySelector("#source");
const events = document.querySelector("#events");
const report = document.querySelector("#report");
const result = report.querySelector("output");
function render() {
  events.replaceChildren();
  records.forEach(([system,time,message], index) => {
    if (source.selectedIndex && system !== source.value) return;
    const row = document.createElement("article");
    const meta = document.createElement("small");
    meta.textContent = "E0" + (index+1) + " · " + system + " · " + time;
    row.append(meta,document.createElement("br"),message);
    events.append(row);
  });
}
source.onchange = render;
render();
const fields = tasks.map(([prompt, choices],index) => {
  const label = document.createElement("label");
  const field = document.createElement("select");
  field.required = true;
  field.add(new Option("Choose a finding",""));
  choices.forEach(choice => field.add(new Option(choice,choice)));
  label.append((index+1)+". "+prompt,field);
  document.querySelector("#questions").append(label);
  return field;
});
const handoff = document.querySelector("#handoff");
const action = document.querySelector("#action");
const feedback = document.querySelector("#feedback");
const download = document.querySelector("#download");
function clearHandoff() {
  resetTickets();
  handoff.hidden = true;
  action.selectedIndex = 0;
  feedback.textContent = "";
  download.hidden = true;
  download.removeAttribute("href");
}
action.onchange = () => {
  resetTickets();
  download.hidden = true;
  download.removeAttribute("href");
  if (action.value === "scope") {
    feedback.textContent = "Ready to hand over. Continue in the shift inbox below.";
    const summary = [
      "CyberBreach / Last Share / Simulated shift report",
      ...tasks.map(([prompt], i) => prompt + " " + fields[i].value),
      "Timeline (14 June, UTC)",
      "08:04 E02 Guest link created for F17.",
      "08:07 E05 Guest session S9 accepted the link.",
      "08:11 E07 External download completed (2 MB).",
      "08:13 E08 Link revoked.",
      "Unknown: guest identity, intent and whether copies remain.",
      "Next shift: preserve logs, review other transfers and confirm sharing authorization with the file owner."
    ].join("\n");
    download.href = "data:text/plain;charset=utf-8," + encodeURIComponent(summary);
    download.hidden = false;
    baseReport = download.href;
    advanceShift();
  } else {
    feedback.textContent = action.value === "close"
      ? "Revocation cannot recall a downloaded copy. Consider what remains unknown."
      : action.value === "blame" ? "Creating a guest link does not establish intent." : "";
  }
  saveShift();
};
report.onchange = () => { result.textContent = ""; clearHandoff(); saveShift(); };
report.onreset = () => {
  clearHandoff();
  fields.forEach(f => { f.selectedIndex = 0; });
  saveShift();
  source.selectedIndex = 0;
  render();
  result.textContent = "";
};
report.onsubmit = event => {
  event.preventDefault();
  if (completed > 0) return;
  const misses = fields.flatMap((field,i) => field.value === tasks[i][2] ? [] : [i+1]);
  clearHandoff();
  saveShift();
  handoff.hidden = misses.length > 0;
  result.textContent = misses.length
    ? (tasks.length-misses.length)+"/"+tasks.length+" correct. Revisit questions "+misses.join(", ")+"."
    : "Case solved · "+tasks.map(task => task[3]).join(" ");
};

const followups = [
  {
    title: "102 · Scope review",
    message: "Shift lead · The client asks whether E06 proves a second external download of F17. Check the file ID before updating the incident count.",
    answers: ["Count two transfers of F17", "Keep one confirmed transfer of F17", "Remove both transfers"],
    correct: 1,
    hint: "E06 and E07 have the same byte count. Compare their file IDs.",
    finding: "E06 concerns F71. Only E07 confirms an external F17 download in this evidence set."
  },
  {
    title: "103 · Client update",
    message: "Client liaison · The owner confirms that sharing was approved for one vendor. There is no record linking the guest session to that vendor. Which update can we send?",
    answers: ["The approved vendor received F17", "The guest was unauthorized", "Download confirmed. Recipient identity remains unverified."],
    correct: 2,
    hint: "Approval tells you who was allowed to receive the file. What identifies the actual guest?",
    finding: "The guest identity is unresolved. Request recipient verification from the owner before attributing the transfer."
  }, {
    title: "201 · Match the receipt",
    message: "15 June · Vendor desk supplied two receipts from 14 June. R41 lists F17 at 08:06 UTC, session S2. R42 lists F17 at 08:11 UTC, session S9, account V18. Which receipt matches E07?",
    answers: ["R42", "R41", "Both receipts"],
    correct: 0,
    hint: "Compare session and time as well as file ID. E07 uses Dhaka time.",
    finding: "R42 matches E07 by file, session and UTC time. The vendor identifies the account as V18."
  }, {
    title: "202 · Check authorization",
    message: "15 June · Access review supplied the F17 approval register. V18 was approved from 08:15 UTC on 14 June. V19 was approved from 07:00 UTC. Both accounts belong to the same vendor. Approval applies only to the named account. How should we classify the transfer?",
    answers: ["Covered by V19’s approval", "Covered by the later V18 approval", "Outside V18’s approval window"],
    correct: 2,
    hint: "Compare the R42 timestamp with the start time for that specific account.",
    finding: "The 08:11 transfer preceded V18’s approval by four minutes. V19’s approval does not cover V18."
  }, {
    title: "203 · Escalation memo",
    message: "15 June · The vendor says three operators share V18. Your lead needs an escalation memo explaining the timing discrepancy. Which statement is supported?",
    answers: ["A named operator deliberately took the file.", "Escalate the early transfer with E07, R42 and the register. Operator and intent remain unknown.", "Close the case because V18 is approved today."],
    correct: 1,
    hint: "Separate account attribution from personal identity. Include the evidence for the timing exception.",
    finding: "Escalate the approval gap with E07, R42 and the register. Request operator records. Individual identity and intent remain unresolved."
  }
];
const total = followups.length + 1;
const inbox = document.querySelector("#inbox");
const tickets = document.querySelector("#tickets");
const key = "cyberbreach.last-share.shift.v1";
let completed = 0;
function refreshShift() {
  const queue = document.querySelector("#queue");
  queue.replaceChildren();
  document.querySelector("#progress").textContent = (completed < 3 ? "14 June · Investigation" : "15 June · Access review") + " · " + completed + "/" + total + " tickets complete";
  ["101 · Investigation", ...followups.map(t => t.title)].forEach((title,i) => {
    const item = document.createElement("span");
    item.className = i < completed ? "done" : i === completed ? "active" : "";
    item.textContent = title + (i < completed ? " ✓" : i === completed ? " · Open" : " · Locked");
    queue.append(item);
  });
  inbox.hidden = completed === 0;
  document.querySelector("#summary").textContent = completed === total
    ? "Both shifts complete. Download the updated report above for your evidence trail and escalation memo."
    : completed === 3 ? "First shift complete. Continue with the vendor receipts in ticket 201." : "";
  if (completed) {
    const notes = followups.slice(0,completed-1).map(t => t.title + " — " + t.finding);
    download.href = baseReport + encodeURIComponent("\n\nShift inbox · " + completed + "/" + total + " complete\n" + notes.join("\n"));
  }
}
function resetTickets() {
  completed = 0;
  tickets.replaceChildren();
  refreshShift();
}
function advanceShift() {
  completed++;
  refreshShift();
  const ticket = followups[completed-1];
  if (!ticket) return;
  const row = document.createElement("article");
  const heading = document.createElement("h2");
  heading.textContent = ticket.title;
  const message = document.createElement("p");
  message.textContent = ticket.message;
  const note = document.createElement("output");
  note.setAttribute("aria-live","polite");
  row.append(heading,message);
  const buttons = ticket.answers.map((answer,i) => {
    const button = document.createElement("button");
    button.textContent = answer;
    button.onclick = () => {
      if (i !== ticket.correct) {
        note.textContent = ticket.hint;
        return;
      }
      buttons.forEach(b => { b.disabled = true; });
      note.textContent = ticket.finding;
      advanceShift();
      saveShift();
    };
    row.append(button);
    return button;
  });
  row.append(note);
  tickets.append(row);
}
let baseReport = "";
let restoring = false;
function saveShift() {
  if (restoring) return;
  try {
    localStorage.setItem(key,JSON.stringify({answers:fields.map(f=>f.selectedIndex),completed}));
  } catch {
    document.querySelector("#storage").textContent = "Storage unavailable. Progress lasts for this page only.";
  }
}
function restoreShift() {
  refreshShift();
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (!Array.isArray(saved?.answers)) return;
    fields.forEach((field,i) => {
      const n = saved.answers[i];
      if (Number.isInteger(n) && n >= 0 && n <= tasks[i][1].length) field.selectedIndex = n;
    });
    if (!Number.isInteger(saved.completed) || saved.completed < 1 || saved.completed > total || !fields.every((f,i)=>f.value===tasks[i][2])) return;
    restoring = true;
    report.requestSubmit();
    action.value = "scope";
    action.onchange();
    for (let i=1; i<saved.completed; i++) tickets.lastElementChild.querySelectorAll("button")[followups[i-1].correct].click();
  } catch {
    document.querySelector("#storage").textContent = "Could not restore this shift. You can still practise here.";
  } finally {
    restoring = false;
  }
}
restoreShift();
