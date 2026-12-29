#!/usr/bin/env node
// One-command DMCA / station takedown helper.
// Usage:
//   node tools/remove-station.mjs --domain example.com
//   node tools/remove-station.mjs --url https://example.com/stream.mp3
//   node tools/remove-station.mjs --name "Example Radio"

import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = path.join(ROOT, "public", "removed-stations.json");

const argv = process.argv.slice(2);
const getArg = (flag) => {
  const i = argv.indexOf(flag);
  return i >= 0 && argv[i + 1] ? String(argv[i + 1]).trim() : "";
};

const domain = getArg("--domain").toLowerCase().replace(/^www\./, "");
const url = getArg("--url");
const name = getArg("--name");

if (!domain && !url && !name) {
  console.error('Usage: node tools/remove-station.mjs [--domain host] [--url https://...] [--name "Station Name"]');
  process.exit(1);
}

let data = {
  updated: "",
  contact: "denjiharumI@gmail.com",
  note: "Add any station name, stream URL, domain, or ID below to immediately block it from Kitsune.",
  domains: [],
  urls: [],
  stationNames: [],
};
try { data = { ...data, ...JSON.parse(await fsp.readFile(FILE, "utf8")) }; } catch {}

const addUnique = (arr, val) => {
  const list = Array.isArray(arr) ? arr : [];
  if (val && !list.some((x) => String(x).toLowerCase() === val.toLowerCase())) {
    list.push(val);
    return { list, added: true };
  }
  return { list, added: false };
};

const changed = [];
if (domain) { const r = addUnique(data.domains, domain); data.domains = r.list; if (r.added) changed.push(`domain:${domain}`); }
if (url) { const r = addUnique(data.urls, url); data.urls = r.list; if (r.added) changed.push(`url:${url}`); }
if (name) { const r = addUnique(data.stationNames, name); data.stationNames = r.list; if (r.added) changed.push(`name:${name}`); }

data.updated = new Date().toISOString();
await fsp.writeFile(FILE, JSON.stringify(data, null, 2) + "\n", "utf8");
console.log(changed.length ? `Removed globally (push to deploy): ${changed.join(", ")}` : "Already in removed-stations.json");
