import pathlib

p = pathlib.Path('index.html')
s = p.read_text(encoding='utf-8')

old_btn = '<button class="nav-link" data-nav="wiki" type="button">服务器 Wiki</button>'
new_btn = '<button class="nav-link" data-nav="wiki" data-href="/wiki" type="button">服务器 Wiki</button>'
s = s.replace(old_btn, new_btn)

old_drawer = "b.addEventListener('click',function(){ drawer.classList.remove('open'); var target=document.querySelector('[data-nav=\"'+id+'\"]'); if(target) target.click(); });"
new_drawer = "b.addEventListener('click',function(){ drawer.classList.remove('open'); var href=item.getAttribute('data-href'); if(href){ location.href=href; return; } var target=document.querySelector('[data-nav=\"'+id+'\"]'); if(target) target.click(); });"
s = s.replace(old_drawer, new_drawer)

old_mm = "var id=b.getAttribute('data-nav');\n    if(!id) return;"
new_mm = "var id=b.getAttribute('data-nav');\n    var href=b.getAttribute('data-href');\n    if(href){ location.href=href; return; }\n    if(!id) return;"
s = s.replace(old_mm, new_mm)

old_nav = "navBtns.forEach(b=>{ b.onclick=()=>switchPage(b.dataset.nav); });"
new_nav = "navBtns.forEach(b=>{ b.onclick=()=>{ if(b.dataset.href){ location.href=b.dataset.href; return; } switchPage(b.dataset.nav); }; });"
s = s.replace(old_nav, new_nav)

p.write_text(s, encoding='utf-8')
print('patched')
