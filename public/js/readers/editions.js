import { esc } from "../util.js";
import { openEpub, epubChapters } from "../epub.js";
import { lib } from "../store.js";

const clean = (s) => s.replace(/\s+/g, " ").trim();
async function extract(file) {
  if (!/\.epub$/i.test(file.name)) return file.text();
  const chapters = await epubChapters(await openEpub(file), async () => "");
  const template = document.createElement("template");
  return chapters
    .flatMap((c) => {
      template.innerHTML = c.html;
      return [
        ...template.content.querySelectorAll(
          "p,h1,h2,h3,h4,h5,h6,li,blockquote,pre,dt,dd,figcaption",
        ),
      ]
        .filter((e) => !e.closest("blockquote") || e.matches("blockquote"))
        .map((e) => clean(e.textContent));
    })
    .join("\n\n");
}
function redline(a, b) {
  const split = (s) => s.match(/[\p{L}\p{N}\p{M}]+|\s+|./gu) || [];
  const A = split(a),
    B = split(b);
  if (A.length + B.length > 3000) return [esc(a), esc(b)];
  let l = "",
    r = "";
  for (const [i, j] of align(A, B, true).rows) {
    if (i !== null)
      l += j === null ? "<del>" + esc(A[i]) + "</del>" : esc(A[i]);
    if (j !== null)
      r += i === null ? "<ins>" + esc(B[j]) + "</ins>" : esc(B[j]);
  }
  return [l, r];
}
export function openComparison(book, jump) {
  const source = book.blocks
    .map((e, p) => ({
      p,
      text: clean(e.textContent),
      end: e.classList.contains("end"),
    }))
    .filter((x) => x.text && !x.end);
  const left = source.map((x) => x.text),
    title = book.item.title;
  const d = document.createElement("dialog");
  d.className = "edition-lab";
  document.body.append(d);
  const q = (s) => d.querySelector(s);
  let worker,
    raw = "",
    name = "Pasted text",
    right,
    rows,
    filtered,
    page = 0,
    fold = false;
  const size = 20;
  d.onkeydown = (e) => e.stopPropagation();
  d.onclose = () => {
    worker?.terminate();
    d.remove();
  };
  function frame(body) {
    d.innerHTML =
      '<header><div><small>KITSUNE / CLOSE READING</small><h2>Compare editions</h2></div><button aria-label="Close comparison">Close ×</button></header>' +
      body;
    q("header button").onclick = () => d.close();
  }
  function setup() {
    const candidates = Object.values(lib.items || {}).filter(
      (it) =>
        it.id !== book.item.id &&
        it.type === "book" &&
        (it.source?.text || it.source?.blob),
    );
    frame(`<section><small>OPEN BOOK · ${left.length} PASSAGES</small><h3>${esc(title)}</h3>
 <p>Choose another version of this work. Compare wording, cuts and additions locally on this device.</p>
 ${candidates.length ? `<select aria-label="Library book"><option value="">From your library…</option>${candidates.map((it, i) => `<option value="${i}">${esc(it.title)}</option>`).join("")}</select>` : ""}
 <label>Open TXT or EPUB <input type="file" accept=".txt,.epub"></label>
 <textarea aria-label="Second edition" placeholder="Or paste the second edition here…"></textarea>
 <label><input type="checkbox" ${fold ? "checked" : ""}> Ignore case and punctuation</label>
 <p role="status"></p><button class="primary">Compare passages →</button></section>`);
    const area = q("textarea"),
      status = q("[role=status]"),
      run = q(".primary");
    area.value = raw;
    area.oninput = () => {
      name = "Pasted text";
      status.textContent = "";
    };
    async function load(file, label, text) {
      run.disabled = area.disabled = q("input").disabled = true;
      if (q("select")) q("select").disabled = true;
      status.textContent = "Reading…";
      try {
        area.value = text || (await extract(file));
        name = label;
        status.textContent = name;
      } catch {
        status.textContent =
          "Could not read this file. Try plain text or an unlocked EPUB.";
      } finally {
        run.disabled = area.disabled = q("input").disabled = false;
        if (q("select")) q("select").disabled = false;
      }
    }
    q("input").onchange = (e) => {
      const file = e.target.files[0];
      if (file) load(file, file.name);
    };
    if (q("select"))
      q("select").onchange = (e) => {
        const it = candidates[e.target.value];
        if (it)
          load(
            new File([it.source.blob], "book.epub"),
            it.title,
            it.source.text,
          );
      };
    run.onclick = () => {
      raw = area.value.trim();
      fold = q("[type=checkbox]").checked;
      right = raw
        .split(/\r?\n\s*\r?\n/.test(raw) ? /\r?\n\s*\r?\n/ : /\r?\n/)
        .map(clean)
        .filter(Boolean);
      if (!right.length || !left.length) {
        status.textContent = "Both editions need readable text.";
        return;
      }
      frame(
        '<section role="status">Aligning passages… <button>Cancel</button></section>',
      );
      q("section button").onclick = () => {
        worker?.terminate();
        setup();
      };
      const fail = () => {
        worker?.terminate();
        setup();
        q("[role=status]").textContent =
          "Comparison failed. Try a smaller excerpt.";
      };
      try {
        const data = compare(left, right, fold);
        rows = data.rows;
        results(data.approximate);
      } catch {
        fail();
      }
    };
  }
  function results(approx) {
    const kinds = ["Edited", "Added", "Removed", "Same"];
    const counts = kinds.map((k) => rows.filter((r) => r[2] === k).length);
    frame(`<nav><button id="replace">← Editions</button><select aria-label="Change type"><option>Changes</option><option>All</option>${kinds.map((k, i) => `<option value="${k}">${k} · ${counts[i]}</option>`).join("")}</select><input type="search" placeholder="Find in either text" aria-label="Find in either text"><button id="export">Export matches ↓</button></nav>
 <div class="ed-map" aria-label="Position in comparison"></div>
 <nav><button id="prev">Previous</button><output></output><button id="next">Next</button></nav>
 ${approx ? "<small>Large unmatched sections appear separately. Some changes may be paired incorrectly.</small>" : ""}
 <div class="ed-list"></div>`);
    q("#replace").onclick = setup;
    if (counts[3] === rows.length) q("select").value = "All";
    const list = q(".ed-list");
    function render() {
      const start = page * size;
      q("output").textContent = filtered.length
        ? start +
          1 +
          "–" +
          Math.min(start + size, filtered.length) +
          " of " +
          filtered.length
        : "0 matches";
      q("#prev").disabled = !page;
      q("#next").disabled = start + size >= filtered.length;
      q("#export").disabled = !filtered.length;
      list.innerHTML =
        filtered
          .slice(start, start + size)
          .map(([i, j, k]) => {
            const a = left[i] || "",
              b = right[j] || "";
            const [l, r] = k === "Edited" ? redline(a, b) : [esc(a), esc(b)];
            return `<article><small>${k}</small> ${a ? `<button data-jump="${source[i].p}">Read here ↗</button>` : ""}<div><div><small>${esc(title)} ${a ? "· ¶" + (i + 1) : ""}</small><p>${l || "—"}</p></div><div><small>${esc(name)} ${b ? "· ¶" + (j + 1) : ""}</small><p>${r || "—"}</p></div></div></article>`;
          })
          .join("") ||
        "<p>No passages match. Try All or clear your search.</p>";
      list.scrollTop = 0;
      const pages = Math.ceil(filtered.length / size),
        step = Math.max(1, Math.ceil(pages / 60));
      q(".ed-map").innerHTML = Array.from(
        { length: Math.ceil(pages / step) },
        (_, i) => {
          const slice = filtered.slice(i * step * size, (i + 1) * step * size);
          const ratio =
            slice.filter((r) => r[2] !== "Same").length / slice.length;
          return `<button data-page="${i * step}" aria-label="Go to match ${1 + i * step * size}" aria-current="${Math.floor(page / step) === i}" style="--density:${0.2 + 0.8 * ratio}"></button>`;
        },
      ).join("");
    }
    function filter() {
      const kind = q("select").value,
        term = q("input").value.toLowerCase().trim();
      filtered = rows.filter(
        ([i, j, k]) =>
          (kind === "All" ||
            (kind === "Changes" ? k !== "Same" : k === kind)) &&
          (!term ||
            left[i]?.toLowerCase().includes(term) ||
            right[j]?.toLowerCase().includes(term)),
      );
      page = 0;
      render();
    }
    q("select").onchange = filter;
    q("input").oninput = filter;
    q("#prev").onclick = () => {
      page--;
      render();
    };
    q("#next").onclick = () => {
      page++;
      render();
    };
    q(".ed-map").onclick = (e) => {
      if (e.target.dataset.page) {
        page = +e.target.dataset.page;
        render();
      }
    };
    list.onclick = (e) => {
      if (e.target.dataset.jump) {
        d.close();
        jump(+e.target.dataset.jump);
      }
    };
    q("#export").onclick = () => {
      const report = filtered.map(([i, j, k]) =>
        [
          k,
          i === null ? "" : i + 1,
          left[i] || "",
          j === null ? "" : j + 1,
          right[j] || "",
        ].join("\t"),
      );
      const url = URL.createObjectURL(
        new Blob(
          [
            [
              "Change\tOriginal passage\tOriginal text\tSecond passage\tSecond text",
              ...report,
            ]
              .join("\n")
              .replace(/(^|\t)([=+@-])/gm, "$1'$2"),
          ],
          { type: "text/tab-separated-values" },
        ),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = "edition-comparison.tsv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    };
    filter();
  }
  setup();
  d.showModal();
}

// --- Merged from collate.js ---
// Unique common passages form a longest increasing chain of anchors.
// Bounded edit-distance tables align the intervening runs, including repeated lines.
function anchors(a, b) {
  function unique(list) {
    const m = new Map();
    list.forEach((s, i) => m.set(s, m.has(s) ? -1 : i));
    return m;
  }
  const left = unique(a),
    right = unique(b),
    tails = [];
  for (const [s, i] of left) {
    const j = right.get(s);
    if (i < 0 || !(j >= 0)) continue;
    let lo = 0,
      hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid].j < j) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = { i, j, prev: tails[lo - 1] };
  }
  const path = [];
  for (let p = tails.at(-1); p; p = p.prev) path.push([p.i, p.j]);
  return path.reverse();
}

