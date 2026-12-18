/* CAI Workspace — research data receiver (Cloudflare Worker + D1).
   POST /v1/session   store or update one episode (from the study page)
   POST /v1/withdraw  delete every episode of the given participant codes; later uploads are refused
   GET  /v1/export    all episodes as NDJSON, for the researcher (Authorization: Bearer ADMIN_TOKEN)
   GET  /v1/health    quick check
   Bindings: DB (D1). Variables: ALLOWED_ORIGINS (comma-separated). Secret: ADMIN_TOKEN.
   IP addresses are never stored. */
const MAX_BYTES = 1_900_000;          // D1 row limit is about 2 MB
const MAX_WRITES_PER_HOUR = 120;      // per participant code
const CODE_RE = /^[A-Za-z0-9_-]{2,40}$/;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const okOrigin = allowed.includes(origin);
    const cors = { 'Access-Control-Allow-Origin': okOrigin ? origin : (allowed[0] || ''),
                   'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
                   'Access-Control-Allow-Headers': 'content-type, authorization', 'Vary': 'Origin' };
    const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'content-type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      if (url.pathname === '/v1/health') return json({ ok: true });

      if (url.pathname === '/v1/session' && req.method === 'POST') {
        if (!okOrigin) return json({ error: 'origin not allowed' }, 403);
        const text = await req.text();
        if (text.length > MAX_BYTES) return json({ error: 'too large' }, 413);
        const b = JSON.parse(text), ep = b.episode || {};
        if (!CODE_RE.test(b.code || '')) return json({ error: 'bad code' }, 400);
        if (!/^[\w-]{6,80}$/.test(ep.id || '')) return json({ error: 'bad episode' }, 400);
        if (await env.DB.prepare('SELECT 1 FROM withdrawals WHERE code=?').bind(b.code).first()) return json({ error: 'withdrawn' }, 410);
        const now = Date.now();
        const n = await env.DB.prepare('SELECT COUNT(*) AS c FROM writes WHERE code=? AND at>?').bind(b.code, now - 3600e3).first('c');
        if (n >= MAX_WRITES_PER_HOUR) return json({ error: 'rate limited' }, 429);
        await env.DB.batch([
          env.DB.prepare(`INSERT INTO sessions (episode_id, code, browser_id, app_version, received_at, started_at, active_minutes, payload)
                          VALUES (?,?,?,?,?,?,?,?)
                          ON CONFLICT(episode_id) DO UPDATE SET code=excluded.code, app_version=excluded.app_version,
                            received_at=excluded.received_at, active_minutes=excluded.active_minutes, payload=excluded.payload`)
            .bind(ep.id, b.code, String(b.browserId || '').slice(0, 40), String(b.appVersion || '').slice(0, 40),
                  new Date(now).toISOString(), String(ep.startedAt || '').slice(0, 40), Number(ep.activeMinutes) || 0, text),
          env.DB.prepare('INSERT INTO writes (code, at) VALUES (?,?)').bind(b.code, now),
          env.DB.prepare('DELETE FROM writes WHERE at<?').bind(now - 86400e3),
        ]);
        return json({ ok: true });
      }

      if (url.pathname === '/v1/withdraw' && req.method === 'POST') {
        if (!okOrigin) return json({ error: 'origin not allowed' }, 403);
        const b = await req.json();
        const codes = [...new Set((b.codes || []).filter(c => CODE_RE.test(c)))].slice(0, 20);
        if (!codes.length) return json({ error: 'bad code' }, 400);
        let deleted = 0;
        for (const c of codes) {
          const r = await env.DB.prepare('DELETE FROM sessions WHERE code=?').bind(c).run();
          deleted += (r.meta && r.meta.changes) || 0;
          await env.DB.prepare('INSERT OR REPLACE INTO withdrawals (code, at) VALUES (?,?)').bind(c, new Date().toISOString()).run();
        }
        return json({ ok: true, deleted });
      }

      if (url.pathname === '/v1/export' && req.method === 'GET') {
        if (!env.ADMIN_TOKEN || req.headers.get('Authorization') !== 'Bearer ' + env.ADMIN_TOKEN) return json({ error: 'unauthorized' }, 401);
        const r = await env.DB.prepare('SELECT payload FROM sessions ORDER BY received_at').all();
        return new Response(r.results.map(x => x.payload).join('\n') + '\n',
          { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'content-disposition': 'attachment; filename="cai-sessions.ndjson"' } });
      }
      return json({ error: 'not found' }, 404);
    } catch (e) {
      return json({ error: 'bad request' }, 400);
    }
  },
};
