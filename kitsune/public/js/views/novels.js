import { $, esc, ls, uid, confirmBox } from "../util.js";
import { setCrumbs } from "../main.js";
import { isKids } from "../profiles.js";
import { endingCount, MOODS, validateNovel, validPosition } from "../novels/engine.js";
import { ORIGINAL_NOVELS } from "../novels/originals.js";
import { mountPlayer, readNovelSave } from "../novels/player.js";

const DRAFTS = "novels:drafts";
const readDrafts = () => ls.get(DRAFTS, {}) ?? {};
const json = (data) => JSON.stringify(data, null, 2);
const saveDrafts = (drafts) => {
  ls.set(DRAFTS, drafts);
  return JSON.stringify(readDrafts()) === JSON.stringify(drafts);
};

const TEMPLATE = {
  version: 1, title: "A Door at Midnight", author: "Your name",
  description: "Someone has slipped a key beneath your door.", genre: "Mystery",
  start: "hallway", scenes: {
    hallway: { title: "The Hallway", mood: "night", beats: ["A brass key skids across the floor.", ["Voice", "Don't open it until you hear the bell."]], choices: [
      { label: "Pick up the key.", to: "landing", set: { key: true } },
      { label: "Leave the key where it is.", to: "landing" },
    ] },
    landing: { title: "The Landing", mood: "copper", beats: ["The bell rings in the flat across the hall."], choices: [
      { label: "Try the lock.", to: "door", when: { key: true } },
      { label: "Knock.", to: "bell" },
    ] },
    door: { title: "An Open Door", mood: "dawn", beats: ["The door opens onto your childhood garden."], ending: "The Garden" },
    bell: { title: "A Visitor", mood: "moss", beats: ["On the other side, someone sets out a second cup."], ending: "Tea at Midnight" },
  },
};

function shelf(view, drafts) {
  const cards = Object.entries(ORIGINAL_NOVELS).map(([id, novel]) => {
    const save = readNovelSave(id), resumed = validPosition(novel, save.current?.position);
    const count = Object.values(novel.scenes).filter((scene) => scene.ending && Array.isArray(save.endings) && save.endings.includes(scene.ending)).length;
    return `<article class="vn-card">
      <a class="vn-cover" href="#novels/${id}" data-mood="${novel.scenes[novel.start].mood}">
        <span class="vn-scenery" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="vn-cover-copy"><span class="vn-kicker">${esc(novel.genre)}</span><strong>${esc(novel.title)}</strong></span>
      </a>
      <div class="vn-card-detail"><p>${esc(novel.description)}</p><footer>
        <span>${resumed ? `${count} / ${endingCount(novel)} endings` : `${endingCount(novel)} endings`}</span>
        <a href="#novels/${id}" class="btn btn-sm" aria-label="${resumed ? "Continue" : "Play"} ${esc(novel.title)}">${resumed ? "Continue" : "Play"} →</a>
      </footer></div>
    </article>`;
  }).join("");
  const personal = Object.entries(drafts).sort(([, a], [, b]) => b.updated - a.updated);
  view.innerHTML = `<div class="vn-library">
    <header class="vn-library-head"><div><p class="eyebrow">Kitsune Originals</p><h1>Visual novels</h1><p>Make a choice, see where it leads, and return for the routes you missed.</p></div>
      ${isKids() ? "" : '<a href="#novels/studio" class="btn btn-accent">Story studio</a>'}
    </header>
    <div class="vn-grid">${cards}</div>
    ${isKids() ? "" : '<aside class="vn-related"><div><h2>Blackwood University</h2><p>Follow leads, gather evidence, and file your report before the campus shift ends.</p></div><a class="btn" href="#blackwood">Play Night Desk →</a></aside>'}
    ${personal.length ? `<section class="vn-personal"><h2>Your stories</h2><ul>${personal.map(([id, draft]) =>
      `<li><strong>${esc(draft.novel.title)}</strong><a class="btn btn-sm" href="#novels/studio/${esc(id)}">Edit</a><a class="btn btn-sm" href="#novels/${esc(id)}">${validPosition(draft.novel, readNovelSave(id).current?.position) ? "Continue" : "Play"}</a></li>`).join("")}</ul></section>` : ""}
  </div>`;
}

