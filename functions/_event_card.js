
export const EVENT_CARD = `
<div class="card" id="skysprint" data-event="skysprint-s1">
<h3>🏁 破空竞速 S1 <span class="x-tag live">报名中</span></h3>
<div class="x-meta"><span class="t">基岩版 · 网易版服务器 · 鞘翅竞速 · 单人计时</span></div>
<div class="content">全程靠鞘翅和烟花飞完，按用时排名。装备自带，官方只发奖。</div>

<div class="ss-mascot">
<img src="https://aka.doubaocdn.com/s/ZGySxop070" alt="吉祥物 阿汐" loading="lazy">
<div><b>阿汐</b><span>本届赛事吉祥物，场内场外都归她管气氛。</span></div>
</div>

<div class="x-facts">
<div><b>报名截止</b><span>2026-12-19 22:00</span></div>
<div><b>开赛</b><span>2026-12-20 15:00（周日）</span></div>
</div>

<div class="ss-rules">
<h4>参赛准备</h4>
<ul>
<li>网易版基岩客户端（手机端或电脑端网易版启动器）进入服务器，账号需已完成 <code>/bind</code>。</li>
<li>自备鞘翅 1 件、烟花火箭至少 64 支（建议 2 组），食物、火把、备用鞘翅自便。</li>
<li>迟到 5 分钟按弃权处理。</li>
<li>比赛期间开启死亡不掉落，死亡后装备与物品都留在背包。</li>
</ul>
<h4>限制</h4>
<ul>
<li>位移只认鞘翅滑翔与烟花推进。船、矿车、马、末影珍珠、落地水、气泡柱、蜂蜜块滑行、传送门与 <code>/tp</code> 一律禁用。</li>
<li>基岩版的激流三叉戟只在水中或雨天生效，赛道全程为空中段，出现即判违规。</li>
<li>禁用速度、跳跃提升、缓降等增益效果；金苹果、紫颂果等提供额外位移或免伤的物品一并禁用。</li>
<li>网易版客户端装不了模组，这里禁的是外挂、辅助 APP、自动抬头、自动放烟花、透视与飞行类作弊，判定以服务器日志和裁判观察为准。</li>
<li>禁止攻击、阻挡、投掷滞留药水、放置方块影响他人；基岩版碰撞判定不追责。</li>
<li>烟花不限规格，自带的超标烟花（飞行时间 99）也可以正常使用。</li>
</ul>
<h4>计时与判罚</h4>
<ul>
<li>成绩以裁判记录与服务器日志为准，端上掉帧不计。</li>
<li>抄近路、飞出赛道范围、借助禁用手段，按违规处理。</li>
<li>对成绩有异议，公布后 30 分钟内提交录屏申诉；无录屏以裁判视角为准。</li>
</ul>
<h4>奖励</h4>
<ul>
<li>冠军：「天空不是极限 S1-破空竞速」烟花火箭 1 支 —— 网易版定制道具，飞行时间 99，附魔保护、锋利、火焰附加、抢夺、耐久、击退、效率、多重射击、穿透、快速装填，等级 32767，超出常规上限，全服只此一支。</li>
<li>亚军 32 支、季军 16 支、完赛 8 支，为普通烟花火箭（飞行时间 3，无附魔）。</li>
</ul>
</div>

<div class="ss-signup">
<div class="ss-head"><b>报名</b><span id="ssCount" class="ss-count">读取中…</span></div>
<div id="ssBox" class="ss-box"><p class="ss-note">正在读取报名状态…</p></div>
<p id="ssMsg" class="ss-msg"></p>
</div>
</div>
<style>
#skysprint .ss-mascot{display:flex;align-items:center;gap:12px;margin:6px 0 14px;}
#skysprint .ss-mascot img{width:76px;height:auto;display:block;}
#skysprint .ss-mascot b{font-size:14px;display:block;margin-bottom:2px;}
#skysprint .ss-mascot span{font-size:12px;color:var(--text-secondary);}
#skysprint .ss-rules h4{margin:16px 0 6px;font-size:14px;}
#skysprint .ss-rules ul{margin:0;padding-left:18px;}
#skysprint .ss-rules li{margin:6px 0;line-height:1.7;font-size:13px;color:var(--text-secondary);}
#skysprint .ss-rules code{font-size:12px;}
#skysprint .ss-signup{margin-top:18px;border-top:1px solid var(--border,rgba(0,0,0,.08));padding-top:16px;}
#skysprint .ss-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;}
#skysprint .ss-count{font-size:12px;color:var(--text-secondary);}
#skysprint .ss-note{font-size:13px;color:var(--text-secondary);margin:0 0 10px;line-height:1.7;}
#skysprint .ss-hint{font-size:12px;color:var(--text-secondary);}
#skysprint .ss-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;}
#skysprint .ss-mine{display:flex;align-items:center;gap:12px;flex-wrap:wrap;}
#skysprint .ss-mine b{font-size:15px;}
#skysprint .ss-mine .ss-note{flex:1;min-width:200px;margin:0;}
#skysprint .ss-msg{font-size:12px;margin:10px 0 0;color:var(--text-secondary);min-height:16px;}
#skysprint .ss-msg.bad{color:#c0392b;}
</style>
<script>
(function(){
  var box=document.getElementById('ssBox'); if(!box) return;
  var msg=document.getElementById('ssMsg');
  var cnt=document.getElementById('ssCount');
  var API='/api/event/skysprint';
  function tk(){ try{ return localStorage.getItem('tst_token')||''; }catch(e){ return ''; } }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function say(t,bad){ if(!msg) return; msg.textContent=t||''; msg.className='ss-msg'+(bad?' bad':''); }
  function hdr(){ var t=tk(); return t?{'Authorization':'Bearer '+t}:{}; }
  function load(){
    fetch(API,{headers:hdr(),cache:'no-store'}).then(function(r){ return r.json(); }).then(function(d){
      if(!d||!d.ok){ say('报名接口暂时不可用，稍后刷新',1); return; }
      paint(d);
    }).catch(function(){ say('网络异常，稍后刷新',1); });
  }
  function paint(d){
    if(cnt) cnt.textContent='已报名 '+(d.count||0)+' 人';
    if(!d.login){
      box.innerHTML='<p class="ss-note">报名需要登录官网账号，UID 和角色名用于开赛点名与发奖。</p><a class="btn btn-primary" href="/login?next=/index.html%23event">登录后报名</a>';
      return;
    }
    if(d.closed && !d.me){
      box.innerHTML='<p class="ss-note">报名已于 '+esc(d.deadline)+' 截止。</p>';
      return;
    }
    if(d.me){
      box.innerHTML='<div class="ss-mine"><div><b>'+esc(d.me.uid)+'</b> · '+esc(d.me.mc)+'</div><p class="ss-note">已报名，第 '+(d.me.no||0)+' 位。2026-12-20 15:00 开赛，别迟到。</p><button class="btn" id="ssCancel" type="button">取消报名</button></div>';
      var c=document.getElementById('ssCancel');
      if(c) c.onclick=cancel;
      return;
    }
    box.innerHTML='<div class="form-row"><label>游戏 UID</label><input id="ssUid" inputmode="numeric" maxlength="7" placeholder="7 位数字，1229000 起，例如 1229004"></div>'+
      '<div class="form-row"><label>角色名</label><input id="ssMc" maxlength="16" placeholder="服务器里显示的名字"></div>'+
      '<div class="form-row"><label>联系方式</label><input id="ssContact" maxlength="40" placeholder="QQ 或邮箱，选填"></div>'+
      '<div class="ss-actions"><button class="btn btn-primary" id="ssGo" type="button">提交报名</button><span class="ss-hint">UID 在游戏里低头看屏幕下方，那串 7 位数字就是。</span></div>';
    var g=document.getElementById('ssGo');
    if(g) g.onclick=submit;
  }
  function submit(){
    var uid=(document.getElementById('ssUid').value||'').replace(/\\D/g,'');
    var mc=(document.getElementById('ssMc').value||'').trim();
    var ct=(document.getElementById('ssContact').value||'').trim();
    var n=Number(uid);
    if(!/^\\d{7}$/.test(uid) || n<1229000){ say('UID 为 7 位数字，且不小于 1229000',1); return; }
    if(n>3999999){ say('UID 超出 7 位有效范围，核对是否多打了一位',1); return; }
    if(mc.length<2){ say('填写服务器内角色名',1); return; }
    var b=document.getElementById('ssGo');
    b.disabled=true; b.textContent='提交中…';
    fetch(API,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tk()},body:JSON.stringify({uid:uid,mc:mc,contact:ct})})
      .then(function(r){ return r.json(); }).then(function(d){
        b.disabled=false; b.textContent='提交报名';
        if(d&&d.ok){ say('报名成功'); paint(d); return; }
        var e=d&&d.error;
        if(e==='login_required') say('登录已失效，重新登录后再报名',1);
        else if(e==='uid_taken') say('这个 UID 已经报过名',1);
        else if(e==='bad_uid') say('UID 格式不对：7 位数字，1229000 起',1);
        else if(e==='bad_mc') say('角色名至少 2 个字符',1);
        else if(e==='closed') say('报名已截止',1);
        else say('提交失败，稍后重试',1);
      }).catch(function(){ b.disabled=false; b.textContent='提交报名'; say('网络异常，稍后重试',1); });
  }
  function cancel(){
    if(!confirm('取消报名？开赛前可以重新报。')) return;
    fetch(API,{method:'DELETE',headers:hdr()}).then(function(r){ return r.json(); }).then(function(d){
      if(d&&d.ok){ say('已取消报名'); paint(d); } else { say(d&&d.error==='login_required'?'登录已失效':'取消失败，稍后重试',1); }
    }).catch(function(){ say('网络异常，稍后重试',1); });
  }
  load();
})();
</script>

`;
