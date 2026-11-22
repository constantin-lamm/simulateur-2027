/*
 * /api/pronostics — compteurs anonymes des pronostics (fonction Vercel, Node 18+).
 * Stockage : Upstash Redis (API REST). Variables : KV_REST_API_URL et KV_REST_API_TOKEN
 * (ou UPSTASH_REDIS_REST_URL et UPSTASH_REDIS_REST_TOKEN).
 * Aucune donnée personnelle : ni IP, ni cookie, ni identifiant. Un pronostic = +1 au
 * vainqueur pronostiqué et +1 au duel de second tour. Trois commandes par envoi.
 * Limiter le débit avec une règle du pare-feu Vercel (ex. 10 POST par IP / 10 min).
 */
import "../data.js";

const D = globalThis.P27;
const IDS = new Set(D.candidates.map((c) => c.id));
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

function inSilence(now = Date.now()) {
  return (D.silence || []).some((w) => now >= Date.parse(w.from) && now < Date.parse(w.to));
}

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

/* Le pronostic doit être cohérent : finalistes = deux premiers du premier tour (ex aequo acceptés) */
function valid(p) {
  if (!p || p.v !== 2 || !p.r1 || typeof p.r1 !== "object") return false;
  const entries = Object.entries(p.r1);
  if (entries.length < 2 || entries.length > IDS.size) return false;
  let sum = 0;
  for (const [id, v] of entries) {
    if (!IDS.has(id) || typeof v !== "number" || v < 0 || v > 100 || Math.round(v * 2) !== v * 2) return false;
    sum += v;
  }
  if (Math.abs(sum - 100) > 0.01) return false;
  const f = p.finalists;
  if (!Array.isArray(f) || f.length !== 2 || f[0] === f[1] || !f.every((id) => id in p.r1)) return false;
  if (!f.includes(p.winner)) return false;
  const sorted = entries.map((e) => e[1]).sort((a, b) => b - a);
  const second = sorted[1];
  return f.every((id) => p.r1[id] >= second);
}

function pairsToObject(arr) {
  const o = {};
  for (let i = 0; i < (arr || []).length; i += 2) o[arr[i]] = Number(arr[i + 1]);
  return o;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!URL_ || !TOKEN) { res.status(503).json({ error: "stockage non configuré" }); return; }
  try {
    if (req.method === "POST") {
      if (inSilence()) { res.status(204).end(); return; }
      let p;
      try { p = typeof req.body === "string" ? JSON.parse(req.body) : req.body; } catch { res.status(400).json({ error: "JSON invalide" }); return; }
      if (!valid(p)) { res.status(400).json({ error: "pronostic invalide" }); return; }
      await redis([
        ["INCR", "p27:count"],
        ["HINCRBY", "p27:winners", p.winner, 1],
        ["HINCRBY", "p27:duels", [...p.finalists].sort().join("|"), 1],
      ]);
      res.status(204).end();
      return;
    }
    if (req.method === "GET") {
      if (inSilence()) { res.status(200).json({ count: 0 }); return; }
      const out = await redis([["GET", "p27:count"], ["HGETALL", "p27:winners"], ["HGETALL", "p27:duels"]]);
      const count = Number(out[0].result || 0);
      const winners = pairsToObject(out[1].result);
      let topDuel = null;
      for (const [k, n] of Object.entries(pairsToObject(out[2].result))) if (!topDuel || n > topDuel.n) topDuel = { pair: k.split("|"), n };
      if (topDuel) topDuel.pct = count ? Math.round((topDuel.n / count) * 1000) / 10 : 0;
      res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
      res.status(200).json({ count, winners, topDuel });
      return;
    }
    res.setHeader("Allow", "GET, POST");
    res.status(405).end();
  } catch (e) {
    res.status(500).json({ error: "erreur serveur" });
  }
}
