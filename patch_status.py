import pathlib

api = pathlib.Path('functions/api/[[path]].js')
s = api.read_text(encoding='utf-8')

old = """    const age = Date.now() - (rec.receivedAt || 0);
    const online = !rec.shutdown && age < TST_STALE_MS;
    return new Response(JSON.stringify({
      ok: true,
      online: online,
      reason: online ? 'live' : (rec.shutdown ? 'shutdown' : 'stale'),
      onlineCount: online ? rec.online : 0,
      max: rec.max,
      version: rec.version,
      tps: rec.tps,
      players: online ? rec.players : [],"""

new = """    const age = Date.now() - (rec.receivedAt || 0);
    let online = !rec.shutdown && age < TST_STALE_MS;
    let reason = online ? 'live' : (rec.shutdown ? 'shutdown' : 'stale');
    let onlineCount = online ? rec.online : 0;
    let livePlayers = online ? (rec.players || []) : [];
    let liveVersion = rec.version;
    if (!online && !rec.shutdown) {
      try {
        const ctl = new AbortController();
        const timer = setTimeout(function () { ctl.abort(); }, 2500);
        const pr = await fetch('https://api.mcsrvstat.us/3/mcp17.rhymc.com:1073', { signal: ctl.signal, cf: { cacheTtl: 60, cacheEverything: true } });
        clearTimeout(timer);
        if (pr.ok) {
          const pj = await pr.json();
          if (pj && pj.online) {
            online = true;
            reason = 'ping';
            onlineCount = Number(pj.players && pj.players.online) || 0;
            liveVersion = String(pj.version || liveVersion || '');
            livePlayers = ((pj.players && pj.players.list) || []).map(function (x) {
              return { name: String(x.name || ''), uuid: String(x.uuid || ''), skin: null };
            }).filter(function (x) { return x.name; });
          }
        }
      } catch (e) {}
    }
    return new Response(JSON.stringify({
      ok: true,
      online: online,
      reason: reason,
      onlineCount: onlineCount,
      max: rec.max,
      version: liveVersion,
      tps: rec.tps,
      players: livePlayers,"""

if old not in s:
    raise SystemExit('state block not found')
s = s.replace(old, new, 1)
api.write_text(s, encoding='utf-8')

idx = pathlib.Path('index.html')
h = idx.read_text(encoding='utf-8')
old_upd = "upd.textContent=ago(d.receivedAt);"
new_upd = "upd.textContent=(online&&d.reason==='ping')?'插件上报延迟，状态由服务器直连探测':ago(d.receivedAt);"
if old_upd in h and new_upd not in h:
    h = h.replace(old_upd, new_upd, 1)
    idx.write_text(h, encoding='utf-8')

print('patched')
