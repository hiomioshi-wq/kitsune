import assert from "node:assert/strict";
import test from "node:test";
import { applyAction, currentCase, leadStatus, newCampaign } from "../public/js/blackwood/campaign.js";

function act(state, type, id) {
  const next = applyAction(state, { type, id });
  assert.notEqual(next, state, `${type} ${id ?? ""} at turn ${state.turn}`);
  return next;
}

function rounds(state, turns) {
  return turns.reduce((shift, id) => id ? act(shift, "lead", id) : act(shift, "wait"), state);
}

function fileReport(state, remedy, evidence = currentCase(state).theories[0].proof) {
  state = act(state, "theory", currentCase(state).theories[0].id);
  state = evidence.reduce((shift, id) => act(shift, "evidence", id), state);
  return act(act(state, "disposition", remedy), "submit");
}

test("office favors change later shifts and expire when a new term starts", () => {
  let state = rounds(newCampaign(), ["roll", "work-order", "cylinder", null, "exception"]);
  state = fileReport(state, "office");
  assert.equal(state.result.success, true);
  state = act(state, "next");
  state = rounds(state, ["appointment", "room-key", "copy", "register"]);
  state = fileReport(state, "override");
  assert.equal(state.result.success, true);
  state = act(state, "next");
  state = rounds(state, ["stamp", "lease-copy", "watches", "escrow"]);
  state = fileReport(state, "return");
  assert.equal(state.result.success, true);
  state = act(state, "new-term");
  assert.equal(state.term, 2);
  assert.equal(state.records.length, 3);
  state = fileReport(rounds(state, ["roll", "work-order", "runner", null, "cylinder", "bulletin"]), "press");
  state = act(state, "next");
  const { leads } = currentCase(state);
  assert.equal(leadStatus(state, leads.find(({ id }) => id === "appointment")), "Requires a favor from the previous case");
  assert.equal(leadStatus(state, leads.find(({ id }) => id === "tip")), "Available");
  state = rounds(state, ["tip", null, "copy", "register", "messengers"]);
  assert.equal(fileReport(state, "runners").result.success, true);
});

test("the student route closes all three cases without shortcuts", () => {
  let state = fileReport(rounds(newCampaign(), ["roll", "work-order", "runner", null, "cylinder", "bulletin"]), "press");
  state = rounds(act(state, "next"), ["copy", "room-key", null, "register", "messengers"]);
  state = fileReport(state, "runners");
  state = rounds(act(state, "next"), ["watches", "lease-copy", null, "escrow", "trust"]);
  state = fileReport(state, "trust");
  assert.equal(state.result.success, true);
  assert.deepEqual(state.records.map(({ reward }) => reward), ["press", "runners", "trustee"]);
});

test("windows, prerequisites, evidence and authorizations determine whether a report closes", () => {
  let state = rounds(newCampaign(), ["roll", null]);
  assert.equal(applyAction(state, { type: "lead", id: "cylinder" }), state);
  state = rounds(state, ["runner", "work-order", "cylinder", "bulletin"]);
  assert.equal(applyAction(state, { type: "wait" }), state);
  assert.equal(applyAction(state, { type: "lead", id: "exception" }), state);
  const unsupported = fileReport(state, "press", ["roll", "runner"]);
  const unauthorized = fileReport(state, "office");
  assert.equal(unsupported.result.success, false);
  assert.equal(unauthorized.result.success, false);
  assert.notEqual(unsupported.result.text, unauthorized.result.text);
  state = act(unauthorized, "retry");
  assert.deepEqual(state.clues, []);
  assert.deepEqual(state.evidence, []);
  assert.equal(state.turn, 0);
  assert.equal(state.failed, 1);
  assert.equal(state.records.length, 0);
  assert.equal(act(state, "restart").failed, 2);
});
