/*
 * /api/durif — classement moyen des citations du jeu « Classement cosmique » (fonction Vercel, Node 18+).
 * Même stockage que /api/pronostics (Upstash Redis). Aucune donnée personnelle.
 * POST { ranks: { q01: 1, q17: 2, ... } } : 10 citations distinctes, rangs 1 à 10 chacun une fois.
 * GET : { games, avg: { q01: 3.4, ... }, n: { q01: 12, ... } }
 */
import "../durif-quotes.js";

const IDS = new Set(globalThis.P27D.quotes.map((q) => q.id));
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(commands) {
  const res = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
  });
  if (!res.ok) throw new Error(`redis ${res.status}`);
  const out = await res.json();
  if (out.some((x) => x.error)) throw new Error("redis command error");
  return out;
}

function valid(p) {
  if (!p || !p.ranks || typeof p.ranks !== "object") return false;
  const e = Object.entries(p.ranks);
  if (e.length !== 10) return false;
  const seen = new Set();
  for (const [id, r] of e) {
    if (!IDS.has(id) || !Number.isInteger(r) || r < 1 || r > 10 || seen.has(r)) return false;
    seen.add(r);
  }
  return true;
}

function pairs(arr) {
  const o = {};
  for (let i = 0; i < (arr || []).length; i += 2) o[arr[i]] = Number(arr[i + 1]);
  return o;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!URL_ || !TOKEN) { res.status(503).json({ error: "stockage non configuré" }); return; }
  try {
    if (req.method === "POST") {
      let p;
      try { p = typeof req.body === "string" ? JSON.parse(req.body) : req.body; } catch { res.status(400).json({ error: "JSON invalide" }); return; }
      if (!valid(p)) { res.status(400).json({ error: "classement invalide" }); return; }
      const cmds = [["INCR", "p27d:games"]];
      for (const [id, r] of Object.entries(p.ranks)) {
        cmds.push(["HINCRBY", "p27d:sum", id, r]);
        cmds.push(["HINCRBY", "p27d:n", id, 1]);
      }
      await redis(cmds);
      res.status(204).end();
      return;
    }
    if (req.method === "GET") {
      const out = await redis([["GET", "p27d:games"], ["HGETALL", "p27d:sum"], ["HGETALL", "p27d:n"]]);
      const sum = pairs(out[1].result), n = pairs(out[2].result), avg = {};
      for (const id of Object.keys(n)) if (n[id] > 0 && IDS.has(id)) avg[id] = Math.round((sum[id] / n[id]) * 10) / 10;
      res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
      res.status(200).json({ games: Number(out[0].result || 0), avg, n });
      return;
    }
    res.setHeader("Allow", "GET, POST");
    res.status(405).end();
  } catch (e) {
    res.status(500).json({ error: "erreur serveur" });
  }
}
