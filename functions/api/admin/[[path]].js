// 不存在的后台接口一律回 JSON 404，不再落到站点 HTML（此前会返回带 meta refresh 的页面，客户端按 JSON 解析必失败）
export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const body = {
    ok: false,
    error: 'not_found',
    message: '接口不存在：' + url.pathname,
    hint: '后台接口只有 /api/me、/api/posts/list、/api/posts/delete 与站内邮件相关路径。',
  };
  return new Response(JSON.stringify(body), {
    status: 404,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
    },
  });
}
