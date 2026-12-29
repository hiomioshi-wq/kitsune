// Kitsune Agent Search — Next-gen multi-step agentic web search & cited synthesis.
// Zero external dependencies. Runs natively on Kitsune's /api/search multi-source engine
// and upgrades seamlessly with any LLM (ai-keys.js, Puter, WebGPU, or local Kitsune models).
//
// Pipeline:
//   1. Intent classification & multi-query decomposition (with tab selection)
//   2. Parallel multi-query x multi-tab retrieval with partial-failure resilience
//   3. Canonical URL deduplication & tracking-param stripping
//   4. Reciprocal Rank Fusion (RRF) + authority + SEO demotion + consensus scoring
//   5. Grounded extractive synthesis with numbered inline citations [1], [2], ...
//   6. Optional LLM synthesis over the cited dossier + follow-up suggestions

const TRACKING_PARAMS = /^(utm_[a-z0-9_]+|fbclid|gclid|dclid|msclkid|yclid|mc_[a-z]+|ref|ref_src|igshid|si|_hs[a-z]+|mkt_tok|spm|from)$/i;

const AUTHORITY_BOOST = new Map([
  ["developer.mozilla.org", 1.35],
  ["arxiv.org", 1.30],
  ["en.wikipedia.org", 1.28],
  ["wikipedia.org", 1.28],
  ["docs.python.org", 1.28],
  ["github.com", 1.24],
  ["stackoverflow.com", 1.22],
  ["nodejs.org", 1.24],
  ["w3.org", 1.24],
  ["rfc-editor.org", 1.22],
  ["docs.rs", 1.24],
  ["nasa.gov", 1.25],
  ["nature.com", 1.28],
  ["science.org", 1.26],
  ["openai.com", 1.22],
  ["anthropic.com", 1.22],
  ["ai.google.dev", 1.22],
  ["huggingface.co", 1.20],
  ["npmjs.com", 1.18],
  ["pypi.org", 1.18],
  ["news.ycombinator.com", 1.08],
  ["reddit.com", 1.06],
]);

const DEMOTE_HOSTS = /(^|\.)(pinterest\.|quora\.com|w3schools\.com|geeksforgeeks\.org|tutorialspoint\.com|javatpoint\.com|chegg\.com|coursehero\.com|studocu\.com)/i;

const STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for", "of",
  "with", "by", "from", "as", "is", "was", "are", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could", "should",
  "may", "might", "must", "can", "it", "its", "this", "that", "these", "those",
  "what", "which", "who", "when", "where", "why", "how", "about", "into",
]);

export function canonicalizeUrl(rawUrl) {
  try {
    const u = new URL(String(rawUrl || "").trim());
    u.hash = "";
    for (const k of [...u.searchParams.keys()]) {
      if (TRACKING_PARAMS.test(k)) u.searchParams.delete(k);
    }
    const clean = u.toString();
    return clean.endsWith("/") && u.pathname !== "/" ? clean.slice(0, -1) : clean;
  } catch {
    return String(rawUrl || "").trim();
  }
}

export function getHost(rawUrl) {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return "";
  }
}

