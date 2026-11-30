import { setCrumbs } from "../main.js";
import { idb } from "../store.js";
import { esc } from "../util.js";
import { CASES, HOURS, PLACES } from "../blackwood/cases.js";
import { applyAction, currentCase, leadStatus, newCampaign } from "../blackwood/campaign.js";

const SAVE = "blackwood-campaign";
const button = (type, title, id = "", attrs = "", accent = false) =>
  `<button type="button" class="btn ${accent ? "btn-accent" : ""}" data-action="${type}" data-id="${id}" ${attrs}>${esc(title)}</button>`;
const pressed = (value) => `aria-pressed="${value}"`;

function campus(state, file, place) {
  return `<section class="panel bw-campus" aria-labelledby="bw-campus-title">
    <h2 class="h3" id="bw-campus-title">Campus rounds</h2>
    <ol class="bw-hours" aria-label="Shift timeline">${HOURS.map((hour, index) =>
      `<li ${state.turn === index ? 'aria-current="step"' : ""} class="${index < state.turn ? "bw-elapsed" : ""}">${hour}</li>`).join("")}</ol>
    <p>Inspect any location for free. Pursuing a lead or waiting advances the clock by one hour.</p>
    <div class="bw-actions" role="group" aria-label="Campus locations">${Object.entries(PLACES).map(([id, label]) =>
      button("place", label, id, pressed(id === place), id === place)).join("")}</div>
    <h3 class="h4">${PLACES[place]}</h3>
    <ul class="bw-leads">${file.leads.filter((lead) => lead.at === place).map((lead) => {
      const status = leadStatus(state, lead);
      const hours = lead.hours.map((hour) => HOURS[hour]).join(", ");
      const prerequisites = file.leads.filter((entry) => [lead.needs].flat().includes(entry.id));
      return `<li><div><strong>${esc(lead.title)}</strong><small>${hours} · ${status}</small>
        ${prerequisites.length ? `<small>Prior lead required · ${esc(prerequisites.map((entry) => entry.title).join(" or "))}</small>` : ""}</div>
        ${status === "Available" ? button("lead", "Pursue", lead.id, `aria-label="Pursue ${esc(lead.title)}"`, true) : ""}</li>`;
    }).join("")}</ul>
    ${state.turn < HOURS.length ? button("wait", "Wait one hour") : '<p class="bw-deadline">Rounds have ended. File your report or restart the shift.</p>'}
  </section>`;
}

function report(state, file) {
  return `<section class="panel bw-report" aria-labelledby="bw-report-title">
    <h2 class="h3" id="bw-report-title">Evidence board</h2>
    <p>Choose a finding, pin two exhibits that prove it, and select a remedy you secured during your rounds.</p>
    <fieldset><legend>Finding</legend><div class="bw-options">${file.theories.map((entry) =>
      button("theory", entry.label, entry.id, pressed(entry.id === state.theory))).join("")}</div></fieldset>
    <fieldset><legend>Exhibits · ${state.evidence.length}/2 pinned</legend>
      ${state.clues.length ? `<ul class="bw-leads">${state.clues.map((id) => {
        const lead = file.leads.find((entry) => entry.id === id), pinned = state.evidence.includes(id);
        return `<li><div><strong>${esc(lead.title)}</strong><small>${esc(lead.note)}</small></div>
          ${button("evidence", pinned ? "Unpin" : "Pin", id, `${pressed(pinned)} aria-label="${pinned ? "Unpin" : "Pin"} ${esc(lead.title)}"`)}</li>`;
      }).join("")}</ul>` : "<p>Evidence appears here after you pursue a lead.</p>"}
    </fieldset>
    <fieldset><legend>Remedy</legend><div class="bw-options">${file.dispositions.map((entry) =>
      button("disposition", entry.label, entry.id, pressed(entry.id === state.disposition))).join("")}</div></fieldset>
    <div class="bw-actions">
      ${button("submit", "File report", "", state.theory && state.disposition && state.evidence.length === 2 ? "" : "disabled", true)}
      ${button("restart", "Restart shift")}
    </div>
  </section>`;
}

