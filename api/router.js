// Vercel serverless entry. vercel.json rewrites /api/<path> here as ?p=<path>.
import fsp from "node:fs/promises";
import path from "node:path";
import { handleApi, errorResult, HttpError } from "../lib/core.js";
import { handleSharedBooks } from "../lib/shared-books-backend.js";

const BLOCKLIST_PATH = path.join(process.cwd(), "public", "removed-stations.json");
const DEFAULT_BLOCKLIST = '{"domains":[],"urls":[],"stationNames":[],"contact":"denjiharumI@gmail.com"}';

const safeDecode = (s) => { try { return decodeURIComponent(s); } catch { throw new HttpError(400, "Malformed URL encoding."); } };

export default async function handler(req, res) {
  const url = new URL(req.url, "http://localhost");
  const path = url.searchParams.get("p") || url.pathname.replace(/^\/api\/?/, "");
  url.searchParams.delete("p");
  let parts;
  try { parts = path.split("/").filter(Boolean).map(safeDecode); }
  catch (e) {
    const out = errorResult(e);
    res.statusCode = out.status;
    res.setHeader("Content-Type", out.type);
    res.setHeader("Cache-Control", out.cache);
    return res.end(out.body);
  }
  const q = Object.fromEntries(url.searchParams);
  // The browser proxy is only for Kitsune itself, so other websites can't borrow it.
  if (parts[0] !== "browse") res.setHeader("Access-Control-Allow-Origin", "*"); // (the asset relay sets its own)
  if (req.method === "OPTIONS") {
    if (parts[0] !== "browse") {
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type,X-KB-UA,X-KB-Method,X-KB-Req-Headers,X-KB-Referer,X-KB-Cookie");
    }
    res.statusCode = 204;
    return res.end();
  }
  let out;
  let body = null;
  try {
    if (req.method === "POST") {
      const maxBody = parts[0] === "shared-books" ? 18 * 1024 * 1024 : 2_097_152;
      const chunks = []; let n = 0;
      for await (const c of req) {
        n += c.length;
        if (n > maxBody) {
          res.statusCode = 413;
          res.setHeader("Content-Type", "application/json");
          return res.end(JSON.stringify({ error: "Request body is too large." }));
        }
        chunks.push(c);
      }
      body = Buffer.concat(chunks);
    }
    if (req.method === "GET" && parts.length === 1 && parts[0] === "removed-stations") {
      let bodyText = DEFAULT_BLOCKLIST;
      try { bodyText = await fsp.readFile(BLOCKLIST_PATH, "utf8"); } catch {}
      out = { status: 200, type: "application/json", cache: "no-store", body: bodyText };
    } else if (parts[0] === "shared-books") {
      out = await handleSharedBooks(req.method, parts, q, body);
    } else {
      out = await handleApi(req.method, parts, q, { ua: String(req.headers["x-kb-ua"] || ""), lang: String(req.headers["accept-language"] || "").slice(0, 200), kbMethod: String(req.headers["x-kb-method"] || ""), kbHeaders: String(req.headers["x-kb-req-headers"] || "").slice(0, 16000), kbReferer: String(req.headers["x-kb-referer"] || "").slice(0, 2000), cookie: String(req.headers["x-kb-cookie"] || "").slice(0, 8000), origin: (req.headers["x-forwarded-proto"] || "http").split(",")[0] + "://" + (req.headers["x-forwarded-host"] || req.headers.host || "localhost"), body, contentType: req.headers["content-type"] || "", features: { libraryFolder: false, proxy: false, sharedBooks: true, host: "vercel" } });
    }
  }
  catch (e) { out = errorResult(e); if (!e.status) console.error(e); }
  res.statusCode = out.status;
  res.setHeader("Content-Type", out.type);
  res.setHeader("Cache-Control", out.cache);
  for (const [k, v] of Object.entries(out.headers || {})) res.setHeader(k, v);
  res.end(out.body);
}
