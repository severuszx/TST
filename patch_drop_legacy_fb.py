#!/usr/bin/env python3
# 把页面里指向旧反馈站（theslowtidefk.pages.dev）的入口换成站内反馈页，
# 同时清掉 sitemap 里的旧站条目。只改页面链接，不动 /api/* 接口地址。
import re
import pathlib

HOME = 'https://theslowtide.pages.dev/?p=feedback'
HTML_FILES = [
    'index.html', 'login.html', 'up_profile.html', 'admin.html',
    '_admin_pure.html', '_idx_fix.html', '404.html', 'notice.html',
    'chat.html', 'chatlog.html', 'search.html', 'post.html', 'write.html',
]


def rewrite(name, s):
    target = '?p=feedback' if name == 'index.html' else HOME
    # 1) 链接属性里换成站内地址，正文里保留完整地址
    s = re.sub(r'href="https://theslowtidefk\.pages\.dev/(?!api)"', 'href="%s"' % target, s)
    s = re.sub(r'href="https://theslowtidefk\.pages\.dev(?![\/a-z])"', 'href="%s"' % target, s)
    s = re.sub(r'https://theslowtidefk\.pages\.dev/(?!api)', HOME, s)
    s = re.sub(r'https://theslowtidefk\.pages\.dev(?![\/a-z])', HOME, s)
    # 2) 纯文本里出现的裸域名
    s = re.sub(r'(?<!https://)theslowtidefk\.pages\.dev(?!/api)', 'theslowtide.pages.dev/?p=feedback', s)
    # 3) 站内链接不再新窗口打开
    s = s.replace('href="%s" target="_blank" rel="noopener"' % target, 'href="%s"' % target)
    # 4) 文案统一为「官网反馈页」
    s = s.replace('官网反馈站', '官网反馈页').replace('官网反馈页面', '官网反馈页')
    return s


total = 0
for name in HTML_FILES:
    p = pathlib.Path(name)
    if not p.exists():
        continue
    with open(p, 'r', encoding='utf-8', newline='') as f:
        s = f.read()
    s2 = rewrite(name, s)
    if s2 != s:
        with open(p, 'w', encoding='utf-8', newline='') as f:
            f.write(s2)
        n = s.count('theslowtidefk.pages.dev') - s2.count('theslowtidefk.pages.dev')
        print('%s: 替换 %d 处旧反馈入口' % (name, n))
        total += n

sm = pathlib.Path('sitemap.xml')
if sm.exists():
    with open(sm, 'r', encoding='utf-8', newline='') as f:
        s = f.read()
    s2 = re.sub(r'\s*<url><loc>https://theslowtidefk\.pages\.dev/</loc>.*?</url>', '', s, flags=re.S)
    if s2 != s:
        with open(sm, 'w', encoding='utf-8', newline='') as f:
            f.write(s2)
        print('sitemap.xml: 移除旧反馈站条目')
        total += 1

print('合计 %d 处' % total)
