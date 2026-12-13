const FK = 'https://theslowtidefk.pages.dev';

const BANNED = [
  '乐子', 'lz', '侵犯', 'qf', '冯', 'nm', '喵了个咪', '妈了个逼', 'mlgb', 'kskbl',
  'wyj', '吴', '吴奕洁', '啥子', '傻子', 'sb',
];

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

function normalize(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[\s\u3000·・.,，。!！?？~～\-—_*"'“”‘’()（）\[\]【】<>《》:：;；/\\|]/g, '');
}

function hitBanned(text) {
  const n = normalize(text);
  for (let i = 0; i < BANNED.length; i++) {
    if (n.indexOf(normalize(BANNED[i])) >= 0) return BANNED[i];
  }
  return '';
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const id = Number(url.searchParams.get('id'));
  if (!id || id < 1) return json({ ok: false, error: 'bad_id' }, 400);
  try {
    const r = await fetch(FK + '/api/posts/list?sort=new&limit=100', {
      headers: { 'user-agent': 'TST-site/1.0' },
      cf: { cacheTtl: 120, cacheEverything: true },
    });
    if (!r.ok) return json({ ok: false, error: 'upstream_' + r.status }, 502);
    const d = await r.json();
    const list = (d && d.posts) || [];
    const p = list.find(function (x) { return Number(x.id) === id; });
    if (!p) return json({ ok: false, error: 'not_found' }, 404);
    return json({
      ok: true,
      post: {
        id: p.id,
        name: p.name,
        content: p.content,
        tags: p.tags || '',
        image: p.image ? '/api/post-img?id=' + p.id + '&k=p' : '',
        avatar: p.author_avatar ? '/api/post-img?id=' + p.id + '&k=a' : '',
        author_nickname: p.author_nickname || '',
        pinned: !!p.pinned,
        official: !!p.official,
        comments: p.comments || 0,
        likes: p.likes || 0,
        created_at: p.created_at || '',
      },
    });
  } catch (e) {
    return json({ ok: false, error: 'network' }, 502);
  }
}

export async function onRequestPost(context) {
  const { request } = context;
  const auth = request.headers.get('authorization') || '';
  if (!auth) return json({ ok: false, error: 'login_required', msg: '请先登录再发帖' }, 401);

  let body;
  try {
    body = await request.json();
  } catch (e) {
    return json({ ok: false, error: 'bad_body', msg: '内容没读出来' }, 400);
  }

  const content = String(body.content || '');
  const name = String(body.name || '');
  const tags = String(body.tags || '');
  if (!content.trim()) return json({ ok: false, error: 'empty', msg: '写点什么再发' }, 400);

  const hit = hitBanned(name + '\n' + content + '\n' + tags);
  if (hit) {
    return json({
      ok: false,
      error: 'banned',
      msg: '帖子里有「' + hit + '」这类站里不让出现的词，改一下再发',
    }, 400);
  }

  const payload = {
    name: name,
    content: content,
    tags: tags,
    dev: body.dev || '',
    image: body.image || '',
  };

  try {
    const r = await fetch(FK + '/api/posts/create', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: auth },
      body: JSON.stringify(payload),
    });
    const text = await r.text();
    return new Response(text, {
      status: r.status,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    });
  } catch (e) {
    return json({ ok: false, error: 'network', msg: '后端没连上' }, 502);
  }
}