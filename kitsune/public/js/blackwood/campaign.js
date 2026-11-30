import { CASES, HOURS } from "./cases.js";

export function newCampaign() {
  return { revision: 0, term: 1, caseIndex: 0, turn: 0, clues: [], theory: "", evidence: [], disposition: "", failed: 0, records: [], result: null };
}

export function currentCase(state) {
  return CASES[state.caseIndex];
}

export function leadStatus(state, lead) {
  if (state.clues.includes(lead.id)) return "Logged";
  if (lead.access && !state.records.some((record) => record.term === state.term && record.reward === lead.access)) return "Requires a favor from the previous case";
  if (state.turn > lead.hours.at(-1)) return "Window closed";
  if (!lead.hours.includes(state.turn)) return "Opens later";
  if (lead.needs && ![lead.needs].flat().some((entry) => state.clues.includes(entry))) return "Needs a prior lead";
  return "Available";
}

function resetShift(state, patch) {
  return { ...state, turn: 0, clues: [], theory: "", evidence: [], disposition: "", result: null, ...patch };
}

export function applyAction(state, { type, id }) {
  const file = currentCase(state);
  if (state.result) {
    if (type === "retry" && !state.result.success) return resetShift(state, { failed: state.failed + 1 });
    if (type === "next" && state.result.success && state.caseIndex < CASES.length - 1) {
      return resetShift(state, { caseIndex: state.caseIndex + 1, failed: 0 });
    }
    if (type === "new-term" && state.result.success && state.caseIndex === CASES.length - 1) {
      return resetShift(state, { term: state.term + 1, caseIndex: 0, failed: 0 });
    }
    return state;
  }

  switch (type) {
    case "restart":
      return resetShift(state, { failed: state.failed + 1 });
    case "lead": {
      const lead = file.leads.find((entry) => entry.id === id);
      if (!lead || leadStatus(state, lead) !== "Available") return state;
      return { ...state, turn: state.turn + 1, clues: [...state.clues, id] };
    }
    case "wait":
      return state.turn < HOURS.length ? { ...state, turn: state.turn + 1 } : state;
    case "theory":
      return file.theories.some((entry) => entry.id === id) ? { ...state, theory: id } : state;
    case "evidence":
      if (!state.clues.includes(id)) return state;
      if (state.evidence.includes(id)) return { ...state, evidence: state.evidence.filter((entry) => entry !== id) };
      return state.evidence.length < 2 ? { ...state, evidence: [...state.evidence, id] } : state;
    case "disposition":
      return file.dispositions.some((entry) => entry.id === id) ? { ...state, disposition: id } : state;
    case "submit": {
      const theory = file.theories.find((entry) => entry.id === state.theory);
      const disposition = file.dispositions.find((entry) => entry.id === state.disposition);
      if (!theory || !disposition || state.evidence.length !== 2) return state;
      if (!theory.proof?.every((entry) => state.evidence.includes(entry))) {
        return { ...state, result: { success: false, text: "The review board rejected the report. The two exhibits need to establish both what happened and what caused it." } };
      }
      if (![disposition.proof].flat().some((entry) => state.clues.includes(entry))) {
        return { ...state, result: { success: false, text: "The board accepted your finding, but the remedy was blocked. Secure a cooperating contact or authorization during the shift." } };
      }
      const record = { caseId: file.id, term: state.term, reward: disposition.reward, turn: state.turn, attempts: state.failed + 1, theory: theory.id, evidence: state.evidence };
      return { ...state, records: [...state.records, record], result: { success: true, text: disposition.result } };
    }
    default:
      return state;
  }
}
