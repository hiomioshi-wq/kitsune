export const MOODS = ["tide", "night", "dawn", "copper", "moss", "violet"];
const key = (value) => typeof value === "string" && /^[a-z][a-z0-9-]{0,63}$/.test(value);
const record = (value) => value && typeof value === "object" && !Array.isArray(value);
const words = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
const fail = (message) => { throw new Error(message); };
const owns = (object, id) => Object.hasOwn(object, id);

function flags(value, label) {
  if (!record(value) || Object.keys(value).length > 32 || Object.entries(value).some(([id, flag]) => !key(id) || typeof flag !== "boolean")) {
    fail(`${label} must contain up to 32 named true or false flags.`);
  }
}

export function validateNovel(novel) {
  if (!record(novel) || novel.version !== 1 || !words(novel.title, 100) || !words(novel.description, 400)) {
    fail("Provide version 1, a title and a description.");
  }
  const { scenes, start } = novel;
  if (!record(scenes) || Object.keys(scenes).length > 150 || !key(start) || !owns(scenes, start)) fail("Provide a valid start scene and up to 150 scenes.");
  if (novel.author !== undefined && !words(novel.author, 80)) fail("Keep the author name between 1 and 80 characters.");
  if (novel.genre !== undefined && !words(novel.genre, 60)) fail("Keep the genre between 1 and 60 characters.");
  const endings = new Set();
  for (const [id, scene] of Object.entries(scenes)) {
    if (!key(id) || !record(scene) || !words(scene.title, 100) || !MOODS.includes(scene.mood)) fail(`Scene "${id}" needs a valid ID, title and mood.`);
    if (!Array.isArray(scene.beats) || !scene.beats.length || scene.beats.length > 40 || scene.beats.some((beat) =>
      !words(beat, 1200) && !(Array.isArray(beat) && beat.length === 2 && words(beat[0], 60) && words(beat[1], 1200)))) fail(`Scene "${id}" needs 1 to 40 narration or dialogue beats.`);
    const exits = [scene.next, scene.choices, scene.ending].filter((value) => value !== undefined);
    if (exits.length !== 1) fail(`Scene "${id}" needs exactly one of next, choices or ending.`);
    if (scene.next !== undefined && (!key(scene.next) || !owns(scenes, scene.next))) fail(`Scene "${id}" has a missing destination.`);
    if (scene.ending !== undefined) {
      if (!words(scene.ending, 100) || endings.has(scene.ending)) fail(`Scene "${id}" needs a distinct ending title.`);
      endings.add(scene.ending);
    }
    if (scene.choices !== undefined) {
      if (!Array.isArray(scene.choices) || !scene.choices.length || scene.choices.length > 8) fail(`Scene "${id}" needs 1 to 8 choices.`);
      for (const choice of scene.choices) {
        if (!record(choice) || !words(choice.label, 200) || !key(choice.to) || !owns(scenes, choice.to)) fail(`Scene "${id}" has a choice with a missing label or destination.`);
        if (choice.when !== undefined) flags(choice.when, "Choice conditions");
        if (choice.set !== undefined) flags(choice.set, "Choice effects");
      }
      if (!scene.choices.some((choice) => !Object.keys(choice.when ?? {}).length)) fail(`Include an unconditional choice in "${id}".`);
    }
  }
  // Explore actual flag states so a route blocked by its own conditions is reported.
  const seen = new Set(), reachable = new Set(), pending = [opening(novel)];
  for (let i = 0; i < pending.length; i++) {
    const position = pending[i];
    const state = JSON.stringify([position.id, Object.keys(position.flags).filter((id) => position.flags[id]).sort()]);
    if (seen.has(state)) continue;
    seen.add(state);
    if (seen.size > 10000) fail("The story has too many combinations of flags to validate. Simplify the branching.");
    reachable.add(position.id);
    const scene = scenes[position.id];
    if (scene.next) pending.push({ ...position, id: scene.next });
    for (const choice of availableChoices(scene, position)) pending.push({ id: choice.to, flags: { ...position.flags, ...choice.set } });
  }
  const missing = Object.keys(scenes).filter((id) => !reachable.has(id));
  if (missing.length) fail(`Unreachable scenes: ${missing.join(", ")}.`);
  if (!endings.size) fail("Give the story at least one ending.");
  return novel;
}

export const opening = (novel) => ({ id: novel.start, beat: 0, flags: {} });
export const availableChoices = (scene, position) => (scene.choices ?? []).filter((choice) =>
  Object.entries(choice.when ?? {}).every(([flag, value]) => (position.flags[flag] === true) === value));

export function advance(novel, position, choiceIndex) {
  const scene = novel.scenes[position.id];
  if (position.beat < scene.beats.length - 1) {
    return choiceIndex === undefined ? { ...position, beat: position.beat + 1 } : null;
  }
  if (choiceIndex === undefined && scene.next) return { ...position, id: scene.next, beat: 0 };
  const choice = availableChoices(scene, position)[choiceIndex];
  return choice ? { id: choice.to, beat: 0, flags: { ...position.flags, ...choice.set } } : null;
}

export const endingCount = (novel) => Object.values(novel.scenes).filter((scene) => scene.ending).length;
export const validPosition = (novel, position) => record(position) && typeof position.id === "string" &&
  owns(novel.scenes, position.id) && Number.isInteger(position.beat) && position.beat >= 0 &&
  position.beat < novel.scenes[position.id].beats.length && record(position.flags) &&
  Object.entries(position.flags).every(([id, value]) => key(id) && typeof value === "boolean");
