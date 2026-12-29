// Automated test suite for Kitsune Omni Pro v6 (113 local models, zero external deps).
// Run with: node tools/test-omni.mjs

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const PUBLIC = path.resolve("public");
const unexpected404s = [];

globalThis.fetch = async (url) => {
  const p = path.join(PUBLIC, String(url).replace(/^\/+/, ""));
  if (!fs.existsSync(p)) {
    unexpected404s.push(String(url));
    return {
      ok: false,
      status: 404,
      url,
      async arrayBuffer() { throw new Error(`404 ${url}`); },
      async json() { throw new Error(`404 ${url}`); },
      async text() { throw new Error(`404 ${url}`); },
    };
  }
  const buf = fs.readFileSync(p);
  return {
    ok: true,
    status: 200,
    url,
    async arrayBuffer() { return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength); },
    async json() { return JSON.parse(buf.toString("utf8")); },
    async text() { return buf.toString("utf8"); },
  };
};

const omniMod = await import("../public/js/kitsune-omni.js");

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`  [PASS] ${name}`);
}

console.log("=== Kitsune Omni Pro v6 Test Suite ===");

await test("omniWarmup & omniStats", async () => {
  const warm = await omniMod.omniWarmup();
  assert.equal(warm.ready, true);
  assert.equal(warm.proRouter, true);
  assert.equal(warm.stats.version, "kitsune-omni-pro-v6");
  assert.ok(warm.stats.totalRegisteredModels >= 113, `expected >= 113 models, got ${warm.stats.totalRegisteredModels}`);
});

await test("KOM2 router accuracy (12/12)", async () => {
  const cases = [
    ["who is odo finch", "chat"],
    ["draw a cozy red fox lantern", "image"],
    ["generate a high quality hd detailed sakura shrine", "image_pro"],
    ["make a short click sound effect", "audio"],
    ["generate a rich realistic rain ambient audio", "audio_pro"],
    ["play a cozy lantern melody", "music"],
    ["create a warm autumn color palette", "palette"],
    ["sunset twilight gradient", "gradient"],
    ["rainy night cafe ambient sound mix", "ambient"],
    ["recommend a cozy mystery book", "recommend"],
    ["analyze the mood and genre of this story", "analyze"],
    ["create a full cozy rainy fox shrine scene with music and image", "scene"],
  ];
  for (const [prompt, expected] of cases) {
    const [top] = await omniMod.routePrompt(prompt, 1);
    assert.equal(top.route, expected, `"${prompt}" routed to ${top.route}, expected ${expected}`);
  }
});

await test("splitCompoundPrompt trims commas & handles semicolons", () => {
  assert.deepEqual(
    omniMod.splitCompoundPrompt("draw a cat, play a cozy melody, and recommend a book"),
    ["draw a cat", "play a cozy melody", "recommend a book"]
  );
  assert.deepEqual(
    omniMod.splitCompoundPrompt("sunset gradient; warm autumn palette"),
    ["sunset gradient", "warm autumn palette"]
  );
});

await test("pickBestLLM routes short vs complex literary prompts", async () => {
  assert.equal(await omniMod.pickBestLLM("hi fox"), "kitsune-100k");
  assert.equal(
    await omniMod.pickBestLLM("philosophical meditation on melancholy autumnal impermanence and labyrinthine architecture"),
    "kitsune-5m"
  );
});

await test("omniPlan returns actionable pipeline", async () => {
  const plan = await omniMod.omniPlan("fact check medical claim carefully with academic citations");
  assert.equal(plan.version, "kitsune-omni-pro-v6");
  assert.ok(Array.isArray(plan.pipeline) && plan.pipeline.length >= 4);
  assert.ok(plan.budget.maxTokens >= 64);
  assert.ok(plan.weights.verify >= 0 && plan.weights.verify <= 1);
});

await test("omni() forced route & compound execution", async () => {
  const forced = await omniMod.omni("cozy lantern", { route: "plan" });
  assert.equal(forced.forcedRoute, true);
  assert.equal(forced.route, "plan");
  assert.ok(forced.elapsedMs >= 0);

  const multi = await omniMod.omni("draw a fox and play a cozy melody", { candidates: 1, maxTokens: 16 });
  assert.equal(multi.multiIntent, true);
  assert.ok(multi.summary.includes("image") && multi.summary.includes("music"));
});

await test("omniDeepAnalyze unifies core + packs 2/3/4", async () => {
  const d = await omniMod.omniDeepAnalyze("cozy rainy lantern-lit Japanese tea shop mystery");
  assert.ok(d.sentiment?.label);
  assert.ok(d.intelligence?.queryIntent?.label);
  assert.ok(d.narrative?.plotArc?.label);
  assert.ok(d.direction?.cameraAngle?.label);
  assert.ok(d.direction?.sceneScore);
  assert.ok(d.direction?.paletteTemp);
});

await test("omniCreate produces verified multimodal bundle", async () => {
  const c = await omniMod.omniCreate("cozy rainy fox shrine lantern", { candidates: 1, maxTokens: 16 });
  assert.equal(c.model, "kitsune-omni-pro-v6");
  assert.equal(c.image.width, 32);
  assert.equal(c.audio.samples.length, 4000);
  assert.ok(c.wavBytes.byteLength > 44);
  assert.equal(c.melody.notes.length, 16);
  assert.ok(c.direction?.lighting?.label);
  assert.ok(c.verification?.llmModelUsed);
});

await test("omniSelfTest passes 7/7", async () => {
  const st = await omniMod.omniSelfTest();
  assert.equal(st.ok, true, JSON.stringify(st.checks.filter((c) => !c.ok)));
  assert.equal(st.passed, st.total);
});

await test("zero unexpected 404s across all models", () => {
  assert.deepEqual(unexpected404s, []);
});

console.log(`\nALL ${passed}/${passed} TESTS PASSED (0 unexpected 404s)`);