function keywords(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

export function classifyQueryIntent(query) {
  const q = String(query || "").toLowerCase();
  if (/\b(vs\.?|versus|compare|comparison|difference between)\b/.test(q)) return "comparison";
  if (/\b(paper|arxiv|study|research|benchmark|dataset|theorem|citation)\b/.test(q)) return "research";
  if (/\b(code|api|npm|pip|install|error|bug|syntax|function|github|repo|sdk|cli|rust|python|javascript|typescript)\b/.test(q)) return "coding";
  if (/\b(latest|news|today|2026|release|update|announced|launch|breaking|price)\b/.test(q)) return "news";
  if (/\b(how to|tutorial|guide|step by step|setup|configure)\b/.test(q)) return "howto";
  if (/\b(who is|what is|when was|where is|definition|history of)\b/.test(q)) return "factual";
  return "general";
}

export function planSearchQueries(query, { depth = "deep" } = {}) {
  const clean = String(query || "").trim();
  const intent = classifyQueryIntent(clean);
  const queries = [clean];

  if (intent === "comparison") {
    const m = clean.match(/(.+?)\s+(?:vs\.?|versus|compared to)\s+(.+)/i);
    if (m) {
      const a = m[1].trim(), b = m[2].trim();
      if (depth !== "fast") {
        queries.push(`${a} overview benchmarks`);
        queries.push(`${b} overview benchmarks`);
      }
    }
  } else if (intent === "research") {
    if (depth !== "fast") queries.push(`${clean} arxiv paper summary`);
  } else if (intent === "coding") {
    if (depth !== "fast") queries.push(`${clean} official documentation example`);
  } else if (intent === "news") {
    if (depth !== "fast") queries.push(`${clean} latest update 2026`);
  } else if (intent === "howto") {
    if (depth !== "fast") queries.push(`${clean} best practices guide`);
  } else if (depth === "deep") {
    const kws = keywords(clean);
    if (kws.length >= 2) queries.push(`${kws.slice(0, 5).join(" ")} explained`);
  }

  const tabsByIntent = {
    comparison: ["web", "discussions", "wiki"],
    research: ["papers", "web", "wiki"],
    coding: ["code", "web", "discussions"],
    news: ["news", "web", "discussions"],
    howto: ["web", "code", "discussions"],
    factual: ["wiki", "web"],
    general: ["web", "wiki", "discussions"],
  };
  const tabs = depth === "fast" ? [tabsByIntent[intent][0]] : tabsByIntent[intent];
  return {
    query: clean,
    intent,
    depth,
    queries: [...new Set(queries)].slice(0, depth === "deep" ? 3 : depth === "balanced" ? 2 : 1),
    tabs,
  };
}

export function fuseAndRankResults(batches, originalQuery, { maxSources = 10 } = {}) {
  const qKws = new Set(keywords(originalQuery));
  const map = new Map();

  for (const batch of batches) {
    const { query: subQ, tab, items = [] } = batch;
    items.forEach((raw, idx) => {
      const url = canonicalizeUrl(raw.url || raw.link || "");
      if (!url) return;
      const host = getHost(url);
      const rrf = 1 / (60 + idx + 1);
      const existing = map.get(url);
      const title = String(raw.title || url).trim();
      const snippet = String(raw.snippet || raw.description || raw.summary || "").trim();

      if (existing) {
        existing.rrfScore += rrf;
        if (snippet.length > existing.snippet.length) existing.snippet = snippet;
        if (title.length > existing.title.length && title.length < 180) existing.title = title;
        existing.hitQueries.add(subQ);
        existing.hitTabs.add(tab);
      } else {
        map.set(url, {
          url,
          host,
          title,
          snippet,
          published: raw.date || raw.published || null,
          rrfScore: rrf,
          hitQueries: new Set([subQ]),
          hitTabs: new Set([tab]),
        });
      }
    });
  }

  const ranked = [...map.values()].map((item) => {
    const authority = AUTHORITY_BOOST.get(item.host) || (DEMOTE_HOSTS.test(item.host) ? 0.68 : 1.0);
    const consensus = 1 + Math.min(0.45, (item.hitQueries.size - 1) * 0.18 + (item.hitTabs.size - 1) * 0.10);
    const text = `${item.title} ${item.snippet}`.toLowerCase();
    let kwHits = 0;
    for (const k of qKws) if (text.includes(k)) kwHits++;
    const lexBoost = qKws.size ? 1 + (kwHits / qKws.size) * 0.35 : 1;
    const score = Number((item.rrfScore * authority * consensus * lexBoost).toFixed(5));
    return {
      url: item.url,
      host: item.host,
      title: item.title,
      snippet: item.snippet,
      published: item.published,
      score,
      authority,
      corroboratedBy: item.hitQueries.size,
      tabs: [...item.hitTabs],
    };
  });

  ranked.sort((a, b) => b.score - a.score);
  return ranked.slice(0, maxSources).map((item, i) => ({ index: i + 1, ...item }));
}

export function synthesizeExtractive(query, sources, { maxSentences = 5 } = {}) {
  if (!sources.length) {
    return { answer: "No verified web sources were returned for this query.", citations: [], confidence: 0 };
  }
  const qKws = new Set(keywords(query));
  const picked = [];
  const seen = new Set();

  for (const src of sources) {
    if (!src.snippet) continue;
    const sents = src.snippet.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length >= 28 && s.length <= 320);
    for (const s of sents) {
      const norm = s.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 60);
      if (seen.has(norm)) continue;
      let overlap = 0;
      const sl = s.toLowerCase();
      for (const k of qKws) if (sl.includes(k)) overlap++;
      picked.push({ text: s, cit: src.index, score: overlap * 2 + src.authority + (src.corroboratedBy > 1 ? 0.8 : 0) });
      seen.add(norm);
    }
  }

  picked.sort((a, b) => b.score - a.score);
  const top = picked.slice(0, maxSentences);
  const answer = top.length
    ? top.map((t) => `${t.text} [${t.cit}]`).join(" ")
    : `${sources[0].title}: ${sources[0].snippet || sources[0].url} [1]`;

  const avgAuth = sources.slice(0, 5).reduce((a, s) => a + s.authority, 0) / Math.min(5, sources.length);
  const multiHit = sources.filter((s) => s.corroboratedBy > 1).length;
  const confidence = Number(Math.min(0.99, 0.35 + Math.min(0.30, sources.length * 0.04) + Math.min(0.20, (avgAuth - 0.9) * 0.5) + Math.min(0.14, multiHit * 0.05)).toFixed(2));

  return {
    answer,
    citations: sources.map((s) => ({ index: s.index, title: s.title, url: s.url, host: s.host, score: s.score, authority: s.authority, corroboratedBy: s.corroboratedBy })),
    confidence,
  };
}