function archive(state) {
  return `<details class="panel bw-archive"><summary>Case archive · ${state.records.length} closed</summary>
    ${state.records.length ? `<ol>${[...state.records].reverse().map((record) => {
      const file = CASES.find((entry) => entry.id === record.caseId);
      const outcome = file.dispositions.find((entry) => entry.reward === record.reward);
      const finding = file.theories.find((entry) => entry.id === record.theory);
      const exhibits = file.leads.filter((entry) => record.evidence?.includes(entry.id));
      return `<li><strong>Term ${record.term} · ${esc(file.title)}</strong><small>${esc(outcome.label)} · ${record.turn} hours used · ${record.attempts} ${record.attempts === 1 ? "attempt" : "attempts"}</small>
        ${finding ? `<small>Finding · ${esc(finding.label)}</small>` : ""}
        ${exhibits.length ? `<small>Exhibits · ${esc(exhibits.map((entry) => entry.title).join(", "))}</small>` : ""}</li>`;
    }).join("")}</ol>` : "<p>Closed reports and their remedies will appear here.</p>"}</details>`;
}

export function render(view) {
  setCrumbs([["Books", "books"], ["Blackwood University", "books/free/blackwood"], ["Night Desk", ""]]);
  const root = document.createElement("div");
  root.className = "bw-world";
  root.textContent = "Opening the Night Desk…";
  view.append(root);

  let state, place = "quad", saving = false, message = "";
  const draw = () => {
    const file = currentCase(state);
    const archiveOpen = root.querySelector("details")?.open;
    const active = document.activeElement;
    const focus = root.contains(active) && active.dataset.action ? { ...active.dataset } : null;
    root.innerHTML = `<header class="bw-hero">
      <div><p class="eyebrow">Blackwood University · Campus investigations</p><h1>Night Desk</h1>
      <p class="bw-brief">Term ${state.term} · Case ${state.caseIndex + 1} of ${CASES.length} · ${HOURS[state.turn] || "Desk closed"}</p>
      <h2>${esc(file.title)}</h2><p>${esc(file.brief)}</p>
      <a href="#books/free/blackwood">Read the Blackwood series</a></div>
      <span class="bw-tower" aria-hidden="true"></span>
    </header>
    <p class="bw-message" role="status">${esc(message)}</p>
    ${state.result ? `<section class="panel bw-outcome" tabindex="-1">
      <h2 class="h3">${state.result.success ? "Case closed" : "Report returned"}</h2><p>${esc(state.result.text)}</p>
      ${!state.result.success ? button("retry", "Try the shift again", "", "", true) :
        state.caseIndex < CASES.length - 1 ? button("next", "Open the next case", "", "", true) :
          button("new-term", "Start another term", "", "", true)}
    </section>` : `<div class="bw-workspace">${campus(state, file, place)}${report(state, file)}</div>`}
    ${archive(state)}`;
    root.querySelector("details").open = !!archiveOpen;
    if (focus) {
      const matching = [...root.querySelectorAll("button")].find((entry) =>
        entry.dataset.action === focus.action && entry.dataset.id === focus.id && !entry.disabled);
      (matching || root.querySelector(".bw-outcome, [data-action='place'][aria-pressed='true']"))?.focus({ preventScroll: true });
    }
  };

  idb.get("kv", SAVE).then((record) => {
    state = record?.v ?? newCampaign();
    draw();
  }).catch(() => { root.textContent = "The Night Desk save could not be opened. Reload the page to try again."; });

  root.addEventListener("click", async (event) => {
    const control = event.target.closest("button[data-action]");
    if (!control || saving || !state) return;
    const { action, id } = control.dataset;
    message = "";
    if (action === "place") {
      place = id;
      draw();
      return;
    }
    if (action === "restart" && !window.confirm("Restart this shift? Your current leads and report will be cleared.")) return;
    saving = true;
    root.setAttribute("aria-busy", "true");
    try {
      const expected = state.revision;
      let stale = false;
      const updated = await idb.updateKv(SAVE, (saved) => {
        const prior = saved ?? newCampaign();
        if (prior.revision !== expected) {
          stale = true;
          return saved;
        }
        const next = applyAction(prior, { type: action, id });
        if (next === prior) return saved;
        return { ...next, revision: prior.revision + 1 };
      });
      state = updated ?? state;
      if (stale) message = "This shift changed in another tab. The latest report is now open.";
      if (!stale && state.revision > expected && ["next", "retry", "restart", "new-term"].includes(action)) place = "quad";
      if (state.revision === expected && action === "evidence") message = "Unpin an exhibit before adding another.";
    } catch {
      message = "The change could not be saved. Try again.";
    } finally {
      saving = false;
      root.removeAttribute("aria-busy");
      draw();
    }
  });
}
