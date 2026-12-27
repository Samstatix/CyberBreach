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
  handoff.hidden = true;
  action.selectedIndex = 0;
  feedback.textContent = "";
  download.hidden = true;
  download.removeAttribute("href");
}
action.onchange = () => {
  download.hidden = true;
  download.removeAttribute("href");
  if (action.value === "scope") {
    feedback.textContent = "Ready to hand over. Preserve the original records and check for other transfers.";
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
  } else {
    feedback.textContent = action.value === "close"
      ? "Revocation cannot recall a downloaded copy. Consider what remains unknown."
      : action.value === "blame" ? "Creating a guest link does not establish intent." : "";
  }
};
report.onchange = () => { result.textContent = ""; clearHandoff(); };
report.onreset = () => {
  clearHandoff();
  source.selectedIndex = 0;
  render();
  result.textContent = "";
};
report.onsubmit = event => {
  event.preventDefault();
  const misses = fields.flatMap((field,i) => field.value === tasks[i][2] ? [] : [i+1]);
  clearHandoff();
  handoff.hidden = misses.length > 0;
  result.textContent = misses.length
    ? (tasks.length-misses.length)+"/"+tasks.length+" correct. Revisit questions "+misses.join(", ")+"."
    : "Case solved · "+tasks.map(task => task[3]).join(" ");
};
