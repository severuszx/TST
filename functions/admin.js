import { AXI_ADMIN_HTML } from './_axi_admin.js';
import { EXPO_ADMIN_HTML } from './_expo_admin.js';
import { FB_ADMIN_HTML } from './_fb_admin.js';
import { REPORT_ADMIN_HTML } from './_report_admin.js';

const NAV_ANCHOR = '<button class="nav-item" type="button" data-tab="version">版本发布</button>';
const NAV_ADD = NAV_ANCHOR + '\n    <button class="nav-item" type="button" id="expoAdminNav">机械博览会<span class="cnt" id="expoNavCnt"></span></button>'
  + '\n    <button class="nav-item" type="button" id="fbAdminNav">反馈处理<span class="cnt" id="fbNavCnt"></span></button>'
  + '\n    <button class="nav-item" type="button" id="reportAdminNav">举报处理<span class="cnt" id="reportNavCnt"></span></button>'
  + '\n    <button class="nav-item" type="button" id="axiAdminNav">阿汐分享码</button>';

export async function onRequest(context) {
  try {
    const url = new URL(context.request.url);
    const asset = await context.env.ASSETS.fetch(new URL('/admin.html', url.origin).toString(), {
      method: 'GET',
      headers: { 'user-agent': 'tst-admin' },
    });
    if (!asset.ok) return context.next();
    let html = await asset.text();
    if (html.indexOf('id="expoAdminNav"') >= 0 || html.indexOf(NAV_ANCHOR) < 0) return context.next();
    html = html.replace(NAV_ANCHOR, NAV_ADD);
    const tail = html.lastIndexOf('</body>');
    if (tail > 0) html = html.slice(0, tail) + EXPO_ADMIN_HTML + FB_ADMIN_HTML + REPORT_ADMIN_HTML + AXI_ADMIN_HTML + html.slice(tail);
    return new Response(html, {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-store',
      },
    });
  } catch (e) {
    return context.next();
  }
}
