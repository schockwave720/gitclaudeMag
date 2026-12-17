// 걸림 잡지 실시간 집계 API (선택) — Cloudflare Workers + KV
// 배포: wrangler.toml 에 kv_namespaces = [{ binding = "GEOLLIM", id = "<KV id>" }] 넣고 `npx wrangler deploy`
// 그다음 assets/config.js 의 api 에 워커 주소를 넣으면 투표·개추·한줄평이 전 독자 공용이 된다.
// GET/POST /count?k=키   → {n}
// GET/POST /list?k=키    → {items}  (POST 본문: {nick, ip, text})
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', ...CORS } });
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const u = new URL(req.url), k = (u.searchParams.get('k') || '').slice(0, 120);
    if (!/^[\w:.\-가-힣]+$/.test(k)) return json({ error: 'bad key' }, 400);
    if (u.pathname === '/count') {
      let n = parseInt(await env.GEOLLIM.get('c:' + k)) || 0;
      if (req.method === 'POST') { n++; await env.GEOLLIM.put('c:' + k, String(n)); }
      return json({ n });
    }
    if (u.pathname === '/list') {
      const items = JSON.parse((await env.GEOLLIM.get('l:' + k)) || '[]');
      if (req.method === 'POST') {
        const b = await req.json().catch(() => ({}));
        const text = String(b.text || '').trim().slice(0, 140);
        if (!text) return json({ error: 'empty' }, 400);
        items.push({ nick: String(b.nick || 'ㅇㅇ').slice(0, 20), ip: String(b.ip || '').slice(0, 10), text, up: 0, t: Date.now() });
        await env.GEOLLIM.put('l:' + k, JSON.stringify(items.slice(-300)));
      }
      return json({ items });
    }
    return json({ error: 'not found' }, 404);
  }
};