function studio(view, id, draft) {
  const source = json(draft?.novel || TEMPLATE);
  let stopPreview;
  let active = true;
  view.innerHTML = `<section class="vn-studio"><div class="page-head"><div>
    <a href="#novels">← Visual novels</a><h1 class="h1">Story studio</h1><p class="lede">Write scenes, connect choices, and playtest every route from the opening.</p></div>
    ${draft ? '<a href="#novels/studio" class="btn">New story</a>' : ""}</div>
    <div class="vn-workbench"><div class="vn-editor">
      <label for="vn-source">Story JSON</label><textarea id="vn-source" class="field" spellcheck="false"></textarea>
      <div class="vn-studio-actions">
        <label class="btn vn-upload">Import JSON<input type="file" accept=".json,application/json" aria-label="Import story JSON"></label>
        <button class="btn" type="button" data-action="export">Export</button>
        <button class="btn" type="button" data-action="check">Validate</button>
        <button class="btn" type="button" data-action="preview">Playtest</button>
        <button class="btn btn-accent" type="button" data-action="save">Save story</button>
      </div>
      <p class="vn-studio-status" role="status"></p>
    </div><aside class="vn-guide">
      <h2>Scene outline</h2><div class="vn-outline"></div>
      <details><summary>Story format</summary>
        <p>Set <code>start</code> to the first scene ID. A beat is a paragraph in quotes or a dialogue pair like <code>["Name", "Line"]</code>.</p>
        <p>End each scene with <code>next</code>, <code>choices</code>, or an <code>ending</code> title. Each choice has a <code>label</code> and a <code>to</code> scene ID. Use <code>set</code> to change flags and <code>when</code> to show choices only when flags match. Flags start false. Keep one choice available without conditions.</p>
        <p>Scene moods: ${MOODS.join(", ")}.</p>
      </details>
      ${draft ? '<button class="btn btn-sm" type="button" data-action="delete">Delete story</button>' : ""}
    </aside></div></section><div class="vn-preview" hidden></div>`;
  const editor = $(".vn-studio", view), input = $("#vn-source", view), outline = $(".vn-outline", view);
  const preview = $(".vn-preview", view), status = $(".vn-studio-status", view);
  input.value = source;
  function tell(message, error = false) {
    status.textContent = message;
    status.classList.toggle("err", error);
  }
  function updateOutline() {
    let novel;
    try { novel = JSON.parse(input.value); } catch { novel = null; }
    const scenes = Object.entries(novel?.scenes || {}).slice(0, 150).filter(([, scene]) => scene && typeof scene === "object");
    outline.innerHTML = scenes.length ? `<ol>${scenes.map(([key, scene]) => {
      const exits = scene.ending ? `Ending · ${scene.ending}` : scene.next ? `→ ${scene.next}` :
        Array.isArray(scene.choices) ? scene.choices.map((choice) => choice?.to).filter(Boolean).join(", ") : "";
      return `<li><button type="button" data-scene="${esc(key)}"><strong>${esc(scene.title || key)}</strong><small>${esc(key === novel.start ? "Opening · " + exits : exits)}</small></button></li>`;
    }).join("")}</ol>` : '<p class="muted">Scenes appear here when the source is valid JSON.</p>';
  }
  outline.onclick = (event) => {
    const button = event.target.closest("[data-scene]");
    if (!button) return;
    const marker = JSON.stringify(button.dataset.scene);
    const index = input.value.indexOf(marker, input.value.indexOf('"scenes"'));
    if (index < 0) return;
    input.focus();
    input.setSelectionRange(index, index + marker.length);
  };
  let outlineTimer;
  input.oninput = () => {
    tell("");
    clearTimeout(outlineTimer);
    outlineTimer = setTimeout(updateOutline, 180);
  };
  $("input[type=file]", editor).onchange = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    try {
      if (file.size > 1000000) throw new Error("Choose a JSON file smaller than 1 MB.");
      const imported = validateNovel(JSON.parse(await file.text()));
      if (!active) return;
      input.value = json(imported);
      updateOutline();
      tell(draft ? "Imported into the editor. Save to replace this story." : "Imported into the editor. Save to add it to your stories.");
    } catch (error) { tell(error.message, true); }
  };
  editor.onclick = async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    try {
      if (button.dataset.action === "delete") {
        if (!await confirmBox("Delete this story?", "This removes the story and its reading progress from this profile.", "Delete story") || !active) return;
        const drafts = readDrafts();
        delete drafts[id];
        if (!saveDrafts(drafts)) throw new Error("Couldn't remove the story from this profile.");
        ls.set("novel:" + id, {});
        location.hash = "novels";
        return;
      }
      if (input.value.length > 1000000) throw new Error("Keep the story source under 1 MB.");
      const novel = validateNovel(JSON.parse(input.value));
      switch (button.dataset.action) {
        case "check":
          tell(`${Object.keys(novel.scenes).length} reachable scenes · ${endingCount(novel)} endings`);
          break;
        case "save": {
          const key = id || uid("story-");
          if (!saveDrafts({ ...readDrafts(), [key]: { novel, updated: Date.now() } })) throw new Error("Couldn't save this story. Browser storage may be full.");
          if (id) tell("Story saved.");
          else location.hash = "novels/studio/" + key;
          break;
        }
        case "export": {
          const link = document.createElement("a");
          link.href = URL.createObjectURL(new Blob([json(novel)], { type: "application/json" }));
          link.download = (novel.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "story") + ".json";
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 1000);
          break;
        }
        case "preview":
          editor.hidden = true;
          preview.hidden = false;
          stopPreview = mountPlayer(preview, novel, { exitPreview: () => {
            stopPreview();
            stopPreview = null;
            preview.hidden = true;
            editor.hidden = false;
            button.focus();
          } });
          $(".vn-stage", preview).focus();
          break;
      }
    } catch (error) { tell(error.message, true); }
  };
  updateOutline();
  return () => { active = false; clearTimeout(outlineTimer); stopPreview?.(); };
}

export function render(view, _name, [id, draftId]) {
  const drafts = readDrafts();
  const original = Object.hasOwn(ORIGINAL_NOVELS, id) ? ORIGINAL_NOVELS[id] : null;
  const draft = Object.hasOwn(drafts, id) ? drafts[id] : null;
  if (!id) {
    setCrumbs([["Visual novels", ""]]);
    return shelf(view, isKids() ? {} : drafts);
  }
  if (!isKids() && id === "studio" && (!draftId || Object.hasOwn(drafts, draftId))) {
    setCrumbs([["Visual novels", "novels"], ["Story studio", ""]]);
    return studio(view, draftId, drafts[draftId]);
  }
  const novel = original || (!isKids() && draft?.novel);
  if (novel) {
    setCrumbs([["Visual novels", "novels"], [novel.title, ""]]);
    return mountPlayer(view, novel, { id });
  }
  setCrumbs([["Visual novels", "novels"], ["Story unavailable", ""]]);
  view.innerHTML = '<div class="empty"><p>This story is unavailable in this profile.</p><a class="btn" href="#novels">Visual novels</a></div>';
}