const words = (s) =>
  new Set(
    s
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu)
      ?.slice(0, 160) || [],
  );
function similarity(a, b) {
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return (2 * n) / (a.size + b.size || 1);
}

export function align(a, b, exact = false) {
  const rows = [];
  let approximate = false;
  function gap(x, y, end, stop) {
    while (x < end && y < stop && a[x] === b[y]) rows.push([x++, y++]);
    const suffix = [];
    while (x < end && y < stop && a[end - 1] === b[stop - 1])
      suffix.push([--end, --stop]);
    const m = end - x,
      n = stop - y;
    if (!m || !n || m * n > 60000) {
      if (m && n) approximate = true;
      while (x < end) rows.push([x++, null]);
      while (y < stop) rows.push([null, y++]);
    } else {
      const A = exact ? [] : a.slice(x, end).map(words),
        B = exact ? [] : b.slice(y, stop).map(words);
      const dir = new Uint8Array((m + 1) * (n + 1)),
        costs = Float64Array.from({ length: n + 1 }, (_, j) => j);
      for (let i = 1; i <= m; i++) {
        let diagonal = costs[0];
        costs[0] = i;
        for (let j = 1; j <= n; j++) {
          const old = costs[j],
            same = a[x + i - 1] === b[y + j - 1];
          const score = same ? 1 : exact ? 0 : similarity(A[i - 1], B[j - 1]);
          const pair =
            score < 0.24 ? Infinity : diagonal + (same ? 0 : 1.95 - score);
          const best = Math.min(pair, old + 1, costs[j - 1] + 1);
          dir[i * (n + 1) + j] = best === pair ? 3 : best === old + 1 ? 1 : 2;
          costs[j] = best;
          diagonal = old;
        }
      }
      const rev = [];
      for (let i = m, j = n; i || j;) {
        const d = !i ? 2 : !j ? 1 : dir[i * (n + 1) + j];
        rev.push([d & 1 ? x + --i : null, d & 2 ? y + --j : null]);
      }
      for (const row of rev.reverse()) rows.push(row);
    }
    for (const row of suffix.reverse()) rows.push(row);
  }
  let x = 0,
    y = 0;
  for (const [i, j] of anchors(a, b)) {
    gap(x, y, i, j);
    rows.push([i, j]);
    x = i + 1;
    y = j + 1;
  }
  gap(x, y, a.length, b.length);
  return { rows, approximate };
}

export function compare(left, right, fold = false) {
  const key = (s) =>
    fold
      ? s
          .normalize("NFKC")
          .toLowerCase()
          .replace(/[\p{P}\s]+/gu, " ")
          .trim()
      : s;
  const a = left.map(key),
    b = right.map(key);
  const result = align(a, b);
  result.rows = result.rows.map(([i, j]) => [
    i,
    j,
    i === null
      ? "Added"
      : j === null
        ? "Removed"
        : a[i] === b[j]
          ? "Same"
          : "Edited",
  ]);
  return result;
}
if (
  typeof WorkerGlobalScope !== "undefined" &&
  self instanceof WorkerGlobalScope
) {
  self.onmessage = ({ data }) => self.postMessage(compare(...data));
}