export function suggestFollowUps(query, sources, intent) {
  const kws = keywords(query).slice(0, 3).join(" ") || query;
  const out = [];
  if (intent === "comparison") out.push(`benchmarks for ${kws}`, `pros and cons of ${kws}`);
  else if (intent === "research") out.push(`${kws} open problems`, `${kws} implementation github`);
  else if (intent === "coding") out.push(`${kws} minimal working example`, `${kws} common errors and fixes`);
  else if (intent === "news") out.push(`${kws} timeline and details`, `${kws} community reactions`);
  else out.push(`${kws} latest developments`, `${kws} key trade-offs`);
  if (sources[0]?.title) out.push(`more details on ${sources[0].title.split(/[|\-–—]/)[0].trim().slice(0, 48)}`);
  return [...new Set(out)].slice(0, 4);
}

async function defaultSearchFn(query, tab) {
  const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&tab=${encodeURIComponent(tab)}`);
  if (!res.ok) throw new Error(`Search HTTP ${res.status}`);
  const data = await res.json();
  return Array.isArray(data?.results) ? data.results : [];
}

export function formatDossierForLLM(query, sources) {
  const lines = [`Question: ${query}`, "", "Verified sources (cite inline as [n]):"];
  for (const s of sources) {
    lines.push(`[${s.index}] ${s.title} (${s.host}) — ${s.snippet} | ${s.url}`);
  }
  return lines.join("\n");
}

export async function agentWebSearch(
  query,
  { depth = "deep", maxSources = 8, searchFn = defaultSearchFn, synthesizeFn = null } = {}
) {
  return deepAgentSearch(query, {
    depth,
    maxSources,
    maxIterations: depth === "fast" ? 1 : depth === "balanced" ? 2 : 3,
    targetConfidence: depth === "fast" ? 0.5 : 0.85,
    searchFn,
    synthesizeFn,
  });
}

// ---------------- v4 Autonomous Agent Loop ----------------

export function reflectOnFindings(query, sources, { minSources = 4, targetConfidence = 0.85 } = {}) {
  const qKws = keywords(query);
  const corpus = sources.map((s) => `${s.title} ${s.snippet}`.toLowerCase()).join(" ");
  const covered = qKws.filter((k) => corpus.includes(k));
  const missing = qKws.filter((k) => !corpus.includes(k));
  const uniqueHosts = new Set(sources.map((s) => s.host).filter(Boolean)).size;
  const authCount = sources.filter((s) => s.authority >= 1.18).length;
  const corroborated = sources.filter((s) => s.corroboratedBy >= 2).length;
  const coverage = qKws.length ? covered.length / qKws.length : 1;
  const score = Number(Math.min(
    0.99,
    coverage * 0.42 +
    Math.min(0.24, (sources.length / Math.max(1, minSources)) * 0.24) +
    Math.min(0.18, authCount * 0.06) +
    Math.min(0.15, corroborated * 0.05)
  ).toFixed(2));
  const needsMore = sources.length < minSources || missing.length > 0 || (authCount < 1 && uniqueHosts < 3) || score < targetConfidence;
  return { coverage: Number(coverage.toFixed(2)), covered, missing, uniqueHosts, authCount, corroborated, confidence: score, needsMore };
}

export function decideNextQueries(query, reflection, usedQueries, usedTabs, intent) {
  const next = [];
  if (reflection.missing.length > 0) {
    const gapQ = `${keywords(query).slice(0, 3).join(" ")} ${reflection.missing.slice(0, 3).join(" ")}`.trim();
    if (!usedQueries.has(gapQ)) next.push({ query: gapQ, tab: "web" });
  }
  const fallbackTabs = intent === "coding"
    ? ["code", "discussions", "wiki"]
    : intent === "research"
      ? ["papers", "wiki", "discussions"]
      : ["wiki", "discussions", "news", "papers"];
  for (const tab of fallbackTabs) {
    if (!usedTabs.has(tab)) {
      const q = `${query} ${tab === "papers" ? "study" : tab === "discussions" ? "experience" : ""}`.trim();
      next.push({ query: q, tab });
      break;
    }
  }
  if (!next.length && reflection.corroborated < 2) {
    const q = `${query} official documentation primary source`;
    if (!usedQueries.has(q)) next.push({ query: q, tab: "web" });
  }
  return next.slice(0, 2);
}

export function verifyClaims(answer, sources) {
  const sents = String(answer || "")
    .replace(/\s*\[\d+\]/g, "")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 24);
  return sents.slice(0, 6).map((claim) => {
    const ck = keywords(claim);
    const supporting = [];
    for (const s of sources) {
      const text = `${s.title} ${s.snippet}`.toLowerCase();
      const hits = ck.filter((k) => text.includes(k)).length;
      if (ck.length > 0 && hits / ck.length >= 0.45) {
        supporting.push({ index: s.index, host: s.host });
      }
    }
    const hosts = new Set(supporting.map((x) => x.host)).size;
    return {
      claim,
      supportedBy: supporting,
      independentHosts: hosts,
      status: hosts >= 2 ? "corroborated" : hosts === 1 ? "single_source" : "unverified",
    };
  });
}

export function detectConflicts(sources) {
  const yearMap = new Map();
  for (const s of sources.slice(0, 8)) {
    const years = `${s.title} ${s.snippet}`.match(/\b(202[0-9])\b/g) || [];
    for (const y of years) {
      if (!yearMap.has(y)) yearMap.set(y, new Set());
      yearMap.get(y).add(s.host);
    }
  }
  const years = [...yearMap.keys()].sort();
  if (years.length >= 2) {
    return [{
      type: "temporal_spread",
      detail: `Sources reference multiple years (${years.join(", ")}) — check dates for the latest facts.`,
      years: Object.fromEntries(years.map((y) => [y, [...yearMap.get(y)]])),
    }];
  }
  return [];
}

export async function deepAgentSearch(
  query,
  {
    depth = "deep",
    maxSources = 10,
    maxIterations = 3,
    targetConfidence = 0.85,
    searchFn = defaultSearchFn,
    synthesizeFn = null,
    onStep = null,
  } = {}
) {
  const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  const trace = [];
  const emit = (type, detail) => {
    const ev = { type, detail, ms: Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - t0) };
    trace.push(ev);
    if (typeof onStep === "function") try { onStep(ev); } catch {}
  };

  const plan = planSearchQueries(query, { depth });
  emit("plan", { intent: plan.intent, initialQueries: plan.queries, tabs: plan.tabs, maxIterations });

  const allBatches = [];
  const usedQueries = new Set();
  const usedTabs = new Set();
  let pending = [];
  for (const q of plan.queries) for (const tab of plan.tabs) pending.push({ query: q, tab });

  let sources = [];
  let reflection = null;
  let iterations = 0;

  for (let round = 1; round <= maxIterations; round++) {
    if (!pending.length) break;
    iterations = round;
    for (const p of pending) { usedQueries.add(p.query); usedTabs.add(p.tab); }
    emit("search", { round, tasks: pending.length, queries: [...new Set(pending.map((p) => p.query))] });

    const roundBatches = await Promise.all(
      pending.map((p) =>
        Promise.resolve()
          .then(() => searchFn(p.query, p.tab))
          .then((items) => ({ query: p.query, tab: p.tab, items: Array.isArray(items) ? items : [], ok: true }))
          .catch(() => ({ query: p.query, tab: p.tab, items: [], ok: false }))
      )
    );
    allBatches.push(...roundBatches);
    sources = fuseAndRankResults(allBatches, plan.query, { maxSources });
    reflection = reflectOnFindings(plan.query, sources, { minSources: Math.min(4, maxSources), targetConfidence });
    emit("reflect", { round, confidence: reflection.confidence, coverage: reflection.coverage, missing: reflection.missing, uniqueSources: sources.length });

    if (!reflection.needsMore || round >= maxIterations) break;
    pending = decideNextQueries(plan.query, reflection, usedQueries, usedTabs, plan.intent);
    if (pending.length) emit("refine", { round: round + 1, nextTasks: pending });
  }

  const ext = synthesizeExtractive(plan.query, sources);
  let answer = ext.answer;
  let synthesizedBy = "extractive";
  if (synthesizeFn && sources.length > 0) {
    try {
      const dossier = formatDossierForLLM(plan.query, sources);
      const llmAns = String(await synthesizeFn(dossier, plan.query, sources, reflection) || "").trim();
      if (llmAns.length > 20) { answer = llmAns; synthesizedBy = "llm"; }
    } catch { /* fallback to extractive */ }
  }
  emit("synthesize", { synthesizedBy, citationCount: ext.citations.length });

  const claimChecks = verifyClaims(answer, sources);
  const conflicts = detectConflicts(sources);
  emit("verify", { corroboratedClaims: claimChecks.filter((c) => c.status === "corroborated").length, totalClaims: claimChecks.length, conflicts: conflicts.length });

  const elapsedMs = Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - t0);
  emit("done", { elapsedMs, iterations, confidence: reflection?.confidence ?? ext.confidence });

  return {
    engine: "kitsune-agent-search-v4",
    query: plan.query,
    intent: plan.intent,
    depth: plan.depth,
    plan,
    answer,
    synthesizedBy,
    confidence: reflection?.confidence ?? ext.confidence,
    coverage: reflection?.coverage ?? 0,
    sources,
    citations: ext.citations,
    claimChecks,
    conflicts,
    followUps: suggestFollowUps(plan.query, sources, plan.intent),
    trace,
    telemetry: {
      elapsedMs,
      iterations,
      tasksRun: allBatches.length,
      tasksOk: allBatches.filter((b) => b.ok).length,
      rawHits: allBatches.reduce((a, b) => a + b.items.length, 0),
      uniqueSources: sources.length,
    },
  };
}
