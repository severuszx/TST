







const $ = s => document.querySelector(s);

function esc(s){

  return String(s==null?'':s)

    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')

    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');

}

function showToast(msg){

  const w=$('#toastWrap');

  const d=document.createElement('div');

  d.className='toast-item';

  d.textContent=msg;

  w.appendChild(d);

  setTimeout(()=>{d.style.opacity='0';d.style.transition='opacity .3s';},2200);

  setTimeout(()=>d.remove(),2600);

}

const root=document.documentElement;

function themeState(){

  const v=localStorage.getItem('tst-theme');

  return (v==='glass'||v==='dark'||v==='light')?v:'light';

}

function applyTheme(){

  const m=themeState();

  root.setAttribute('data-theme',m);

  document.body.classList.remove('drag-lock');

  try{

    const c=(m==='dark')?'#0f172a':'#f3f5f8';

    const oldMetas=document.querySelectorAll('meta[name="theme-color"],meta[name="msapplication-navbutton-color"]');

    for(let i=0;i<oldMetas.length;i++){oldMetas[i].parentNode.removeChild(oldMetas[i]);}

    const m1=document.createElement('meta');m1.name='theme-color';m1.content=c;(document.head||document.documentElement).appendChild(m1);

    const m2=document.createElement('meta');m2.name='msapplication-navbutton-color';m2.content=c;(document.head||document.documentElement).appendChild(m2);

  }catch(e){}

}

$('#themeToggle').onclick=()=>{

  const cur=themeState();

  const next=cur==='light'?'dark':'light';

  localStorage.setItem('tst-theme',next);

  applyTheme();

  if(window.sfx)window.sfx('toggle');

  if(typeof syncGlassBgUI==='function')syncGlassBgUI();

};

applyTheme();

if(typeof syncGlassBgUI==='function')syncGlassBgUI();



(function(){

  const gbBtn=document.getElementById('glassBgBtn');

  const gbPicker=document.getElementById('glassBgPicker');

  function applyGlassBg(){

    const bg=localStorage.getItem('tst-glass-bg')||'default';

    const root=document.documentElement;

    document.body.classList.toggle('glass-off',localStorage.getItem('tst-glass-off')==='1');

    document.body.classList.toggle('glass-lite',localStorage.getItem('tst-glass-lite')==='1');

    root.toggleAttribute('data-glass-dark',localStorage.getItem('tst-glass-dark')==='1');

    if(bg.indexOf('custom-')===0){

      root.setAttribute('data-gb','custom');

      const parts=bg.split('-');

      const c1=parts[1]||'dce7ff',c2=parts[2]||'f4e8fb';

      root.style.setProperty('--gb-c1','#'+c1);

      root.style.setProperty('--gb-c2','#'+c2);

      const c1in=document.getElementById('gbCustom1'),c2in=document.getElementById('gbCustom2');

      if(c1in)c1in.value='#'+c1; if(c2in)c2in.value='#'+c2;

    } else {

      root.removeAttribute('data-gb');

      if(bg!=='default'){root.setAttribute('data-gb',bg);}

    }

    const opts=document.querySelectorAll('.gb-opt');

    opts.forEach(function(o){o.classList.toggle('active',o.getAttribute('data-gb')===bg);});

    applyGlassSliders();

  }

  function applyGlassSliders(){

    const root=document.documentElement;

    const op=parseFloat(localStorage.getItem('tst-glass-op')||'18');

    const sh1=parseFloat(localStorage.getItem('tst-glass-sh1')||'40');

    const sh2=parseFloat(localStorage.getItem('tst-glass-sh2')||'16');

    const sh3=parseFloat(localStorage.getItem('tst-glass-sh3')||'12');

    const go=op/100;

    root.style.setProperty('--go1',Math.min(go*1.45,.92).toFixed(3));

    root.style.setProperty('--go2',Math.max(go*.45,.06).toFixed(3));

    root.style.setProperty('--go3',(go*.7).toFixed(3));

    root.style.setProperty('--gn1',Math.min(go*1.05,.95).toFixed(3));

    root.style.setProperty('--gb1',Math.min(go*1.6,.95).toFixed(3));

    root.style.setProperty('--gb2',Math.max(go*.55,.08).toFixed(3));

    root.style.setProperty('--gsh1',sh1+'px');

    root.style.setProperty('--gsh2',(sh2/100).toFixed(3));

    root.style.setProperty('--gsh3',sh3+'px');

    const set=function(id,val){const el=document.getElementById(id);if(el)el.textContent=val;};

    set('opVal',op+'%'); set('shVal1',sh1+'px'); set('shVal2',sh2+'%'); set('shVal3',sh3+'px');

    var pairs=[['gbOpacity','tst-glass-op',op],['gbSh1','tst-glass-sh1',sh1],['gbSh2','tst-glass-sh2',sh2],['gbSh3','tst-glass-sh3',sh3]];

    pairs.forEach(function(pair){

      const el=document.getElementById(pair[0]);

      if(el&&el.value!==String(pair[2]))el.value=pair[2];

    });

  }

  function bindSlider(id,key){

    const el=document.getElementById(id);

    if(!el)return;

    el.addEventListener('input',function(){

      localStorage.setItem(key,el.value);

      applyGlassSliders();

      var tt=document.getElementById('glassToast');

      if(tt){tt.classList.add('show');clearTimeout(tt._t);tt._t=setTimeout(function(){tt.classList.remove('show');},900);}

    });

  }

  function syncGlassBgUI(){

    const g=themeState()==='glass';

    if(gbBtn){gbBtn.style.display='';}

    if(gbPicker){gbPicker.classList.toggle('hidden',!g);}

    if(g){applyGlassBg();}

  }

  if(gbBtn){

    gbBtn.addEventListener('click',function(e){

      e.stopPropagation();

      if(themeState()==='glass'){gbPicker.classList.toggle('hidden');return;}

      const mask=document.getElementById('gbConfirmMask');

      if(mask){mask.classList.remove('hidden');const inp=document.getElementById('gbConfirmInput');if(inp){inp.value='';inp.style.borderColor='';setTimeout(function(){inp.focus();},80);}}

    });

  }

  document.addEventListener('click',function(e){

    if(gbPicker&&!gbPicker.classList.contains('hidden')&&!e.target.closest('#glassBgPicker')&&!e.target.closest('#glassBgBtn')){

      gbPicker.classList.add('hidden');

    }

  });

  const opts=document.querySelectorAll('.gb-opt');

  opts.forEach(function(o){

    o.addEventListener('click',function(){

      localStorage.setItem('tst-glass-bg',o.getAttribute('data-gb'));

      applyGlassBg();

    });

  });

  const c1in=document.getElementById('gbCustom1'),c2in=document.getElementById('gbCustom2');

  if(c1in&&c2in){

    const updatePrev=function(){

      const pv=document.getElementById('gbCustomPrev');

      if(pv)pv.style.background='linear-gradient(135deg,'+c1in.value+','+c2in.value+')';

    };

    const applyCustom=function(){

      localStorage.setItem('tst-glass-bg','custom-'+c1in.value.replace('#','')+'-'+c2in.value.replace('#',''));

      applyGlassBg();

      updatePrev();

    };

    updatePrev();

    c1in.addEventListener('input',applyCustom);

    c2in.addEventListener('input',applyCustom);

  }

  bindSlider('gbOpacity','tst-glass-op');

  bindSlider('gbSh1','tst-glass-sh1');

  bindSlider('gbSh2','tst-glass-sh2');

  bindSlider('gbSh3','tst-glass-sh3');

  function gbToast(msg){

    var tt=document.getElementById('glassToast');

    if(!tt){tt=document.createElement('div');tt.id='glassToast';tt.style.cssText='position:fixed;left:50%;bottom:30px;transform:translateX(-50%);z-index:1500;padding:9px 18px;border-radius:12px;background:rgba(255,255,255,.9);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.8);box-shadow:0 10px 30px rgba(70,90,160,.25);color:#1f2937;font-size:13px;opacity:0;transition:opacity .3s,transform .3s;pointer-events:none;';document.body.appendChild(tt);}

    tt.textContent=msg;tt.style.opacity='1';tt.style.transform='translateX(-50%) translateY(0)';

    clearTimeout(tt._t);tt._t=setTimeout(function(){tt.style.opacity='0';tt.style.transform='translateX(-50%) translateY(16px)';},1400);

  }

  

  var gbClose=document.getElementById('gbClose');

  if(gbClose){gbClose.addEventListener('click',function(){gbPicker.classList.add('hidden');});}

  

  function bindCheck(id,key,fn){

    var el=document.getElementById(id);

    if(!el)return;

    el.checked=localStorage.getItem(key)==='1';

    el.addEventListener('change',function(){

      localStorage.setItem(key,el.checked?'1':'0');

      applyGlassBg();

      if(fn)fn(el.checked);

      gbToast(el.checked?'已开启':'已关闭');

    });

  }

  bindCheck('gbOff','tst-glass-off');

  bindCheck('gbLite','tst-glass-lite');

  bindCheck('gbDark','tst-glass-dark');

  

  var presetMap={soft:8,normal:18,strong:34};

  document.querySelectorAll('#gbPresetSeg .gb-seg-btn').forEach(function(b){

    b.addEventListener('click',function(){

      document.querySelectorAll('#gbPresetSeg .gb-seg-btn').forEach(function(x){x.classList.remove('active');});

      b.classList.add('active');

      var op=presetMap[b.getAttribute('data-preset')];

      localStorage.setItem('tst-glass-op',op);

      applyGlassSliders();

      gbToast('强度预设：'+(b.textContent||''));

    });

  });

  

  var gbRandom=document.getElementById('gbRandom');

  if(gbRandom){

    gbRandom.addEventListener('click',function(){

      var bgs=['default','aurora','sunset','mint','cyber','forest','ocean','sakura'];

      var bg=bgs[Math.floor(Math.random()*bgs.length)];

      var op=6+Math.floor(Math.random()*40);

      var sh1=20+Math.floor(Math.random()*40);

      var sh2=8+Math.floor(Math.random()*20);

      var sh3=0+Math.floor(Math.random()*24)-8;

      localStorage.setItem('tst-glass-bg',bg);

      localStorage.setItem('tst-glass-op',op);

      localStorage.setItem('tst-glass-sh1',sh1);

      localStorage.setItem('tst-glass-sh2',sh2);

      localStorage.setItem('tst-glass-sh3',sh3);

      applyGlassBg();

      gbToast('已随机一套主题');

    });

  }

  

  var gbReset=document.getElementById('gbReset');

  if(gbReset){

    gbReset.addEventListener('click',function(){

      ['tst-glass-bg','tst-glass-op','tst-glass-sh1','tst-glass-sh2','tst-glass-sh3','tst-glass-off','tst-glass-lite','tst-glass-dark'].forEach(function(k){localStorage.removeItem(k);});

      ['gbOff','gbLite','gbDark'].forEach(function(id){var el=document.getElementById(id);if(el)el.checked=false;});

      applyGlassBg();

      gbToast('已恢复默认设置');

    });

  }

  

  var gbShare=document.getElementById('gbShare');

  if(gbShare){

    function readGlassSettings(){

      var o={};

      o.bg=localStorage.getItem('tst-glass-bg')||'default';

      o.op=localStorage.getItem('tst-glass-op')||'18';

      o.sh1=localStorage.getItem('tst-glass-sh1')||'40';

      o.sh2=localStorage.getItem('tst-glass-sh2')||'16';

      o.sh3=localStorage.getItem('tst-glass-sh3')||'12';

      o.off=localStorage.getItem('tst-glass-off')||'0';

      o.lite=localStorage.getItem('tst-glass-lite')||'0';

      o.dark=localStorage.getItem('tst-glass-dark')||'0';

      return o;

    }

    function b64Encode(s){try{return btoa(unescape(encodeURIComponent(s)));}catch(e){return '';}}

    function b64Decode(s){try{return decodeURIComponent(escape(atob(s)));}catch(e){return '';}}

    gbShare.addEventListener('click',function(){

      var code='TSTGLASS-'+b64Encode(JSON.stringify(readGlassSettings()));

      var row=document.getElementById('gbShareRow'),inp=document.getElementById('gbShareCode');

      if(row)row.style.display='flex';

      if(inp){inp.value=code;inp.select();}

      gbToast('分享码已生成，可复制给好友');

    });

    var gbShareCopy=document.getElementById('gbShareCopy');

    if(gbShareCopy){

      gbShareCopy.addEventListener('click',function(){

        var inp=document.getElementById('gbShareCode');

        if(!inp)return;

        inp.select();

        try{document.execCommand('copy');gbToast('已复制');}

        catch(e){gbToast('复制失败，请手动复制');}

      });

    }

    var gbShareApply=document.getElementById('gbShareApply');

    if(gbShareApply){

      gbShareApply.addEventListener('click',function(){

        var inp=document.getElementById('gbShareIn');

        if(!inp)return;

        var v=(inp.value||'').trim();

        var m=v.match(/^TSTGLASS-(.+)$/);

        if(!m){gbToast('分享码无效');return;}

        var json=b64Decode(m[1]);

        var o=null;

        try{o=JSON.parse(json);}catch(e){}

        if(!o){gbToast('分享码无效');return;}

        if(o.bg)localStorage.setItem('tst-glass-bg',o.bg);

        if(o.op)localStorage.setItem('tst-glass-op',o.op);

        if(o.sh1)localStorage.setItem('tst-glass-sh1',o.sh1);

        if(o.sh2)localStorage.setItem('tst-glass-sh2',o.sh2);

        if(o.sh3)localStorage.setItem('tst-glass-sh3',o.sh3);

        if(o.off)localStorage.setItem('tst-glass-off',o.off);

        if(o.lite)localStorage.setItem('tst-glass-lite',o.lite);

        if(o.dark)localStorage.setItem('tst-glass-dark',o.dark);

        applyGlassBg();

        gbToast('已应用分享主题');

      });

    }

  }

  applyGlassBg();

  window.syncGlassBgUI=syncGlassBgUI;

})();



(function(){

  const link=document.getElementById('debugLink');

  if(!link)return;

  let dbBound=false;

  function dbBind(){

    if(dbBound)return;dbBound=true;

    const input=document.getElementById('debugInput');

    const ok=document.getElementById('debugOk');

    const cancel=document.getElementById('debugCancel');

    const hint=document.getElementById('debugHint');

    if(!input||!ok||!cancel||!hint)return;

    function close(){const mask=document.getElementById('debugMask');if(mask)mask.classList.add('hidden');}

    function showInfo(title,body){

      const el=document.getElementById('infoTitle');if(el)el.textContent=title;

      const b=document.getElementById('infoBody');if(b)b.innerHTML=body;

      const m=document.getElementById('infoMask');if(m)m.classList.remove('hidden');

    }

    function gpuName(){

      try{

        const gl=document.createElement('canvas').getContext('webgl');

        if(!gl)return '未知';

        const ext=gl.getExtension('WEBGL_debug_renderer_info');

        return ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||'未知'):'未知';

      }catch(e){return '未知';}

    }

    function perfData(){

      const mem=navigator.deviceMemory?String(navigator.deviceMemory)+' GB':'未知';

      const conn=navigator.connection||{};

      const net=String(conn.effectiveType||'未知')+(conn.downlink?(' · '+conn.downlink+'Mbps'):'');

      return '<b>处理器核心：</b>'+String(navigator.hardwareConcurrency||'未知')+' 核<br><b>设备内存：</b>'+mem+'<br><b>显卡：</b>'+gpuName()+'<br><b>网络：</b>'+net+'<br><b>屏幕：</b>'+screen.width+'×'+screen.height;

    }

    function devData(){

      return '<b>UA：</b>'+navigator.userAgent.slice(0,150)+'…<br><b>窗口：</b>'+innerWidth+'×'+innerHeight+' · DPR '+devicePixelRatio+'<br><b>语言：</b>'+navigator.language+'<br><b>当前主题：</b>'+themeState()+'<br><b>强制模式：</b>'+(localStorage.getItem('tst_force_mode')||'自动');

    }

    function submit(){

      const code=(input.value||'').trim().toUpperCase();

      if(!code){hint.textContent='请输入调试代码';hint.style.color='#dc2626';return;}

      const vf=function(u){return fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code})}).then(function(r){return r.json();});};

      vf('https://theslowtide.pages.dev/api/debug/verify').then(function(d){if(d&&d.ok){return d;}return vf('https://theslowtidefk.pages.dev/api/debug/verify');})

      .then(d=>{

        if(!d||!d.ok){hint.textContent='调试代码无效，请重试';hint.style.color='#dc2626';return;}

        const feat=d.feature;

        if(feat==='glass'){

          const mask=document.getElementById('gbConfirmMask');

          if(mask){mask.classList.remove('hidden');const inp=document.getElementById('gbConfirmInput');if(inp){inp.value='';inp.style.borderColor='';setTimeout(function(){inp.focus();},80);}}

          close();

        } else if(feat==='light'){

          localStorage.setItem('tst-theme','light');location.reload();

        } else if(feat==='desktop'){

          localStorage.setItem('tst_force_mode','desktop');

          if(location.pathname.indexOf('mobile.html')>-1){location.href='index.html?m=0';}

          else{location.reload();}

        } else if(feat==='mobile'){

          localStorage.removeItem('tst_force_mode');

          if(close) close(); showInfo('提示','手机与电脑已合并为同一页面，无需切换。');

        } else if(feat==='perf'){

          close();showInfo('性能面板',perfData());

        } else if(feat==='dev'){

          close();showInfo('开发者信息',devData());

        } else if(feat==='bench3d'){

          close();openBench3D();

        } else if(feat==='chat'){

          close();switchPage('chat');if(window.chatInit)chatInit();

        } else if(feat==='reset'){

          localStorage.removeItem('tst_force_mode');close();location.reload();

        }

      })

      .catch(()=>{hint.textContent='验证服务暂时不可用，请稍后重试';hint.style.color='#dc2626';});

    }

    ok.addEventListener('click',submit);

    cancel.addEventListener('click',close);

    input.addEventListener('keydown',function(e){if(e.key==='Enter')submit();if(e.key==='Escape')close();});

    document.addEventListener('click',function(e){const mask=document.getElementById('debugMask');if(mask&&e.target===mask)close();});

  }

  link.addEventListener('click',function(){

    const mask=document.getElementById('debugMask');if(!mask)return;

    mask.classList.remove('hidden');

    const input=document.getElementById('debugInput');

    const hint=document.getElementById('debugHint');

    if(input)input.value='';

    if(hint){hint.textContent='输入调试代码可激活对应功能';hint.style.color='#9ca3af';}

    dbBind();

    setTimeout(function(){const i=document.getElementById('debugInput');if(i)i.focus();},50);

  });

})();


function openBench3D(){
  const mask=document.getElementById('benchMask');
  if(!mask)return;
  mask.classList.remove('hidden');
  const canvas=document.getElementById('benchCanvas');
  if(!canvas)return;
  const gpuEl=document.getElementById('benchGpu'),fpsEl=document.getElementById('benchFps'),
        msEl=document.getElementById('benchMs'),stEl=document.getElementById('benchStats'),
        fill=document.getElementById('benchFill'),note=document.getElementById('benchNote');
  let gl=null;
  try{ gl=canvas.getContext('webgl',{antialias:true,powerPreference:'high-performance'}); }catch(e){}
  if(!gl){ try{ gl=canvas.getContext('experimental-webgl'); }catch(e){} }
  if(!gl){ note.textContent='当前浏览器不支持 WebGL，无法运行测试'; if(fill)fill.style.width='100%'; return; }
  let gpuName='未知';
  try{ const ext=gl.getExtension('WEBGL_debug_renderer_info');
    if(ext)gpuName=String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||'未知'); }catch(e){}
  if(gpuEl)gpuEl.textContent=gpuName;
  
  const vsrc='attribute vec3 aPos;attribute vec3 aNor;attribute vec3 aCol;uniform mat4 uM,uVP;uniform vec3 uCam;varying vec3 vN;varying vec3 vP;varying vec3 vC;varying vec3 vV;void main(){vN=mat3(uM)*aNor;vC=aCol;vec4 wp=uM*vec4(aPos,1.0);vP=wp.xyz;vV=uCam-wp.xyz;gl_Position=uVP*wp;}';
  const fsrc='precision mediump float;uniform vec3 uL[16];varying vec3 vN;varying vec3 vP;varying vec3 vC;varying vec3 vV;void main(){vec3 n=normalize(vN);vec3 v=normalize(vV);float fr=pow(1.0-max(dot(n,v),0.0),2.0)*0.22;vec3 acc=vec3(0.045,0.085,0.18)+vC*0.35;for(int i=0;i<16;i++){vec3 l=normalize(uL[i]);float d=max(dot(n,l),0.0);float s=pow(max(dot(reflect(-l,n),v),0.0),20.0+float(i)*3.0);float dd=0.40-float(i)*0.024;float ss=0.90-float(i)*0.055;acc+=vC*d*max(dd,0.015)+vec3(1.0,0.92,0.85)*s*max(ss,0.035);}acc+=vec3(0.5,0.42,0.85)*fr;gl_FragColor=vec4(acc,1.0);}';
  const pvs='attribute vec3 aPos;attribute vec3 aCol;attribute float aSize;uniform mat4 uVP;varying vec3 vC;void main(){vC=aCol;gl_Position=uVP*vec4(aPos,1.0);gl_PointSize=aSize;}';
  const pfs='precision mediump float;varying vec3 vC;void main(){vec2 q=gl_PointCoord-0.5;float a=1.0-smoothstep(0.02,0.5,length(q)*2.0);gl_FragColor=vec4(vC,a);}';
  function mkShader(t,sr){const sh=gl.createShader(t);gl.shaderSource(sh,sr);gl.compileShader(sh);return sh;}
  function mkProg(vs,fs){const pr=gl.createProgram();const vs2=mkShader(gl.VERTEX_SHADER,vs),fs2=mkShader(gl.FRAGMENT_SHADER,fs);gl.attachShader(pr,vs2);gl.attachShader(pr,fs2);gl.linkProgram(pr);
    if(!gl.getShaderParameter(vs2,gl.COMPILE_STATUS)){note.textContent='顶点着色器失败: '+gl.getShaderInfoLog(vs2);}
    if(!gl.getShaderParameter(fs2,gl.COMPILE_STATUS)){note.textContent='片元着色器失败: '+gl.getShaderInfoLog(fs2);}
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){note.textContent='链接失败: '+gl.getProgramInfoLog(pr);}
    return pr;}
  const meshP=mkProg(vsrc,fsrc),partP=mkProg(pvs,pfs);
  gl.useProgram(meshP);
  const uM=gl.getUniformLocation(meshP,'uM'),uVP=gl.getUniformLocation(meshP,'uVP'),uCam=gl.getUniformLocation(meshP,'uCam');
  const uL=gl.getUniformLocation(meshP,'uL[0]');
    if(!uL){note.textContent='着色器光源数组未激活（驱动优化异常），模型可能不可见';}
  const loc=gl.getAttribLocation(meshP,'aPos'),locN=gl.getAttribLocation(meshP,'aNor'),locC=gl.getAttribLocation(meshP,'aCol');
  const pVP=gl.getUniformLocation(partP,'uVP'),pPosL=gl.getAttribLocation(partP,'aPos'),
        pColL=gl.getAttribLocation(partP,'aCol'),pSzL=gl.getAttribLocation(partP,'aSize');
  function buildSphere(seg){
    const lon=seg,lat=seg>>1;const pos=[],nor=[],col=[],idx=[];
    for(let j=0;j<=lat;j++){const phi=Math.PI*(0.5-j/lat);
      for(let i=0;i<=lon;i++){const th=2*Math.PI*i/lon;
        const x=Math.cos(phi)*Math.cos(th),y=Math.sin(phi),z=Math.cos(phi)*Math.sin(th);
        pos.push(x,y,z);nor.push(x,y,z);}}
    for(let j=0;j<lat;j++)for(let i=0;i<lon;i++){
      const a=j*(lon+1)+i,b=a+1,c=(j+1)*(lon+1)+i,d=c+1;
      idx.push(a,b,c,b,d,c);}
    return {pos:new Float32Array(pos),nor:new Float32Array(nor),col:new Float32Array(col),idx:new Uint16Array(idx),tri:lat*lon*2};
  }
  function buildTorus(maj,tube,segT,segR){
    const pos=[],nor=[],col=[],idx=[];
    for(let j=0;j<=segR;j++){const vr=j/segR*2*Math.PI;
      for(let i=0;i<=segT;i++){const hu=i/segT*2*Math.PI;
        const cx=Math.cos(hu),sx=Math.sin(hu),cv=Math.cos(vr),sv=Math.sin(vr);
        const x=(maj+tube*cv)*cx,y=tube*sv,z=(maj+tube*cv)*sx;
        pos.push(x,y,z);nor.push(cv*cx,sv,cv*sx);}}
    for(let j=0;j<segR;j++)for(let i=0;i<segT;i++){
      const a=j*(segT+1)+i,b=a+1,c=(j+1)*(segT+1)+i,d=c+1;
      idx.push(a,b,c,b,d,c);}
    return {pos:new Float32Array(pos),nor:new Float32Array(nor),col:new Float32Array(col),idx:new Uint16Array(idx),tri:segT*segR*2};
  }
  
  const core=buildSphere(320);
  const orbA=[],orbB=[];
  for(let i=0;i<20;i++)orbA.push(buildSphere(256));
  for(let i=0;i<10;i++)orbB.push(buildSphere(192));
  const rings=[buildTorus(3.7,0.30,192,64),buildTorus(3.2,0.26,160,48),buildTorus(2.75,0.22,128,40),
               buildTorus(2.35,0.18,112,36),buildTorus(2.0,0.15,96,32),buildTorus(1.7,0.12,80,28),
               buildTorus(1.45,0.10,64,24),buildTorus(1.2,0.08,48,20)];
  function mkBuf(d){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b;}
  function mkIdx(d){const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,d,gl.STATIC_DRAW);return b;}
  function makeMesh(o,tint){
    const col=new Float32Array(o.col.length);
    for(let i=0;i<o.col.length;i+=3){
      col[i]=Math.max(0,Math.min(1,o.col[i]+(tint[0]-0.5)));
      col[i+1]=Math.max(0,Math.min(1,o.col[i+1]+(tint[1]-0.5)));
      col[i+2]=Math.max(0,Math.min(1,o.col[i+2]+(tint[2]-0.5)));
    }
    return {pos:mkBuf(o.pos),nor:mkBuf(o.nor),col:mkBuf(col),idx:mkIdx(o.idx),n:o.idx.length,tri:o.tri};
  }
  const coreM=makeMesh(core,[0.30,0.55,0.95]);
  const tA=[[0.85,0.30,0.25],[0.25,0.75,0.65],[0.65,0.40,0.90],[0.90,0.65,0.20],[0.30,0.60,0.95],[0.75,0.30,0.55],[0.40,0.80,0.30],[0.95,0.55,0.35],[0.35,0.70,0.90],[0.60,0.45,0.95],[0.90,0.35,0.55],[0.30,0.85,0.85],[0.55,0.35,0.75],[0.85,0.75,0.30],[0.35,0.55,0.85],[0.80,0.50,0.70],[0.25,0.65,0.80],[0.90,0.75,0.50],[0.55,0.85,0.40],[0.70,0.35,0.60]];
  const orbAM=orbA.map(function(o,i){return makeMesh(o,tA[i]);});
  const tB=[[0.55,0.75,1.0],[0.85,0.80,0.40],[0.70,0.45,1.0],[0.40,1.0,0.75],[1.0,0.60,0.45],[0.55,0.55,1.0],[0.35,0.85,0.55],[0.95,0.70,0.65],[0.50,0.40,0.85],[0.80,0.90,0.35]];
  const orbBM=orbB.map(function(o,i){return makeMesh(o,tB[i]);});
  const tR=[[0.85,0.72,0.30],[0.35,0.85,0.95],[0.90,0.40,0.60],[0.55,0.90,0.70],[0.70,0.45,0.90],[0.95,0.65,0.40],[0.45,0.80,0.65],[0.85,0.55,0.80]];
  const ringM=rings.map(function(o,i){return makeMesh(o,tR[i]);});
  
  const DN=5000,dPos=new Float32Array(DN*3),dCol=new Float32Array(DN*3),dSz=new Float32Array(DN),dP=new Float32Array(DN),dR=new Float32Array(DN),dX=new Float32Array(DN),dZ=new Float32Array(DN);
  for(let i=0;i<DN;i++){
    const r=7+Math.random()*24,th=Math.random()*6.283,ph=Math.acos(Math.random()*2-1);
    dPos[i*3]=r*Math.sin(ph)*Math.cos(th);dPos[i*3+1]=r*Math.cos(ph)*0.7;dPos[i*3+2]=r*Math.sin(ph)*Math.sin(th);
    const b=0.3+Math.random()*0.7;dCol[i*3]=b*0.6;dCol[i*3+1]=b*0.7;dCol[i*3+2]=b;
    dSz[i]=1+Math.random()*2.4;dP[i]=Math.random()*6.283;
    dR[i]=r;dX[i]=0.5+Math.random()*1.5;dZ[i]=0.5+Math.random()*1.5;
  }
  const dB=gl.createBuffer(),dColB=gl.createBuffer(),dSzB=gl.createBuffer();
  function setMesh(b){gl.bindBuffer(gl.ARRAY_BUFFER,b.pos);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,b.nor);gl.enableVertexAttribArray(locN);gl.vertexAttribPointer(locN,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,b.col);gl.enableVertexAttribArray(locC);gl.vertexAttribPointer(locC,3,gl.FLOAT,false,0,0);}
  
  const STEPS=[[1,12,8],[2,12,8],[3,9,9],[4,6,10],[5,4,10],[6,3,10]];
  let curPasses=12;
  const fov=48*Math.PI/180,zn=0.1,zf=120;
  const proj=new Float32Array(16);proj[0]=1/(Math.tan(fov/2));proj[5]=1/Math.tan(fov/2);proj[10]=(zf+zn)/(zn-zf);proj[11]=-1;proj[14]=2*zf*zn/(zn-zf);
  const m4=function(){const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m;};
  function mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];}return o;}
  function lookAt(eye,tg){
    const f=[tg[0]-eye[0],tg[1]-eye[1],tg[2]-eye[2]];const fl=Math.sqrt(f[0]*f[0]+f[1]*f[1]+f[2]*f[2])||1;
    f[0]/=fl;f[1]/=fl;f[2]/=fl;
    const r=[-f[2],0,f[0]];const rl=Math.sqrt(r[0]*r[0]+r[1]*r[1]+r[2]*r[2])||1;r[0]/=rl;r[1]/=rl;r[2]/=rl;
    const u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
    const m=m4();m[0]=r[0];m[1]=u[0];m[2]=-f[0];m[4]=r[1];m[5]=u[1];m[6]=-f[1];m[8]=r[2];m[9]=u[2];m[10]=-f[2];
    m[12]=-(r[0]*eye[0]+r[1]*eye[1]+r[2]*eye[2]);m[13]=-(u[0]*eye[0]+u[1]*eye[1]+u[2]*eye[2]);m[14]=f[0]*eye[0]+f[1]*eye[1]+f[2]*eye[2];
    return m;}
  
  const baseW=1280,baseH=720;
  function applyRes(mult){
    canvas.width=Math.round(baseW*mult);canvas.height=Math.round(baseH*mult);
    gl.viewport(0,0,canvas.width,canvas.height);
    let tt=core.tri;
    for(let i=0;i<20;i++)tt+=orbA[i].tri;
    for(let i=0;i<10;i++)tt+=orbB[i].tri;
    for(let i=0;i<8;i++)tt+=rings[i].tri;
    if(stEl)stEl.textContent=tt.toLocaleString()+' 三角 · 16 光源 · '+canvas.width+'×'+canvas.height;}
  applyRes(1);
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
  let running=true,raf=0,last=performance.now();
  let stepIdx=0,stepFrames=0,stepAcc=0,stepT=0,allDone=false;
  const results=[];
  let glErrShown=false;
  let triTotal=core.tri;
  for(let i=0;i<20;i++)triTotal+=orbA[i].tri;
  for(let i=0;i<10;i++)triTotal+=orbB[i].tri;
  for(let i=0;i<8;i++)triTotal+=rings[i].tri;
  const lights=[[4.2,3.2,4.2],[0.3,2.8,0.3],[-3.4,1.4,-2.4],[2.8,-0.6,-2.8],[0.0,0.7,4.0],[-3.0,0.4,2.4],[1.7,-0.9,-3.4],[-1.3,1.7,3.0],[0.9,-1.5,-2.1],[-2.2,-1.2,1.6],[2.4,2.0,-1.0],[-1.8,-2.4,-1.2],[3.4,0.2,0.8],[-0.6,2.6,-2.8],[1.2,-2.0,2.6],[-2.8,-0.8,0.4]];
  function renderFrame(t){
    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0.008,0.012,0.026,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const ang=t*0.10;
    const eye=[Math.cos(ang)*8.6,1.9+Math.sin(t*0.2)*0.8,Math.sin(ang)*8.6];
    const vp=mul(proj,lookAt(eye,[0,0.1,0]));
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    gl.useProgram(partP);gl.uniformMatrix4fv(pVP,false,vp);
    for(let i=0;i<DN;i++){
      const ph=dP[i]*6.283,th=t*0.32+ph;
      const rr=dR[i],c=Math.cos(th),sn=Math.sin(th);
      dPos[i*3]=c*rr*dX[i];dPos[i*3+1]=Math.sin(t*0.55+ph*2.1)*rr*0.6;dPos[i*3+2]=sn*rr*dZ[i];
      const fl=0.4+0.6*(0.5+0.5*Math.sin(t*1.6+ph));
      dCol[i*3]=0.5*fl;dCol[i*3+1]=0.6*fl;dCol[i*3+2]=0.85*fl;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,dB);gl.bufferData(gl.ARRAY_BUFFER,dPos,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(pPosL);gl.vertexAttribPointer(pPosL,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,dColB);gl.bufferData(gl.ARRAY_BUFFER,dCol,gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(pColL);gl.vertexAttribPointer(pColL,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,dSzB);gl.bufferData(gl.ARRAY_BUFFER,dSz,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(pSzL);gl.vertexAttribPointer(pSzL,1,gl.FLOAT,false,0,0);
    gl.drawArrays(gl.POINTS,0,DN);
    gl.disable(gl.BLEND);
    
    for(let pass=0;pass<curPasses;pass++){
      if(pass>0){const off=(pass-1)*0.0012;vp[12]+=off;vp[13]-=off*0.5;}
      gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    gl.useProgram(meshP);
    gl.uniformMatrix4fv(uVP,false,vp);
    gl.uniform3fv(uCam,eye);
    const lf=new Float32Array(48);for(let i=0;i<16;i++){lf[i*3]=lights[i][0];lf[i*3+1]=lights[i][1];lf[i*3+2]=lights[i][2];}
    gl.uniform3fv(uL,lf);
    const mx=m4();const c=Math.cos(t*0.28),sn=Math.sin(t*0.28);
    mx[0]=c;mx[2]=sn;mx[8]=-sn;mx[10]=c;
    gl.uniformMatrix4fv(uM,false,mx);
    setMesh(coreM);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,coreM.idx);gl.drawElements(gl.TRIANGLES,coreM.n,gl.UNSIGNED_SHORT,0);
    for(let i=0;i<20;i++){
      const om=orbAM[i];const ph=i*0.31;const rad=3.7+(i%10)*0.52;
      const oxm=m4();const cc=Math.cos(t*0.26+ph),ss=Math.sin(t*0.26+ph);const r=1.0-(i%5)*0.07;
      oxm[0]=cc*r;oxm[2]=ss*r;oxm[8]=-ss*r;oxm[10]=cc*r;
      oxm[12]=Math.cos(t*0.38+ph)*rad;oxm[13]=Math.sin(t*0.48+ph*1.7)*0.35;oxm[14]=Math.sin(t*0.38+ph)*rad;
      gl.uniformMatrix4fv(uM,false,oxm);
      setMesh(om);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,om.idx);gl.drawElements(gl.TRIANGLES,om.n,gl.UNSIGNED_SHORT,0);
    }
    for(let i=0;i<10;i++){
      const om=orbBM[i];const ph=i*0.63;const rad=5.6+(i%5)*0.75;
      const oxm=m4();const cc=Math.cos(t*0.2+ph),ss=Math.sin(t*0.2+ph);const r=0.58;
      oxm[0]=cc*r;oxm[2]=ss*r;oxm[8]=-ss*r;oxm[10]=cc*r;
      oxm[12]=Math.cos(t*0.3+ph)*rad;oxm[13]=Math.sin(t*0.4+ph*2.3)*0.5;oxm[14]=Math.sin(t*0.3+ph)*rad;
      gl.uniformMatrix4fv(uM,false,oxm);
      setMesh(om);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,om.idx);gl.drawElements(gl.TRIANGLES,om.n,gl.UNSIGNED_SHORT,0);
    }
    for(let i=0;i<8;i++){
      const rm=m4();const tilt=[0.5,-0.42,0.9,1.25,0.3,-0.8,-0.55,1.1][i];
      rm[0]=Math.cos(t*0.16);rm[2]=Math.sin(t*0.16);rm[8]=-Math.sin(t*0.16);rm[10]=Math.cos(t*0.16);
      const tm=m4();const rc=Math.cos(tilt),rs=Math.sin(tilt);
      tm[0]=rc;tm[4]=rs;tm[9]=-rs;tm[10]=rc;
      gl.uniformMatrix4fv(uM,false,mul(rm,tm));
      setMesh(ringM[i]);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ringM[i].idx);gl.drawElements(gl.TRIANGLES,ringM[i].n,gl.UNSIGNED_SHORT,0);
    }
      if(!glErrShown){const gerr=gl.getError();if(gerr!==gl.NO_ERROR){glErrShown=true;note.textContent='GL 错误 0x'+gerr.toString(16)+'（继续运行）';}}
    }
  }
  function tick(now){
    if(!running)return;
    const dt=Math.min((now-last)/1000,0.1);last=now;
    const t=now/1000;
    renderFrame(t);
    const step=STEPS[stepIdx];
    if(step[1]!==curPasses){curPasses=step[1];}
    const curFps=1/Math.max(dt,1e-4);
    if(fpsEl)fpsEl.textContent=String(Math.round(curFps));
    if(msEl)msEl.textContent=(dt*1000).toFixed(1)+' ms';
    if(stEl)stEl.textContent=triTotal.toLocaleString()+' 三角×'+curPasses+' · 16 光源 · '+canvas.width+'×'+canvas.height+' · '+step[0]+'x';
    if(allDone){raf=requestAnimationFrame(tick);return;}
    stepT+=dt;stepFrames++;stepAcc+=dt;
    if(fill)fill.style.width=(Math.min(stepT/step[2],1)*100).toFixed(0)+'%';
    if(stepFrames===1){try{const px=new Uint8Array(4);gl.readPixels(canvas.width>>1,canvas.height>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(note)note.textContent='档位 '+step[0]+'/'+STEPS.length+' · 中心像素 '+px[0]+','+px[1]+','+px[2]+'（深=模型未画）';}catch(e){}}if(note&&stepFrames>1)note.textContent='档位 '+step[0]+'/'+STEPS.length+' · '+step[0]+'x（超采样）· '+Math.min(Math.ceil(step[2]-stepT),step[2])+'s · 本档平均 '+(stepFrames>0?Math.round(stepFrames/stepAcc):0)+' FPS';
    if(stepT>=step[2]){
      const avg=stepFrames/stepAcc;
      results.push({mult:step[0],fps:avg});
      stepIdx++;
      if(stepIdx<STEPS.length){
        applyRes(STEPS[stepIdx][0]);
        stepT=0;stepFrames=0;stepAcc=0;
      }else{allDone=true;finish();}
    }
    raf=requestAnimationFrame(tick);
  }
  function finish(){
    if(fill)fill.style.width='100%';
    let grade;
    const r6=results[5],r5=results[4],r4=results[3],r3=results[2],r2=results[1],r1=results[0];
    if(r6&&r6.fps>=8&&r4&&r4.fps>=15){grade='S+（究极旗舰）— 6x 超采样仍可运行';}
    else if(r4&&r4.fps>=20){grade='S（旗舰）— 4x 超采样仍流畅';}
    else if(r4&&r4.fps>=10){grade='A（高性能）— 4x 超采样可流畅运行';}
    else if(r3&&r3.fps>=13){grade='B（主流）— 3x 超采样流畅，4x 压力较大';}
    else if(r2&&r2.fps>=13){grade='C（入门）— 2x 超采样流畅';}
    else{grade='D（受限）— 建议降低渲染与光影设置';}
    const line=results.map(function(r){return r.mult+'x:'+Math.round(r.fps*1.5)+'fps'}).join(' · ');
    if(fpsEl)fpsEl.textContent=String(Math.round(results[results.length-1].fps*1.5));
    if(note)note.textContent='测试完成 · '+line+' · 评级 '+grade+'（Esc 关闭）';
  }
  function close(){
    running=false;if(raf)cancelAnimationFrame(raf);
    const m=document.getElementById('benchMask');if(m)m.classList.add('hidden');
    document.removeEventListener('keydown',onKey);
  }
  function onKey(e){if(e.key==='Escape')close();}
  document.addEventListener('keydown',onKey);
  const cc=document.getElementById('benchClose');
  if(cc){cc.onclick=close;}
  
  window.__benchSync=function(N){
    const t0=performance.now();
    for(let i=0;i<N;i++)renderFrame(t0/1000+i*0.016);
    const el=performance.now()-t0;
    return (N*1000/el).toFixed(1);
  };
  window.__benchApplyRes=applyRes;
  raf=requestAnimationFrame(tick);
}


(function(){

  const im=document.getElementById('infoMask');

  if(!im)return;

  const c=document.getElementById('infoClose');

  if(c)c.onclick=function(){im.classList.add('hidden');};

  im.addEventListener('click',function(e){if(e.target===im)im.classList.add('hidden');});

})();



(function(){

  function isGlass(){return themeState()==='glass';}

  function dragMode(){return localStorage.getItem('tst-drag-mode')||'grid';}

  const GAP=16;

  function isDragGrid(g){return g&&g.classList&&(g.classList.contains('card-grid')||g.id==='feedList'||g.classList.contains('tool-grid'));}

  function nsOf(g){

    if(g.id)return g.id;

    if(g.closest&&g.closest('#toolList'))return 'toolList';

    return 'home';

  }

  function orderKeyOf(g){return 'tst-card-order-'+nsOf(g);}

  function freeKeyOf(g){return 'tst-card-free-'+nsOf(g);}

  function cardEls(g){

    return [].slice.call(g.children).filter(function(c){return c.classList&&(c.classList.contains('card')||c.classList.contains('tool-card'));});

  }

  function cols(g){return g.clientWidth>=700?2:1;}

  function cardWidth(g){const gw=g.clientWidth;return gw>=700?(gw-GAP)/2:gw;}

  function posOf(g,i){const cards=cardEls(g);const c=cols(g),cw=cardWidth(g),ch=(cards[0]&&cards[0].offsetHeight)?cards[0].offsetHeight:118;return {x:(i%c)*(cw+GAP),y:Math.floor(i/c)*(ch+GAP)};}

  function tagCards(g){cardEls(g).forEach(function(c,i){c.setAttribute('data-card-id',nsOf(g)+'-sc'+i);});}

  function applyOrder(g,order){

    const cards=cardEls(g);

    cards.forEach(function(card){

      const i=order.indexOf(card.getAttribute('data-card-id'));

      const p=posOf(g,i<0?0:i);

      card.style.width=cardWidth(g)+'px';

      card.style.left=p.x+'px';card.style.top=p.y+'px';

      card.style.transform='';

    });

    updateH(g);

  }

  function updateH(g){

    let mb=0;

    cardEls(g).forEach(function(c){const b=c.offsetTop+c.offsetHeight;if(b>mb)mb=b;});

    g.style.height=(mb+GAP)+'px';

  }

  function layoutInit(g){

    const cards=cardEls(g);

    if(!cards.length)return;

    tagCards(g);

    if(dragMode()==='free'){

      let fp={};try{fp=JSON.parse(localStorage.getItem(freeKeyOf(g))||'null');}catch(e){}

      if(!fp)fp={};

      cards.forEach(function(card,i){

        const id=card.getAttribute('data-card-id');

        card.style.width=cardWidth(g)+'px';

        if(fp[id]){card.style.left=fp[id][0]+'px';card.style.top=fp[id][1]+'px';}

        else{const p=posOf(g,i);card.style.left=p.x+'px';card.style.top=p.y+'px';}

        card.style.transform='';

      });

    }else{

      let order=[];try{order=JSON.parse(localStorage.getItem(orderKeyOf(g))||'null');}catch(e){}

      if(!Array.isArray(order)||order.length!==cards.length){order=cards.map(function(c){return c.getAttribute('data-card-id');});}

      applyOrder(g,order);

    }

    updateH(g);

  }

  function resetCardFree(g){

    cardEls(g).forEach(function(card){

      card.style.left='';card.style.top='';card.style.width='';card.style.transition='';card.style.zIndex='';card.style.transform='';

      card.classList.remove('dragging');

    });

    g.style.height='';

  }

  function allGrids(){return [].slice.call(document.querySelectorAll('.card-grid,#feedList,.tool-grid')).filter(function(g){return g.clientWidth;});}

  function refreshAll(){allGrids().forEach(function(g){if(isGlass())layoutInit(g);else resetCardFree(g);});}

  

  var actx=null,lastSwap=0,sfxThrottle=0,lastDragMove=0,lastEdgeSfx=0;

  function sfx(kind){

    if(!isGlass())return;

    var now=Date.now();

    if(now-sfxThrottle<40)return;

    sfxThrottle=now;

    try{

      if(!actx){actx=new (window.AudioContext||window.webkitAudioContext)();}

      if(actx.state==='suspended'){actx.resume();}

      var t=actx.currentTime;

      function tone(f0,f1,dur,vol,delay){

        var o=actx.createOscillator(),g=actx.createGain(),lp=actx.createBiquadFilter();

        o.type='sine';

        o.frequency.setValueAtTime(f0,t+delay);

        o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+delay+dur);

        g.gain.setValueAtTime(0.0001,t+delay);

        g.gain.exponentialRampToValueAtTime(vol,t+delay+0.008);

        g.gain.exponentialRampToValueAtTime(0.0001,t+delay+dur);

        lp.type='lowpass';lp.frequency.value=4200;

        o.connect(lp);lp.connect(g);g.connect(actx.destination);

        o.start(t+delay);o.stop(t+delay+dur+0.04);

      }

      if(kind==='grab'){tone(300,620,0.09,0.13,0);tone(880,1260,0.05,0.045,0.02);}

      else if(kind==='swap'){tone(620,940,0.07,0.09,0);tone(940,1280,0.06,0.06,0.05);tone(520,760,0.05,0.045,0.1);}

      else if(kind==='drop'){tone(420,170,0.1,0.12,0);tone(150,90,0.09,0.065,0.07);tone(90,60,0.08,0.045,0.14);}

      else if(kind==='edge'){tone(220,140,0.07,0.08,0);}

      else if(kind==='stick'){tone(280,220,0.06,0.09,0);tone(500,720,0.09,0.07,0.05);tone(240,160,0.06,0.05,0.09);}

      else if(kind==='click'){tone(840,1120,0.05,0.06,0);}

      else if(kind==='pop'){tone(440,980,0.13,0.1,0);tone(980,1240,0.08,0.045,0.04);}

      else if(kind==='toggle'){tone(520,820,0.07,0.08,0);tone(820,620,0.08,0.06,0.05);}

      else if(kind==='success'){tone(523,660,0.1,0.08,0);tone(784,900,0.11,0.08,0.09);tone(1047,1180,0.14,0.08,0.18);}

    }catch(e){}

  }

  window.sfx=sfx;

  

  document.addEventListener('click',function(e){

    if(!isGlass())return;

    var t=e.target.closest('button,a,[data-nav],.collapse-btn,.gb-opt,.more-toggle');

    if(!t)return;

    if(Date.now()-lastDragMove<380)return;

    sfx('click');

  },true);

  let dragEl=null,dragGrid=null,startX=0,startY=0,startIdx=-1,curIdx=-1,dragging=false,dragFrozen=false,merging=false;

  document.addEventListener('pointerdown',function(e){

    if(!isGlass())return;

    const card=e.target.closest('.card,.tool-card');

    if(!card)return;

    const g=card.parentNode;

    if(!isDragGrid(g))return;

    if(e.target.closest('a,button,input,textarea,select'))return;

    const cards=cardEls(g);

    if(!cards.length)return;

    tagCards(g);

    layoutInit(g);

    dragEl=card;dragGrid=g;dragging=false;dragFrozen=false;

    startX=e.clientX;startY=e.clientY;

    let order=null;

    if(dragMode()!=='free'){try{order=JSON.parse(localStorage.getItem(orderKeyOf(g))||'null');}catch(err){order=null;}}

    startIdx=(order&&order.length)?order.indexOf(card.getAttribute('data-card-id')):cards.indexOf(card);

    if(startIdx<0)startIdx=0;

    curIdx=startIdx;

  });

  document.addEventListener('pointermove',function(e){

    if(!dragEl||!dragGrid||!isGlass())return;

    let g=dragGrid;const card=dragEl;

    const dx=e.clientX-startX,dy=e.clientY-startY;

    if(!dragging&&Math.hypot(dx,dy)<8)return;

    if(!dragging){

      dragging=true;card.classList.add('dragging');

      card.style.transition='none';

      if(!dragFrozen){

        document.body.classList.add('drag-lock');

        dragFrozen=true;

      }

      sfx('grab');

    }

    const cards=cardEls(g);

    if(dragMode()==='free'){

      

      const hitEl=document.elementFromPoint(e.clientX,e.clientY);

      const hitGrid=hitEl&&hitEl.closest?hitEl.closest('.card-grid,#feedList,.tool-grid'):null;

      if(hitGrid&&hitGrid!==g&&g.contains(card)){

        const srcKey=freeKeyOf(g),dstKey=freeKeyOf(hitGrid);

        const savedSrc=JSON.parse(localStorage.getItem(srcKey)||'{}')||{};

        delete savedSrc[card.getAttribute('data-card-id')];

        localStorage.setItem(srcKey,JSON.stringify(savedSrc));

        g.removeChild(card);

        tagCards(g);layoutInit(g);

        hitGrid.appendChild(card);

        tagCards(hitGrid);layoutInit(hitGrid);

        dragGrid=hitGrid;g=hitGrid;

        card.style.zIndex='999';

        const gr=hitGrid.getBoundingClientRect();

        card.style.left=Math.max(0,Math.min(hitGrid.clientWidth-card.offsetWidth,(e.clientX-gr.left)-card.offsetWidth/2))+'px';

        card.style.top=Math.max(0,(e.clientY-gr.top)-18)+'px';

        const savedDst=JSON.parse(localStorage.getItem(dstKey)||'{}')||{};

        savedDst[card.getAttribute('data-card-id')]=[Math.round(parseFloat(card.style.left)),Math.round(parseFloat(card.style.top))];

        localStorage.setItem(dstKey,JSON.stringify(savedDst));

        sfx('drop');

      }

      card.style.zIndex='999';

      const gr=g.getBoundingClientRect();

      const cw=cardWidth(g);

      const nx=(e.clientX-gr.left)-card.offsetWidth/2;

      const ny=(e.clientY-gr.top)-18;

      const px=Math.max(0,Math.min(g.clientWidth-cw,nx));

      const py=Math.max(0,ny);

      if((px<=0.5||px>=g.clientWidth-cw-0.5)&&Date.now()-lastEdgeSfx>420){

        sfx('stick');lastEdgeSfx=Date.now();

        card.classList.add('stick-pair');

        setTimeout(function(){card.classList.remove('stick-pair');},360);

      }

      card.style.left=px+'px';card.style.top=py+'px';

    }else{

      const c=cols(g),cw=cardWidth(g),ch=cards[0]?cards[0].offsetHeight:0;

      const sp=posOf(g,startIdx);

      

      card.style.transform='translate('+dx+'px,'+dy+'px) translateZ(0) scale(1.02) rotate('+(dx*0.0012)+'deg)';

      lastDragMove=Date.now();

      const col=Math.round(dx/(cw+GAP))+(startIdx%c);

      const row=Math.round(dy/(ch+GAP))+Math.floor(startIdx/c);

      const rawNi=row*c+col;

      const ni=Math.max(0,Math.min(cards.length-1,rawNi));

      if(ni!==rawNi&&Date.now()-lastEdgeSfx>420){

        sfx('stick');lastEdgeSfx=Date.now();

        const target=cards[ni];

        if(target&&target!==card&&!merging){

          merging=true;

          const cr=card.getBoundingClientRect(),tr=target.getBoundingClientRect();

          card.style.transition='none';

          card.style.transform='';

          card.style.setProperty('--mx',(tr.left-cr.left)+'px');

          card.style.setProperty('--my',(tr.top-cr.top)+'px');

          card.classList.add('merge-anim');

          target.classList.add('merge-hit');

          setTimeout(function(){

            merging=false;

            card.classList.remove('merge-anim');

            target.classList.remove('merge-hit');

            card.style.setProperty('--mx','0px');card.style.setProperty('--my','0px');

          },460);

        }

      }

      if(merging){return;}

      if(ni!==curIdx){

        curIdx=ni;

        const id=card.getAttribute('data-card-id');

        let order=[];try{order=JSON.parse(localStorage.getItem(orderKeyOf(g))||'null');}catch(err){order=[];}

        if(!Array.isArray(order)||order.length!==cards.length){order=cards.map(function(c){return c.getAttribute('data-card-id');});}

        const from=order.indexOf(id);

        order.splice(from,1);order.splice(ni,0,id);

        cards.forEach(function(c){

          if(c===card)return;

          const pi=order.indexOf(c.getAttribute('data-card-id'));

          const p=posOf(g,pi);

          c.style.transition='left .38s cubic-bezier(.34,1.56,.64,1),top .38s cubic-bezier(.34,1.56,.64,1)';

          c.style.left=p.x+'px';c.style.top=p.y+'px';

          c.classList.add('swap-bounce');

          setTimeout(function(){c.classList.remove('swap-bounce');},340);

        });

        if(Date.now()-lastSwap>90){sfx('swap');lastSwap=Date.now();}

      }

    }

  });

  function endDrag(){

    if(!dragEl||!dragGrid||!isGlass())return;

    const card=dragEl,g=dragGrid;

    dragEl=null;dragGrid=null;merging=false;

    if(!dragging)return;

    dragging=false;

    if(dragFrozen){

      document.body.classList.remove('drag-lock');

      dragFrozen=false;

    }

    card.classList.remove('dragging');card.style.zIndex='';

    const cards=cardEls(g);

    if(dragMode()==='free'){

      const saved=JSON.parse(localStorage.getItem(freeKeyOf(g))||'{}')||{};

      cards.forEach(function(c){saved[c.getAttribute('data-card-id')]=[Math.round(c.offsetLeft),Math.round(c.offsetTop)];});

      localStorage.setItem(freeKeyOf(g),JSON.stringify(saved));

    }else{

      card.style.transition='left .4s cubic-bezier(.34,1.56,.64,1),top .4s cubic-bezier(.34,1.56,.64,1),transform .4s cubic-bezier(.34,1.56,.64,1)';

      card.style.transform='';

      let order=[];try{order=JSON.parse(localStorage.getItem(orderKeyOf(g))||'null');}catch(err){order=[];}

      if(!Array.isArray(order)||order.length!==cards.length){order=cards.map(function(c){return c.getAttribute('data-card-id');});}

      const pi=order.indexOf(card.getAttribute('data-card-id'));

      const p=posOf(g,pi);

      card.style.left=p.x+'px';card.style.top=p.y+'px';

      localStorage.setItem(orderKeyOf(g),JSON.stringify(order));

      setTimeout(function(){cards.forEach(function(c){c.style.transition='';});card.style.transition='';},450);

    }

    sfx('drop');

  }

  document.addEventListener('pointerup',endDrag);

  document.addEventListener('pointercancel',endDrag);

  const themeObs=new MutationObserver(function(){refreshAll();});

  themeObs.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-gb']});

  const contentObs=new MutationObserver(function(){

    if(!isGlass())return;

    allGrids().forEach(function(g){tagCards(g);layoutInit(g);});

  });

  ['.card-grid','#feedList','.tool-grid'].forEach(function(sel){

    const els=document.querySelectorAll(sel);

    for(let i=0;i<els.length;i++)contentObs.observe(els[i],{childList:true});

  });

  refreshAll();

  window.addEventListener('resize',function(){

    if(!isGlass())return;

    allGrids().forEach(function(g){

      const cards=cardEls(g);

      if(dragMode()==='free'){cards.forEach(function(card){card.style.width=cardWidth(g)+'px';});}

      else{let order=[];try{order=JSON.parse(localStorage.getItem(orderKeyOf(g))||'null');}catch(e){} if(!Array.isArray(order)||order.length!==cards.length){order=cards.map(function(c){return c.getAttribute('data-card-id');});} applyOrder(g,order);}

    });

  });

  window.resetCardFree=function(){allGrids().forEach(function(g){resetCardFree(g);});};

  window.applyDragMode=function(){allGrids().forEach(function(g){resetCardFree(g);});refreshAll();};

  

  window.refreshGlassLayout=function(){

    if(!isGlass())return;

    allGrids().forEach(function(g){

      if(g.clientWidth>0){tagCards(g);layoutInit(g);}

    });

  };

})();


(function(){
  var tg=document.getElementById('cfgToggle'),blk=document.getElementById('cfgBlock');
  if(tg&&blk){
    tg.addEventListener('click',function(){
      var open=blk.classList.toggle('open');
      blk.style.display=open?'block':'none';
      var hint=tg.querySelector('.team-hint');
      if(hint)hint.textContent=open?'（点击收起）':'（最低 / 推荐 · 仅供参考）';
      var ch=tg.querySelector('.team-chev');
      if(ch)ch.style.transform=open?'rotate(180deg)':'rotate(0deg)';
    });
  }
})();



(function(){

  var tg=document.getElementById('teamToggle'),blk=document.getElementById('teamBlock');

  if(tg&&blk){

    tg.addEventListener('click',function(){

      var open=blk.classList.toggle('open');

      blk.style.display=open?'block':'none';

      var hint=tg.querySelector('.team-hint');

      if(hint)hint.textContent=open?'（点击收起）':'（展开查看）';

    });

  }

})();



(function(){

  var seg=document.getElementById('gbDragSeg');

  if(!seg)return;

  var btns=seg.querySelectorAll('.gb-seg-btn');

  function sync(){

    var m=localStorage.getItem('tst-drag-mode')||'grid';

    btns.forEach(function(b){b.classList.toggle('active',b.getAttribute('data-drag')===m);});

  }

  function tip(text){

    var t=document.createElement('div');

    t.style.cssText='position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:999;padding:11px 20px;border-radius:14px;background:rgba(255,255,255,.85);backdrop-filter:blur(30px) saturate(180%);border:1px solid rgba(255,255,255,.75);box-shadow:0 16px 50px rgba(70,90,160,.2),inset 0 1px 0 rgba(255,255,255,.9);color:#1f2937;font-size:14px;opacity:1;pointer-events:none;';

    t.textContent=text;

    document.body.appendChild(t);

    setTimeout(function(){t.remove();},1800);

  }

  seg.addEventListener('click',function(e){

    var b=e.target.closest('.gb-seg-btn');

    if(!b)return;

    var m=b.getAttribute('data-drag');

    localStorage.setItem('tst-drag-mode',m);

    sync();

    if(window.applyDragMode)applyDragMode();

    tip(m==='free'?'已切换：自由摆放（拖到哪放哪）':'已切换：网格排序（自动对齐）');

  });

  sync();

})();



(function(){

  function gs(){return themeState()==='glass';}

  var m=document.createElement('div');

  m.style.cssText='position:fixed;left:0;top:0;width:340px;height:340px;border-radius:50%;pointer-events:none;z-index:2;background:radial-gradient(circle,rgba(255,255,255,.3),transparent 66%);mix-blend-mode:screen;opacity:0;transition:opacity .5s ease;';

  document.body.appendChild(m);

  var shown=false;

  document.addEventListener('mousemove',function(e){

    if(!gs()){m.style.opacity='0';return;}

    if(!shown){shown=true;m.style.opacity='1';}

    m.style.left=e.clientX+'px';m.style.top=e.clientY+'px';

  });

  function bindCard(card){

    card.addEventListener('mousemove',function(e){

      var r=card.getBoundingClientRect();

      var x=((e.clientX-r.left)/r.width*100).toFixed(1),y=((e.clientY-r.top)/r.height*100).toFixed(1);

      card.style.setProperty('--mx',x+'%');card.style.setProperty('--my',y+'%');

    });

  }

  var cards=document.querySelectorAll('.card-grid .card');

  for(var i=0;i<cards.length;i++)bindCard(cards[i]);

  var els=[].slice.call(document.querySelectorAll('.section-title,.card-grid,.notice-ticker,.hero-slider-wrap,.server-card'));

  els.forEach(function(el){el.classList.add('gb-wait');});

  var io=null;

  if('IntersectionObserver' in window){

    io=new IntersectionObserver(function(es){

      es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('gb-in');io.unobserve(en.target);}});

    },{threshold:.05});

    els.forEach(function(el){io.observe(el);});

  }

  

  setTimeout(function(){

    els.forEach(function(el){el.classList.add('gb-in');});

    if(io)io.disconnect();

  },1200);

})();



(function(){

  if(localStorage.getItem('tst-card-drag-hint'))return;

  let shown=false;

  const showHint=function(){

    if(shown||themeState()!=='glass')return;

    shown=true;

    localStorage.setItem('tst-card-drag-hint','1');

    const tip=document.createElement('div');

    tip.id='glassDragTip';

    tip.textContent='液态玻璃主题下，亮点小卡片可自由拖动排列';

    tip.style.cssText='position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:999;padding:11px 20px;border-radius:14px;background:rgba(255,255,255,.7);backdrop-filter:blur(30px) saturate(180%);border:1px solid rgba(255,255,255,.75);box-shadow:0 16px 50px rgba(70,90,160,.2),inset 0 1px 0 rgba(255,255,255,.9);color:#1f2937;font-size:14px;opacity:1;pointer-events:none;';

    document.body.appendChild(tip);

    setTimeout(function(){tip.remove();},3400);

  };

  showHint();

})();







const navBtns=document.querySelectorAll('.nav-link');

const pages=document.querySelectorAll('.page');

function switchPage(pid){

  document.body.classList.remove('drag-lock');

  const _nm=document.getElementById('navMore');if(_nm)_nm.classList.remove('open');

  var TITLES={home:'The Slow Tide 官网',notice:'公告 - The Slow Tide',feed:'动态 - The Slow Tide',activity:'活动 - The Slow Tide',vote:'投票 - The Slow Tide',tools:'服务器工具 - The Slow Tide',chat:'聊天室 - The Slow Tide',rule:'玩家公约 - The Slow Tide',event:'赛事活动 - The Slow Tide',cdkey:'兑换码 - The Slow Tide',sponsor:'服务器赞助 - The Slow Tide',plugins:'插件公示 - The Slow Tide',privacy:'隐私政策 - The Slow Tide',shopterms:'商城与赞助协议 - The Slow Tide',shop:'积分商店 - The Slow Tide',hogwarts:'霍格沃茨 - The Slow Tide',planning:'服务器策划 - The Slow Tide',download:'下载 - The Slow Tide',panel:'服务器面板 - The Slow Tide',profile:'个人中心 - The Slow Tide',tool:'便捷工具 - The Slow Tide',login:'登录 - The Slow Tide',rank:'潮汐排行榜 - The Slow Tide',wiki:'服务器 Wiki - The Slow Tide'};

  document.title=TITLES[pid]||'The Slow Tide 官网';

  pages.forEach(p=>p.classList.remove('active'));

  navBtns.forEach(b=>b.classList.toggle('active',b.dataset.nav===pid));

  const t=document.getElementById(pid);

  if(t){ t.classList.add('active'); }

  if(pid==='chat'){ if(window.chatInit){ try{ window.chatInit(); }catch(e){} } if(typeof chatPollStart==='function') chatPollStart(); }
  else { if(typeof chatPollStop==='function') chatPollStop(); if(typeof closeDm==='function'){ try{ closeDm(); }catch(e){} } }
  if(pid==='panel' && window.panelInit){ try{ window.panelInit(); }catch(e){} }

  window.scrollTo({top:0,behavior:'smooth'});

  setTimeout(function(){ if(window.refreshGlassLayout) window.refreshGlassLayout(); }, 80);

}

(function(){
  var mm=document.getElementById('moreMenu');
  if(!mm) return;
  mm.addEventListener('click', function(e){
    var b=e.target.closest('[data-nav]');
    if(!b || b.classList.contains('nav-disabled')) return;
    var id=b.getAttribute('data-nav');
    var href=b.getAttribute('data-href');
    if(href){ location.href=href; return; }
    if(!id) return;
    e.stopPropagation();
    if(typeof switchPage==='function') switchPage(id);
    mm.classList.remove('open');
  }, true);
})();
navBtns.forEach(b=>{ b.onclick=()=>{ if(b.dataset.href){ location.href=b.dataset.href; return; } switchPage(b.dataset.nav); }; });

(function(){
  var acc=document.getElementById('pfAccount'), bind=document.getElementById('pfBind');
  if(!acc||!bind) return;
  var tk='';
  function row(k,v){ return '<div class="pf-row"><span>'+k+'</span><b>'+esc(v||'—')+'</b></div>'; }
  function fetchMe(){
    try{ tk=localStorage.getItem('tst_token')||''; }catch(e){ tk=''; }
    if(!tk){
      acc.innerHTML='<p class="empty-hint" style="margin:0 0 10px;">还没有登录。</p><a class="btn btn-primary" href="/login?next=/profile">去登录</a><p class="pf-hint">登录后可以发帖、参与树洞与交易所、提交申诉，并在右侧看到角色绑定状态。</p>';
      bind.innerHTML='<p class="empty-hint" style="margin:0;">登录后才能查看绑定状态。</p>';
      return;
    }
    acc.innerHTML='<p class="empty-hint" style="margin:0;">正在读取账号…</p>';
    bind.innerHTML='<p class="empty-hint" style="margin:0;">正在读取绑定信息…</p>';
    fetch('https://theslowtidefk.pages.dev/api/me',{headers:{'Authorization':'Bearer '+tk},cache:'no-store'})
      .then(function(r){ return r.json(); })
      .then(function(d){
        if(!d||!d.ok){
          acc.innerHTML='<p class="empty-hint" style="margin:0 0 10px;">登录已失效（可能换了设备或很久没登录）。</p><a class="btn btn-primary" href="/login?next=/profile">重新登录</a>';
          bind.innerHTML='<p class="empty-hint" style="margin:0;">登录失效，暂时读不到绑定信息。</p>';
          return;
        }
        var nick=d.nickname||String(d.email||'').split('@')[0]||'玩家';
        acc.innerHTML=row('昵称',nick)+row('邮箱',d.email||'')+row('账号 UID',d.uid||'未提供')+'<p class="pf-hint">账号资料变更请走登录页或反馈中心，本页只做展示。</p>';
        bindStatus(tk);
      })
      .catch(function(){
        acc.innerHTML='<p class="empty-hint" style="margin:0 0 10px;">账号接口暂时连不上（网络波动或服务端临时不可用）。</p><button class="btn" id="pfRetry" type="button">重试</button>';
        bind.innerHTML='<p class="empty-hint" style="margin:0;">绑定信息同样没读到。</p>';
        var b=document.getElementById('pfRetry');
        if(b) b.onclick=function(){ b.disabled=true; b.textContent='重试中…'; fetchMe(); };
      });
  }
  function bindStatus(t){
    fetch('/api/tst/game/bind/status',{headers:{'Authorization':'Bearer '+t},cache:'no-store'})
      .then(function(r){ return r.json(); })
      .then(function(d){ bindRender(d&&d.ok?d:{bound:false}); })
      .catch(function(){ bindRender({bound:false}); });
  }
  function bindRender(d){
    var bound=!!(d&&d.bound&&d.mc);
    if(bound){
      bind.innerHTML='<div class="pf-bindon"><img class="pf-av" alt="" src="https://minotar.net/helm/'+encodeURIComponent(d.mc)+'/40"><div style="flex:1;"><div class="pf-row"><span>已绑定角色</span><b>'+esc(d.mc)+'</b></div><div class="pf-row"><span>绑定方式</span><b>验证码</b></div></div></div><button class="btn" id="pfResync" type="button">刷新状态</button><p class="pf-hint">换角色需要先在游戏里执行 <code>/bind unbind</code> 看解绑说明，或联系管理员在后台解除。</p>';
    }else{
      bind.innerHTML='<p class="empty-hint" style="margin:0 0 6px;">还没有绑定游戏角色。</p><p class="pf-hint">第一步：点下面「生成验证码」，本页会显示一个 6 位码。<br>第二步：进服，在聊天栏输入 <code>/bind 验证码</code>（例如 <code>/bind A7K2M9</code>），游戏内提示绑定成功即可。<br>第三步：回本页点「刷新状态」，这里会显示角色头像和名字。</p><button class="btn btn-primary" id="pfGen" type="button">生成验证码</button><button class="btn" id="pfResync" type="button">刷新状态</button>';
    }
    var g=document.getElementById('pfGen');
    if(g) g.onclick=function(){ genCode(tk); };
    var rb=document.getElementById('pfResync');
    if(rb) rb.onclick=function(){ rb.disabled=true; rb.textContent='刷新中…'; bindStatus(tk); };
  }
  function genCode(t){
    var g=document.getElementById('pfGen');
    if(g){ g.disabled=true; g.textContent='生成中…'; }
    fetch('/api/tst/game/bind/code',{method:'POST',headers:{'Authorization':'Bearer '+t},cache:'no-store'})
      .then(function(r){ return r.json(); })
      .then(function(d){
        if(g){ g.disabled=false; g.textContent='重新生成验证码'; }
        if(!d||!d.ok){
          var err=(d&&d.error)||'unknown';
          bind.innerHTML='<p class="empty-hint" style="margin:0;">生成失败：'+esc(err==='db_error'?'数据库暂时不可用，稍后再试':err)+'</p><button class="btn" id="pfResync" type="button">刷新状态</button>';
          var rb=document.getElementById('pfResync'); if(rb) rb.onclick=function(){ rb.disabled=true; rb.textContent='刷新中…'; bindStatus(tk); };
          return;
        }
        if(d.bound){ bindStatus(tk); return; }
        var mins=Math.round((Number(d.expires_in)||600)/60);
        bind.innerHTML='<div class="pf-code"><div class="pf-code-num">'+esc(d.code)+'</div><p class="pf-hint" style="margin:8px 0 0;">进服后输入 <code>/bind '+esc(d.code)+'</code> 完成绑定，'+mins+' 分钟内有效，用完即失效。</p><div style="display:flex;gap:8px;flex-wrap:wrap;"><button class="btn" id="pfCopy" type="button">复制验证码</button><button class="btn" id="pfGen" type="button">重新生成</button></div></div>';
        var cp=document.getElementById('pfCopy');
        if(cp) cp.onclick=function(){
          try{ if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(d.code); }catch(e){}
          cp.textContent='已复制'; setTimeout(function(){ cp.textContent='复制验证码'; },1500);
        };
        var g2=document.getElementById('pfGen');
        if(g2) g2.onclick=function(){ genCode(tk); };
      })
      .catch(function(){
        if(g){ g.disabled=false; g.textContent='生成验证码'; }
        bind.innerHTML='<p class="empty-hint" style="margin:0;">网络异常，稍后再试。</p>';
      });
  }
  var lo=document.getElementById('pfLogout');
  if(lo) lo.onclick=function(){
    if(!confirm('退出登录？退出后需要重新登录才能发帖、下注和申诉。')) return;
    try{ localStorage.removeItem('tst_token'); localStorage.removeItem('tst_email'); localStorage.removeItem('tst_uid'); }catch(e){}
    fetchMe();
  };
  function maybe(){ if((location.hash||'').replace('#','')==='profile') fetchMe(); }
  window.addEventListener('hashchange', maybe);
  setTimeout(maybe,0);
})();

(function(){
  var ver=document.getElementById('dlVer'), note=document.getElementById('dlNote'), btn=document.getElementById('dlBtn');
  if(!ver) return;
  fetch('version.json',{cache:'no-store'}).then(function(r){ return r.json(); }).then(function(d){
    var v=d.versionName||'';
    ver.textContent='v'+(v||'未知');
    if(v) ver.className='x-tag live';
    if(note) note.textContent=(d.note||'暂无更新说明');
    if(btn && v) btn.textContent='下载 APK（v'+v+'）';
  }).catch(function(){
    ver.textContent='版本信息读取失败';
    ver.className='x-tag';
    if(note) note.textContent='更新日志读取失败，可稍后刷新本页重试。';
  });
})();

(function(){
  var vb=document.querySelector('[data-nav="vote"]');
  if(!vb) return;
  function tip(){
    var t=document.getElementById('tstToast');
    if(!t){ t=document.createElement('div'); t.id='tstToast';
      t.style.cssText='position:fixed;left:50%;bottom:36px;transform:translateX(-50%);z-index:9999;padding:12px 20px;border-radius:12px;background:rgba(24,32,48,.92);color:#fff;font-size:14px;line-height:1.5;box-shadow:0 8px 28px rgba(0,0,0,.25);opacity:0;transition:opacity .18s ease;pointer-events:none;';
      document.body.appendChild(t);
    }
    t.textContent='投票功能维护中，服务端统计接口接入后开放，届时会在公告同步通知';
    t.style.opacity='1';
    clearTimeout(t._tm); t._tm=setTimeout(function(){ t.style.opacity='0'; },2600);
  }
  vb.onclick=function(e){ e.preventDefault(); e.stopPropagation(); tip(); };
})();



var chatTimer=null, chatStatusTimer=null, chatLastId=0, chatInited=false, chatMe={nickname:''};


var CHAT_POLL_MS=12000, CHAT_STATUS_MS=120000;

function chatPollStart(){
  if(document.hidden) return;
  if(!chatPollStart._on){ chatPollStart._on=1; } else if(chatTimer){ return; }
  if(chatTimer) clearInterval(chatTimer);
  chatTimer=setInterval(loadChatHistory, CHAT_POLL_MS);
  if(!chatStatusTimer) chatStatusTimer=setInterval(loadChatStatus, CHAT_STATUS_MS);
}

function chatPollStop(){
  if(chatTimer){ clearInterval(chatTimer); chatTimer=null; }
  if(chatStatusTimer){ clearInterval(chatStatusTimer); chatStatusTimer=null; }
}


function loadChatMe(){

  var who=document.getElementById('chatWho'), btn=document.getElementById('chatLoginBtn');

  var t=localStorage.getItem('tst_token')||'';

  if(!t){ if(who)who.textContent='未登录，登录后才能发言'; if(btn)btn.style.display='inline-block'; chatMe.nickname=''; return; }

  if(who)who.textContent='正在读取账号…';

  fetch('https://theslowtidefk.pages.dev/api/me',{headers:{'Authorization':'Bearer '+t},cache:'no-store'})

  .then(function(r){return r.json();})

  .then(function(d){

    if(d&&d.ok){

      chatMe.nickname=String(d.nickname||(d.email||'').split('@')[0]||'玩家').slice(0,24);

      if(who)who.innerHTML='以 <b>'+esc(chatMe.nickname)+'</b> 的身份发言';

      if(btn)btn.style.display='none';

    } else {

      chatMe.nickname=''; if(who)who.textContent='登录已失效，请重新登录'; if(btn)btn.style.display='inline-block';

    }

  }).catch(function(){ if(who)who.textContent='账号信息读取失败'; });

}

function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

function chatInit(){

  if(chatInited)return;chatInited=true;

  loadChatStatus();

  loadChatHistory();

  chatPollStart();

  var hint=document.getElementById('chatHint');

  if(hint)hint.textContent='已连接 · 每 12 秒同步';

  chatMe={nickname:''};
  loadChatMe();

  var inp=document.getElementById('chatInput'),btn=document.getElementById('chatSendBtn');

  var send=function(){

    var v=(inp.value||'').trim();

    if(!v){inp.focus();return;}

    if(!chatMe.nickname){ showToast('请先登录官网账号再发言'); return; }
    var tk=localStorage.getItem('tst_token')||'';
    var nm=chatMe.nickname;

    fetch('/api/chat/send',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tk},body:JSON.stringify({message:v})})

    .then(function(r){return r.json();})

    .then(function(d){

      if(d&&d.ok){

        appendChat({sender:nm,message:v,kind:'web',ts:new Date().toISOString().slice(11,16)});

        inp.value='';

      } else if(d&&d.error==='login_required'){

        showToast('登录状态失效，请重新登录');

      } else if(d&&d.error==='too_fast'){

        showToast('发送太快，歇一下再发');

      } else { showToast('发送失败，请重试'); }

    })

    .catch(function(){showToast('发送失败，请稍后再试');});

  };

  if(btn)btn.onclick=send;

  if(inp)inp.addEventListener('keydown',function(e){if(e.key==='Enter')send();});

  var ab=document.getElementById('chatAdminBtn');

  if(ab)ab.onclick=function(){ switchPage('panel'); window.__panelTab&&window.__panelTab('paneCmd'); };

  var sIn=document.getElementById('chatSearch'),sBtn=document.getElementById('chatSearchBtn'),oBtn=document.getElementById('chatOlderBtn');
  if(sBtn)sBtn.onclick=doChatSearch;
  if(sIn)sIn.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();doChatSearch();}});
  if(oBtn)oBtn.onclick=loadOlderChat;

  var box=document.getElementById('chatMsgList');
  if(box)box.addEventListener('scroll',function(){box.dataset.userScroll=(box.scrollHeight-box.scrollTop-box.clientHeight>90)?'1':'';});

  document.querySelectorAll('.nav-link[data-nav="chat"]').forEach(function(b){b.addEventListener('click',function(){setTimeout(chatSeenNow,300);});});
  

  var dmS=document.getElementById('dmSend'),dmI=document.getElementById('dmInput'),dmC=document.getElementById('dmClose');
  if(dmS)dmS.onclick=sendDm;
  if(dmI)dmI.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();sendDm();}});
  if(dmC)dmC.onclick=closeDm;

}

function openChatCmd(){

  switchPage('panel');
  if(window.__panelTab) window.__panelTab('paneCmd');
  checkPanelAdminAndFocus();
}

function checkPanelAdminAndFocus(){
  
  setTimeout(function(){ var i=document.getElementById('cmdInput'); if(i && !i.disabled) i.focus(); },300);
}

var chatBeforeId=0, chatSearchK="", chatUnread=0, chatOldestId=0, chatSeenId=0;

function chatPageActive(){var pg=document.getElementById('chat');return !!pg&&pg.className.indexOf('active')>=0;}

function chatBadge(n){
  var nb=document.querySelector('.nav-link[data-nav="chat"]'); if(!nb)return;
  var old=nb.querySelector('.nav-badge'); if(old)old.remove();
  if(n>0){var b=document.createElement('span');b.className='nav-badge';b.textContent=n>99?'99+':n;nb.appendChild(b);}
}

function chatSeenNow(){chatSeenId=chatLastId;chatUnread=0;chatBadge(0);}

function modalAsk(title,label,defVal,onOk){
  var m=document.getElementById('tstModal'),box=document.getElementById('tstModalBox');
  if(!m||!box)return;
  box.innerHTML='<h4>'+esc(title)+'</h4><div style="font-size:13px;opacity:.72;margin-bottom:8px;line-height:1.5;">'+esc(label)+'</div>'
    +'<input id="modalAskInput" class="tst-field" style="width:100%;box-sizing:border-box;" value="'+esc(defVal||'')+'">'
    +'<div class="m-btns"><button class="btn" type="button" data-x="c">取消</button><button class="btn primary" type="button" data-x="k">确定</button></div>';
  m.style.display='flex';
  var inp=box.querySelector('#modalAskInput');
  function close(){m.style.display='none';}
  box.querySelector('[data-x="c"]').onclick=close;
  box.querySelector('[data-x="k"]').onclick=function(){var v=inp.value;close();onOk(v);};
  inp.focus();inp.select();
}

function modalShow(title,rows,btns){
  var m=document.getElementById('tstModal'),box=document.getElementById('tstModalBox');
  if(!m||!box)return;
  var html='<h4>'+esc(title)+'</h4>';
  (rows||[]).forEach(function(r){html+='<div class="m-row"><span>'+esc(r[0])+'</span><span>'+esc(r[1])+'</span></div>';});
  html+='<div class="m-btns"><button class="btn" type="button" data-x="close">关闭</button></div>';
  box.innerHTML=html;
  box.querySelector('[data-x="close"]').onclick=function(){m.style.display='none';};
  m.style.display='flex';
  m.onclick=function(e){if(e.target===m)m.style.display='none';};
}

function placeNickPop(anchor){
  var pop=document.getElementById('nickPop'); if(!pop)return;
  var r=anchor.getBoundingClientRect();
  pop.style.display='block';
  var w=pop.offsetWidth||160,h=pop.offsetHeight||180;
  var left=Math.min(r.left,window.innerWidth-w-8), top=r.bottom+4;
  if(top+h>window.innerHeight-8) top=r.top-h-4;
  pop.style.left=Math.max(8,left)+'px'; pop.style.top=Math.max(8,top)+'px';
}

function openNickMenu(name,anchor){
  var pop=document.getElementById('nickPop'); if(!pop||!name)return;
  var items=[['@ 提及','mention'],['发私聊','dm'],['看名片','card'],['打赏积分','tip'],['举报该玩家','report']];
  pop.innerHTML='';
  items.forEach(function(it){
    var b=document.createElement('button'); b.type='button'; b.textContent=it[0];
    b.onclick=function(ev){ev.stopPropagation();pop.style.display='none';nickAction(it[1],name);};
    pop.appendChild(b);
  });
  pop.onclick=function(e){e.stopPropagation();};
  placeNickPop(anchor);
}

document.addEventListener('click',function(){var p=document.getElementById('nickPop');if(p)p.style.display='none';});
window.addEventListener('resize',function(){var p=document.getElementById('nickPop');if(p)p.style.display='none';});

function nickAction(kind,name){
  if(kind==='mention'){
    var inp=document.getElementById('chatInput');
    if(!inp){switchPage('chat');inp=document.getElementById('chatInput');}
    if(!inp)return;
    var has=inp.value&&/[^\s]$/.test(inp.value);
    inp.value=(inp.value||'')+(has?' ':'')+'@'+name+' ';
    inp.focus();
    return;
  }
  if(kind==='dm'){openDm(name);return;}
  if(kind==='card'){showCard(name);return;}
  if(kind==='tip'){tipUser(name);return;}
  if(kind==='report'){reportUser(name);return;}
}

function showCard(name){
  var rows=[['昵称',name],['游戏在线',(window.chatOnline||[]).some(function(n){return (n||'').toLowerCase()===name.toLowerCase();})?'在线':'不在线'],['官网在线','以官网状态为准'],['积分','读取中…'],['UID','读取中…'],['注册时间','读取中…']];
  modalShow(name+' 的名片',rows,[]);
  fetch('https://theslowtidefk.pages.dev/api/card?name='+encodeURIComponent(name)).then(function(r){return r.json();})
  .then(function(d){
    if(!d||!d.ok){modalShow(name+' 的名片',[['昵称',name],['说明',(d&&d.error==='not_found')?'该玩家还没有注册官网账号':'读取失败']],[]);return;}
    var rows2=[['昵称',d.nickname||name],['游戏在线',(window.chatOnline||[]).some(function(n){return (n||'').toLowerCase()===name.toLowerCase();})?'在线':'不在线'],['积分',String(d.points==null?'0':d.points)],['UID',d.uid?String(d.uid):'未绑定'],['注册时间',(d.created_at||'').toString().slice(0,10)||'未知']];
    modalShow(name+' 的名片',rows2,[]);
  }).catch(function(){modalShow(name+' 的名片',[['昵称',name],['说明','名片读取失败，请稍后再试']],[]);});
}

function tipUser(name){
  var tk=localStorage.getItem('tst_token')||'';
  if(!tk){showToast('请先登录官网账号');return;}
  fetch('https://theslowtidefk.pages.dev/api/card?name='+encodeURIComponent(name)).then(function(r){return r.json();}).then(function(c){
    if(!c||!c.ok){showToast(name+' 没有绑定官网账号，不能打赏');return;}
    modalAsk('打赏 '+name,'输入要打赏的积分（1-500），从你的账户余额扣','10',function(v){
      var n=parseInt(v,10);
      if(!n||n<1||n>500){showToast('积分要填 1-500 之间的整数');return;}
      fetch('https://theslowtidefk.pages.dev/api/tip',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tk},body:JSON.stringify({to:name,amount:n})})
      .then(function(r){return r.json();}).then(function(d){
        if(d&&d.ok){showToast('已打赏 '+n+' 积分给 '+name);}
        else if(d&&d.error==='insufficient'){showToast('你的积分不够');}
        else if(d&&d.error==='not_found'){showToast('对方还没有注册官网账号');}
        else if(d&&d.error==='self'){showToast('不能给自己打赏');}
        else{showToast('打赏失败：'+((d&&d.error)||'未知错误'));}
      }).catch(function(){showToast('打赏失败，请稍后再试');});
    });
  }).catch(function(){showToast('查不到这个玩家的账号信息');});
}

function reportUser(name){
  var tk=localStorage.getItem('tst_token')||'';
  if(!tk){showToast('请先登录官网账号再举报');return;}
  modalAsk('举报 '+name,'写清举报理由，系统会把他最近 30 条聊天一起发给管理员','辱骂/刷屏',function(v){
    if(!v||!v.trim()){showToast('请填一下理由');return;}
    fetch('/api/chat/report',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tk},body:JSON.stringify({target:name,reason:v.trim()})})
    .then(function(r){return r.json();}).then(function(d){
      if(d&&d.ok){showToast('已提交举报，管理员会尽快处理');}
      else if(d&&d.error==='login_required'){showToast('登录状态失效，请重新登录');}
      else{showToast('举报提交失败，请稍后再试');}
    }).catch(function(){showToast('举报提交失败，请稍后再试');});
  });
}

var dmWith='', dmTimer=null;

document.addEventListener('visibilitychange', function(){
  if(document.hidden){
    if(typeof chatPollStop==='function') chatPollStop();
    if(dmTimer){ clearInterval(dmTimer); dmTimer=null; }
  } else {
    if(typeof chatPageActive==='function' && chatPageActive() && typeof chatPollStart==='function') chatPollStart();
    if(dmWith && !dmTimer) dmTimer=setInterval(loadDm, 10000);
  }
});

function openDm(name){
  if(!name)return;
  var me=localStorage.getItem('tst_token')||'';
  if(!me){showToast('私聊需要先登录官网账号');return;}
  if(name.toLowerCase()===(chatMe&&chatMe.nickname?chatMe.nickname:'').toLowerCase()){showToast('不能和自己私聊');return;}
  dmWith=name;
  document.getElementById('dmTitle').textContent='与 '+name+' 私聊';
  document.getElementById('dmPanel').style.display='flex';
  document.getElementById('dmBody').innerHTML='';
  loadDm();
  if(dmTimer)clearInterval(dmTimer);
  dmTimer=setInterval(loadDm,10000);
}

function closeDm(){
  document.getElementById('dmPanel').style.display='none';
  if(dmTimer){clearInterval(dmTimer);dmTimer=null;}
  dmWith='';
}

function loadDm(){
  if(!dmWith)return;
  var tk=localStorage.getItem('tst_token')||''; if(!tk)return;
  fetch('/api/chat/dm?with='+encodeURIComponent(dmWith),{headers:{'Authorization':'Bearer '+tk}}).then(function(r){return r.json();})
  .then(function(d){
    if(!d||!Array.isArray(d.messages))return;
    var body=document.getElementById('dmBody'); var me=(chatMe&&chatMe.nickname)||'';
    body.innerHTML='';
    if(!d.messages.length){body.innerHTML='<p class="empty-hint">还没有私聊记录，说句话开始吧</p>';return;}
    d.messages.forEach(function(m){
      var mine=(m.from_name||'')===me;
      var row=document.createElement('div'); row.className='dm-row'+(mine?' me':'');
      row.innerHTML='<span class="dm-who">'+esc(m.from_name||'')+' · '+esc((m.ts||'').toString().slice(11,16))+'</span><span class="dm-bubble">'+esc(m.msg||'')+'</span>';
      body.appendChild(row);
    });
    body.scrollTop=body.scrollHeight;
  }).catch(function(){});
}

function sendDm(){
  var inp=document.getElementById('dmInput'); var v=(inp.value||'').trim(); if(!v||!dmWith)return;
  var tk=localStorage.getItem('tst_token')||'';
  fetch('/api/chat/dm',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tk},body:JSON.stringify({to:dmWith,msg:v})})
  .then(function(r){return r.json();}).then(function(d){
    if(d&&d.ok){inp.value='';loadDm();}
    else if(d&&d.error==='login_required'){showToast('登录状态失效，请重新登录');}
    else if(d&&d.error==='too_fast'){showToast('发太快了，歇一下');}
    else{showToast('私聊发送失败');}
  }).catch(function(){showToast('私聊发送失败');});
}

function srcTag(kind){
  if(kind==='game')return '<span class="c-src game">游戏</span>';
  if(kind==='web')return '<span class="c-src web">网页</span>';
  return '';
}

function appendChat(m){
  var box=document.getElementById('chatMsgList');
  if(!box)return;
  if(box.querySelector('.empty-hint'))box.innerHTML='';
  var row=document.createElement('div');
  row.className='chat-msg'+(m.kind==='web'?' web':'')+(m.kind==='sys'?' sys':'');
  var t=(m.ts||'').toString().slice(11,16);
  var safe=esc(m.sender||'');
  var html=srcTag(m.kind)+'<button class="c-name" type="button" data-nick="'+safe+'">'+safe+'</button>'
    +'<span class="c-text">'+esc(m.message||'')+'</span><span class="c-time">'+t+'</span>';
  row.innerHTML=html;
  var nb=row.querySelector('.c-name');
  if(nb)nb.onclick=function(ev){ev.stopPropagation();openNickMenu(this.getAttribute('data-nick'),this);};
  var near=box.scrollHeight-box.scrollTop-box.clientHeight<70;
  box.appendChild(row);
  if(near||!box.dataset.userScroll)box.scrollTop=box.scrollHeight;
  if(m.id&&m.id>chatSeenId&&!chatPageActive()){chatUnread++;chatBadge(chatUnread);}
}

function loadChatHistory(){
  if(chatSearchK)return;
  var box=document.getElementById('chatMsgList');
  if(!box)return;
  fetch('/api/chat/history?after='+chatLastId).then(function(r){return r.json();})
  .then(function(d){
    if(!d||!Array.isArray(d.messages))return;
    if(!d.messages.length&&!chatLastId){box.innerHTML='<p class="empty-hint">暂无聊天记录，游戏里说句话试试</p>';return;}
    d.messages.forEach(function(m){
      if(m.id>chatLastId){chatLastId=m.id;appendChat(m);}
      if(!chatOldestId||m.id<chatOldestId)chatOldestId=m.id;
    });
    if(chatPageActive())chatSeenNow();
  }).catch(function(){});
}

function loadOlderChat(){
  var box=document.getElementById('chatMsgList');
  if(!box)return;
  if(chatSearchK){showToast('先清空搜索框再翻历史');return;}
  if(!chatOldestId){showToast('还没有更早的记录了');return;}
  var keep=box.scrollHeight;
  fetch('/api/chat/history?before='+chatOldestId).then(function(r){return r.json();})
  .then(function(d){
    if(!d||!Array.isArray(d.messages)||!d.messages.length){showToast('没有更早的记录了');return;}
    var frag=document.createDocumentFragment();
    d.messages.forEach(function(m){
      if(m.id<chatOldestId)chatOldestId=m.id;
      if(box.querySelector('.empty-hint'))box.innerHTML='';
      var row=document.createElement('div');
      row.className='chat-msg'+(m.kind==='web'?' web':'')+(m.kind==='sys'?' sys':'');
      var safe=esc(m.sender||'');
      row.innerHTML=srcTag(m.kind)+'<button class="c-name" type="button" data-nick="'+safe+'">'+safe+'</button><span class="c-text">'+esc(m.message||'')+'</span><span class="c-time">'+esc((m.ts||'').toString().slice(11,16))+'</span>';
      var nb=row.querySelector('.c-name');
      if(nb)nb.onclick=function(ev){ev.stopPropagation();openNickMenu(this.getAttribute('data-nick'),this);};
      frag.insertBefore(row,frag.firstChild);
    });
    box.insertBefore(frag,box.firstChild);
    box.scrollTop=box.scrollHeight-keep+box.scrollTop;
  }).catch(function(){showToast('读取历史失败');});
}

function doChatSearch(){
  var q=document.getElementById('chatSearch'); var v=(q&&q.value||'').trim();
  var box=document.getElementById('chatMsgList'); if(!box)return;
  chatSearchK=v;
  if(!v){box.innerHTML='<p class="empty-hint">正在重新读取…</p>';chatLastId=0;chatOldestId=0;loadChatHistory();return;}
  box.innerHTML='<p class="empty-hint">搜索中…</p>';
  fetch('/api/chat/history?q='+encodeURIComponent(v)).then(function(r){return r.json();})
  .then(function(d){
    box.innerHTML='';
    if(!d||!Array.isArray(d.messages)||!d.messages.length){box.innerHTML='<p class="empty-hint">没有匹配「'+esc(v)+'」的聊天</p>';return;}
    d.messages.forEach(function(m){
      var row=document.createElement('div');
      row.className='chat-msg'+(m.kind==='web'?' web':'')+(m.kind==='sys'?' sys':'');
      var safe=esc(m.sender||'');
      row.innerHTML=srcTag(m.kind)+'<button class="c-name" type="button" data-nick="'+safe+'">'+safe+'</button><span class="c-text">'+esc(m.message||'')+'</span><span class="c-time">'+esc((m.ts||'').toString().slice(11,16))+'</span>';
      var nb=row.querySelector('.c-name');
      if(nb)nb.onclick=function(ev){ev.stopPropagation();openNickMenu(this.getAttribute('data-nick'),this);};
      box.appendChild(row);
    });
    box.scrollTop=0;
  }).catch(function(){box.innerHTML='<p class="empty-hint">搜索失败，请重试</p>';});
}

function loadChatStatus(){

  var dot=document.getElementById('chatDot'),txt=document.getElementById('chatStatusText'),meta=document.getElementById('chatStatusMeta');

  if(!dot)return;

  fetch('/api/server-status').then(function(r){return r.json();})

  .then(function(d){

    if(!d)return;

    window.chatOnline=(d.status==='online'&&Array.isArray(d.players))?d.players:[];

    if(d.status==='online'){

      dot.className='dot on';

      txt.textContent='服务器在线 · '+d.online+'/'+d.max+' 人';

      if(meta)meta.textContent=(d.latency?'延迟 '+d.latency+'ms':'')+' · '+(d.ts||'').slice(5,16)+' 上报';

    } else {

      dot.className='dot off';

      txt.textContent='服务器离线';

      if(meta)meta.textContent='等待服务器上报…';

      window.chatOnline=[];

    }

  })

  .catch(function(){});

}



(function(){

  function applyHash(){

    var h=(location.hash||'').replace('#','');

    if(h && document.getElementById(h)){ switchPage(h); }

  }

  window.addEventListener('hashchange', applyHash);

  applyHash();

})();



const navMoreBtn=document.getElementById('navMoreBtn');

const navMore=document.getElementById('navMore');

const moreMenu=document.getElementById('moreMenu');

function closeMore(){ if(moreMenu)moreMenu.classList.remove('open'); if(navMore)navMore.classList.remove('open'); }

function placeMore(){

  if(!moreMenu||!navMoreBtn)return;

  var r=navMoreBtn.getBoundingClientRect(), w=moreMenu.offsetWidth||186, h=moreMenu.offsetHeight||0;

  var left=Math.min(Math.max(8, r.right-w), (window.innerWidth||r.right)-w-8);

  var top=r.bottom+8;

  if(top+h>(window.innerHeight||top+h)-8)top=Math.max(8, r.top-8-h);

  moreMenu.style.left=left+'px'; moreMenu.style.top=top+'px';

}

window.addEventListener('resize',function(){ if(moreMenu&&moreMenu.classList.contains('open'))placeMore(); });

window.addEventListener('scroll',function(){ closeMore(); },{passive:true});

if(navMoreBtn && moreMenu){

  document.addEventListener('click',function(e){

    const opt=e.target.closest('#moreMenu .nav-link');

    if(opt){ if(opt.dataset.nav)switchPage(opt.dataset.nav); closeMore(); if(window.sfx)window.sfx('click'); return; }

    if(e.target.closest('#navMoreBtn')){

      e.stopPropagation();

      const open=moreMenu.classList.toggle('open');

      if(navMore)navMore.classList.toggle('open',open);

      if(open)placeMore();

      if(window.sfx)window.sfx('pop');

      return;

    }

    if(!moreMenu.contains(e.target))closeMore();

  },true);

}

(function(){

  var sync=function(){

    var hd=document.querySelector('.site-header');

    if(hd) document.documentElement.style.setProperty('--hd-h',hd.offsetHeight+'px');

  };

  sync();

  window.addEventListener('resize',sync);

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',sync);

})();

document.querySelectorAll('[data-fnav]').forEach(b=>{

  b.onclick=()=>{ switchPage(b.dataset.fnav); window.scrollTo({top:0,behavior:'smooth'}); };

});







const heroSlider=$('#heroSlider');

const slides=Array.from(heroSlider.querySelectorAll('.slide-item'));

const slideDots=$('#slideDots');

let curSlide=0,slideTimer=null;

slides.forEach((_,i)=>{

  const d=document.createElement('div');

  d.className='dot'+(i===0?' active':'');

  d.onclick=()=>goSlide(i);

  slideDots.appendChild(d);

});

const dotsAll=Array.from(slideDots.querySelectorAll('.dot'));

function goSlide(i){

  curSlide=i;

  const left=slides[i].getBoundingClientRect().left-heroSlider.getBoundingClientRect().left+heroSlider.scrollLeft;

  heroSlider.scrollTo({left,behavior:'smooth'});

  dotsAll.forEach((d,k)=>d.classList.toggle('active',k===i));

}

function autoSlide(){ goSlide((curSlide+1)%slides.length); }

function startTimer(){ slideTimer=setInterval(autoSlide,4500); }

function stopTimer(){ clearInterval(slideTimer); }

startTimer();

heroSlider.parentElement.addEventListener('mouseenter',stopTimer);

heroSlider.parentElement.addEventListener('mouseleave',startTimer);

document.addEventListener('visibilitychange',()=>{

  if(document.hidden){ stopTimer(); } else { startTimer(); }

});



function applyServerStatus(){

  const online = SITE_DATA.serverStatus !== "offline";

  const dot = document.getElementById("statusDot");

  const txt = document.getElementById("statusText");

  if(online){

    if(dot) dot.style.background = "#22c55e";

    if(txt) txt.textContent = "服务器运行中";

  } else {

    if(dot) dot.style.background = "#ef4444";

    if(txt) txt.textContent = "服务器已关闭";

  }

}



let copyFlag=false;

$('#copyAddrBtn').onclick=async()=>{

  if(copyFlag){ return; }

  copyFlag=true;

  try{

    await navigator.clipboard.writeText($('#serverAddr').textContent);

    showToast('服务器地址已复制');

  }catch(e){

    const range=document.createRange();

    range.selectNodeContents($('#serverAddr'));

    const sel=window.getSelection();

    sel.removeAllRanges();

    sel.addRange(range);

    showToast('服务器地址已复制');

  }

  setTimeout(()=>{ copyFlag=false; },1500);

};

$('#openQQGroup').onclick=()=>{

  window.location.href='mqqapi://card/show_pslcard?src_type=internal&version=1&card_type=group&uin=833470853';

};







let SITE_DATA={announcements:[],feeds:[],sponsors:[],images:[],replays:[],serverStatus:'online'};

async function loadData(){
  var lastErr=null;
  function stripSys(d){
    try{
      var list=d.announcements||[];
      for(var k=0;k<list.length;k++){
        if(list[k] && list[k].id==='_sys_server_status'){
          try{ var sys=JSON.parse(list[k].content); d.serverStatus=sys.status||'online'; }catch(e){ d.serverStatus='online'; }
          list.splice(k,1); break;
        }
      }
    }catch(e){}
    return d;
  }
  function paint(d){
    SITE_DATA=stripSys(d);
    applyServerStatus();
    renderAll();
    renderTicker();
  }
  var hadCache=false;
  try{
    var cachedText=localStorage.getItem('tst_site_cache');
    if(cachedText){ paint(JSON.parse(cachedText)); hadCache=true; }
  }catch(e){}
  if(!hadCache){
    var nl0=document.getElementById('noticeList');
    if(nl0 && !nl0.children.length){ nl0.innerHTML='<div class="sk-row"></div><div class="sk-row" style="width:72%"></div><div class="sk-row" style="width:84%"></div>'; }
  }
  for(var attempt=0;attempt<3;attempt++){
    try{
      var ac=new AbortController();
      var to=setTimeout(function(){ ac.abort(); },9000);
      var r=await fetch('/api/data?sdv=20261107',{signal:ac.signal});
      clearTimeout(to);
      if(r.status===503||r.status===502||r.status===504){
        lastErr='service_unavailable';
        if(attempt<2){ await new Promise(function(res){setTimeout(res,300);}); continue; }
        break;
      }
      var d=await r.json();
      if(d && d.ok){
        try{ localStorage.setItem('tst_site_cache', JSON.stringify(d)); }catch(e){}
        paint(d);
        return;
      }
      lastErr='bad_data';
      if(attempt<2){ await new Promise(function(res){setTimeout(res,300);}); continue; }
    }catch(e){
      lastErr='network';
      if(attempt<2){ await new Promise(function(res){setTimeout(res,300);}); continue; }
    }
  }
  if(!hadCache){
    var nlEl=document.getElementById('noticeList');
    if(nlEl){ nlEl.innerHTML='<div class="empty-hint">'+(lastErr==='service_unavailable'?'数据服务暂时不可用，请稍后刷新':'数据加载失败，请刷新重试')+'</div>'; }
  }
}

var tickerIdx=0, tickerTimer=null;

function renderTicker(){

  var box=document.getElementById('noticeTicker');

  var track=document.getElementById('tickerTrack');

  if(!box||!track) return;

  var list=(SITE_DATA.announcements||[]).filter(a=>!String(a.title||'').startsWith('hist:'));

  if(!list.length){ box.style.display='none'; return; }

  box.style.display='flex';

  var items=list.slice(0,5);

  function show(i){

    track.style.opacity='0';

    setTimeout(function(){

      var a=items[i];

      track.innerHTML='<span class="tt-item" data-uid="notice-'+esc(a.id)+'">'+esc(a.title)+'</span>';

      track.style.opacity='1';

      var el=track.querySelector('.tt-item');

      if(el){ el.onclick=function(){

        var nav=document.querySelector('[data-nav="notice"]');

        if(nav) nav.click();

        setTimeout(function(){

          var target=document.getElementById('notice-'+a.id);

          if(target) target.scrollIntoView({behavior:'smooth',block:'start'});

        },120);

      }; }

    },300);

  }

  show(0);

  if(tickerTimer) clearInterval(tickerTimer);

  tickerTimer=setInterval(function(){

    tickerIdx=(tickerIdx+1)%items.length;

    show(tickerIdx);

  },4200);

}

const DEFAULT_HISTORY=[

  {date:'2026-06-30',text:'服务器正式开服，The Slow Tide 与玩家见面。'},

  {date:'2026-07',text:'玩家公约与社区规则确立，公平与友善成为基石。'},

  {date:'2026-08',text:'官网上线，支持公告、动态、赛事与便捷工具。'},

  {date:'2026-08',text:'液态玻璃主题上线，自由拖动、透明质感掀起热潮。'},

  {date:'2026-09',text:'反馈中心上线，玩家可直接提交问题与建议。'},

  {date:'2026-09',text:'管理团队亮相，与玩家一同守护这片潮汐。'},

  {date:'2026-09',text:'TST 便捷工具箱上线，JSON 解析等实用功能随开随用。'},

  {date:'2026-09',text:'中秋活动登场，限定兑换码与神秘潮汐开启。'},

  {date:'2026-11-07',text:'Java 版服务器开始筹备：基于 Paper 1.21.1，地址 mcp17.rhymc.com:1073，与基岩版独立运营，目前尚未开放。'},

  {date:'今天',text:'潮汐不止，故事仍在继续。'}

];

function histItems(){ return (SITE_DATA.announcements||[]).filter(a=>String(a.title||'').startsWith('hist:')); }

function renderHistory(){

  const el=document.getElementById('historyList');

  if(!el) return;

  const items=histItems().map(a=>({date:String(a.title).replace(/^hist:/,''), text:a.content}));

  const src=items.length?items:DEFAULT_HISTORY;

  el.innerHTML=src.map(h=>'<div class="history-item"><span class="hi-date">'+esc(h.date)+'</span>'+esc(h.text)+'</div>').join('');

}

function renderAll(){

  renderNotices();

  renderSponsors();

  renderReplays();

  renderHistory();

}

function isVideoUrl(u){

  return /\.(mp4|webm|ogg|mov)(\?|$)/i.test(String(u||''));

}

function renderReplays(){

  const list=SITE_DATA.replays||[];

  $('#replayList').innerHTML=list.map(r=>{

    const vid=isVideoUrl(r.url)

      ? `<video controls preload="metadata" style="width:100%;max-height:380px;background:#000;margin-top:8px;display:block;"><source src="${esc(r.url)}"></video>`

      : `<p style="margin-top:8px;"><a href="${esc(r.url)}" target="_blank" rel="noopener" style="color:var(--accent);">前往平台观看 →</a></p>`;

    return `

    <div class="card" style="margin-bottom:14px;">

      <h3>${esc(r.title)}</h3>

      <div class="date">${esc(r.date||'')}</div>

      ${vid}

    </div>`;

  }).join('')||'<div class="empty-hint">暂无赛事回放</div>';

}

function linkify(t){

  return esc(t).replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline;">$1</a>');

}

function renderNotices(){

  const list=(SITE_DATA.announcements||[]).filter(a=>!String(a.title||'').startsWith('hist:'));

  const cards=list.map(a=>`

    <div class="card" data-uid="notice-${esc(a.id)}">

      <h3>${esc(a.title)}</h3>

      <div class="x-meta"><span class="x-tag ${a.author?'player':'official'}">${a.author?'玩家投稿':'官方公告'}</span><span class="t">发布于 ${esc(a.date||'时间未标注')}</span></div>

      <div class="content collapse-box" id="nbox-${esc(a.id)}">${linkify(a.content)}</div>

      <button class="collapse-btn" data-box="nbox-${esc(a.id)}" style="display:none;">展开全部</button>

    </div>`).join('');

  $('#noticeList').innerHTML=cards||'<div class="empty-hint">暂无公告</div>';

  list.forEach(a=>{

    const bx=document.getElementById('nbox-'+a.id);

    const btn=bx?bx.nextElementSibling:null;

    if(bx&&btn&&String(a.content||'').length>90){

      btn.style.display='block';

      btn.onclick=function(){

        const open=bx.classList.toggle('open');

        btn.textContent=open?'↩ 收起并返回列表':'展开全部';

      };

    }

  });

}

function feedCard(f){

  const img=f.image?`<img class="feed-img" src="${esc(resolveImg(f.image))}" alt="${esc(f.title)}">`:'';

  const pin=f.pinned?'<span class="pinned-tag">置顶</span>':'';

  return `

  <div class="card" data-uid="feed-${esc(f.id)}" style="margin-bottom:14px;">

    <span class="post-pin" style="background:var(--danger);">官方</span>

    <h3>${esc(f.title)}${pin}</h3>

    <div class="date">${esc(f.date||'')}</div>

    <div class="content">${linkify(f.content)}</div>

    ${img}

  </div>`;

}

function renderSponsors(){

  const list=SITE_DATA.sponsors||[];

  if(!list.length){

    $('#sponsorList').innerHTML='<div class="empty-hint">暂无赞助记录</div>';

    return;

  }

  $('#sponsorList').innerHTML=`

  <table style="width:100%;border-collapse:collapse;font-size:14px;">

  <thead><tr style="text-align:left;color:var(--text-secondary);border-bottom:1px solid var(--border);">

  <th style="padding:6px 4px;">名次</th><th style="padding:6px 4px;">玩家</th><th style="padding:6px 4px;">金额</th>

  </tr></thead><tbody>

  ${list.map((s,i)=>`

    <tr style="border-bottom:1px solid var(--border);">

      <td style="padding:8px 4px;">${i+1}</td>

      <td style="padding:8px 4px;font-weight:600;">${esc(s.name)}</td>

      <td style="padding:8px 4px;color:var(--accent);font-weight:600;">${esc(s.amount)}</td>

    </tr>`).join('')}

  </tbody></table>`;

}







const RULES={
treatyTitle:'The Slow Tide 综合玩家公约',
subTitle:'生效日期：2026年10月13日　|　适用范围：网易基岩版 TST 山头、Java 版 The Slow Tide、官方网站及 App',
intro:[],
toc:[
['ch1','第一章 总则'],
['ch2','第二章 通用玩家行为准则'],
['ch3','第三章 网易基岩版专章'],
['ch4','第四章 Java 版专章'],
['ch5','第五章 官网与 App 社区专章'],
['ch6','第六章 违规处理与申诉机制']
],
sections:[

{id:'ch1',title:'第一章 总则',paras:[
{h:'第1条 宗旨与效力',html:'<p>本公约旨在为 The Slow Tide 旗下所有游戏服务器、官方网站及 App 用户提供公平、稳定、友好的游玩与交流环境。本公约所有条款具备通用性、约束性与权威性。凡进入任何服务器、访问官网或使用 App，即视为已完整阅读、理解并同意本公约全部内容。</p>'},
{h:'第2条 合规与免责声明',html:'<p>全体玩家在游戏内及关联社群、官网、App 的一切行为，必须严格遵守《中华人民共和国法律法规》。</p><p>本服务器的运营须同时遵守 Mojang AB 及网易公司的相关规定，具体条款详见：</p><ul><li>《Minecraft 最终用户许可协议》（EULA）：<a href="https://www.minecraft.net/zh-hans/eula" target="_blank" rel="noopener">https://www.minecraft.net/zh-hans/eula</a></li><li>《网易游戏使用许可及服务协议》：<a href="https://unisdk.update.netease.com/html/latest_v6.html" target="_blank" rel="noopener">https://unisdk.update.netease.com/html/latest_v6.html</a></li></ul>'},
{h:'第3条 最终解释权',html:'<p>针对本公约未明文列举，但确实扰乱秩序、破坏环境、侵害他人权益的行为，管理组有权根据实际影响做出合理判定。本公约的最终解释权归 The Slow Tide 管理组所有。规则重大变更将提前公告，继续游玩即视为同意新规。</p>'}
]},

{id:'ch2',title:'第二章 通用玩家行为准则（所有平台生效）',paras:[
{h:'第4条 基础行为与反作弊',html:'<ul><li>全面禁止任何形式的外挂、作弊程序、自动脚本（包括但不限于自动挖矿、飞行、X-Ray、脚本刷屏）。</li><li>光影、小地图等纯客户端优化允许使用，但不得读取服务端未发送的隐藏数据。</li><li>严禁利用游戏 BUG、机制漏洞实施破坏、牟利、扰民。</li><li>严禁一切危害服务器安全、运行稳定、公共利益的行为。</li></ul>'},
{h:'第5条 聊天与社交',html:'<ul><li>官方交流语言为中文（简体/繁体）。</li><li>严禁发布、传播涉黄、涉暴、涉政、低俗或违法违规内容，一经发现永久封禁。</li><li>禁止刷屏、广告、恶意骚扰、人身攻击、地域歧视或造谣传谣。</li><li>禁止私自向服务器或社群添加各类机器人、自动推送程序。</li></ul>'},
{h:'第6条 纠纷与干预',html:'<ul><li>管理组不受理普通拆家、偷家等私人纠纷（外挂破坏、恶性BUG滥用除外）。</li><li>玩家产生纠纷时，禁止情绪化闹事，应通过官方渠道反馈。严禁私下使用非正当手段报复。</li><li>因不可抗力、网络故障造成的数据丢失，管理组尽力修复，但不承担赔偿责任。</li></ul>'}
]},

{id:'ch3',title:'第三章 网易基岩版专章（TST 山头）',paras:[
{h:'第7条 建筑与领地保护',html:'<ul><li>服务器默认无全域建筑保护，未圈地区域建筑损毁风险由玩家自行承担。</li><li>严禁破坏、损毁公共建筑（主城、传送点、出生点等）。</li><li>领地所有者连续30天未登录，领地自动回收。</li></ul>'},
{h:'第8条 资源、红石与生物',html:'<ul><li>禁止在非领地范围大规模破坏地形、填埋水域。</li><li>红石生电设备必须有独立开关，人走机停，严禁超规格多核堆叠与高频卡服装置。</li><li>禁止在公共区域建造大型刷怪塔、大规模村民繁殖机。禁止利用生物寻路机制恶意卡服。</li></ul>'},
{h:'第9条 末地特别公约',html:'<ul><li>禁止恶意破坏末地地形、末地城、末地船。</li><li>禁止无节制刷杀末影人；末地资源全服共享，禁止垄断。</li><li>严禁在末地全境放置哭泣的黑曜石。</li><li>挑战末影龙后请清理障碍，禁止利用漏洞重复获取龙蛋、鞘翅。</li></ul>'}
]},

{id:'ch4',title:'第四章 Java 版专章（The Slow Tide）',paras:[
{h:'第10条 独立运营声明',html:'<p>Java 版与网易基岩版独立运营，存档、规则、账号、数据与货币均不互通。Java 版不提供任何形式的物品跨服转移。</p>'},
{h:'第11条 服务器信息与登录安全',html:'<ul><li>地址：mcp17.rhymc.com:1073｜核心：Paper 1.21.1</li><li>Java 服采用离线登录（不校验正版）。进服请立即使用 /login 设置密码并牢记。</li><li>昵称先到先得，禁止冒用他人昵称。因未设密码或外泄导致的损失，管理组不承担赔偿责任。</li></ul>'},
{h:'第12条 生电与领地规范',html:'<ul><li>对生电设施采取宽松态度，允许长期运行且不设规模上限，但必须遵守：设备带独立开关、人走机停；禁止刻意制造超高频红石钟；TPS 持续低于 15 时，管理组有权要求限流或拆除。</li><li>领地使用 GriefPrevention 圈地，未圈地区域不受保护；严禁在主城、出生点周边恶意圈地占位。</li><li>严禁利用离线机制批量注册小号刷物资/刷领地，小号与大号共享处罚。</li></ul>'}
]},

{id:'ch5',title:'第五章 官网与 App 社区专章',paras:[
{h:'第13条 账号与数据互通',html:'<ul><li>官方网址：<a href="https://theslowtide.pages.dev/" target="_blank" rel="noopener">https://theslowtide.pages.dev/</a></li><li>玩家需妥善保管官网/App 的登录邮箱与验证码。禁止利用脚本恶意刷取官网签到积分、抽奖次数。</li><li>官网与 App 的积分、兑换记录以服务器后台数据为准。详细的数据收集与隐私保护规则请参阅：<a href="https://theslowtide.pages.dev/#privacy">《The Slow Tide 隐私政策》</a></li></ul>'},
{h:'第14条 商城与赞助',html:'<ul><li>官网商城的所有积分兑换、赞助行为，均需遵循<a href="https://theslowtide.pages.dev/#shopterms">《The Slow Tide 官网商城与赞助专项协议》</a>。</li><li>严禁利用漏洞刷取积分、恶意退款，或将积分/商品进行现实货币交易（RMB交易）。</li></ul>'},
{h:'第15条 社区发言与反馈',html:'<ul><li>在官网聊天室、反馈中心、App 社区发言时，同样适用第二章的聊天社交规范。</li><li>反馈问题需客观真实，禁止捏造事实诬告他人。对于恶意利用官网反馈系统进行刷屏、注入攻击者，将直接封禁关联游戏账号。</li></ul>'}
]},

{id:'ch6',title:'第六章 违规处理与申诉机制',paras:[
{h:'第16条 处罚梯度',html:'<ul><li>轻微违规：口头警告、收回违规所得、临时限制部分权限。</li><li>中度违规：清除违规资产、限时封禁账号（游戏或官网）。</li><li>严重违规（如作弊、漏洞刷物、恶劣破坏、涉政涉黄）：直接永久封禁，不予警告。</li></ul>'},
{h:'第17条 申诉渠道',html:'<p>玩家对处罚有异议，可凭有效证据通过官网反馈页（<a href="?p=feedback">https://theslowtide.pages.dev/?p=feedback</a>）提交申诉。管理组承诺在三个工作日内予以回复。严禁通过私聊管理员处理纠纷或解封。</p>'},
{h:'第18条 管理组职责',html:'<p>管理组秉持公正、公开、透明原则，接受全体玩家监督。管理员不得利用权限给予亲友特殊优待，不得无故干涉玩家合规玩法。如有违规操作，可向其他管理成员或服主举报。</p>'}
]}

],
makeNote:'附则：条约制定说明',
makers:'本公约参考了国内多社区 Minecraft 服务器成熟管理框架，以及公开服务器规约，并结合 The Slow Tide 实际运营情况编写。参与制定玩家：执又之贤、极岚 及 The Slow Tide 服务器全体参与研讨玩家。',
refNote:'免责声明：',
refs:['本公约目前仍在持续修订中，后续将根据实际情况进一步完善。如有建议，欢迎通过官网反馈页提交。'],
closing:''
};

function renderRules(){

  const R=RULES;

  const dom=$('#ruleContent');

  let html='';

  html+='<div class="rule-section"><h3>'+esc(R.treatyTitle)+'</h3>';

  html+='<p>'+esc(R.subTitle)+'</p>';

  for(const p of R.intro){ html+='<p>'+esc(p)+'</p>'; }

  html+='<p><strong>目录（点击跳转）</strong></p><ul id="ruleToc">';

  for(const item of R.toc){ html+='<li><a href="#'+item[0]+'">'+esc(item[1])+'</a></li>'; }

  html+='</ul></div>';

  for(const sec of R.sections){

    html+='<div class="rule-section" id="'+sec.id+'"><h3>'+esc(sec.title)+'</h3>';

    for(const p of sec.paras){ if(p && typeof p==='object' && p.html){ html+='<div class="rule-art"><h4>'+esc(p.h||'')+'</h4>'+p.html+'</div>'; } else { html+='<p>'+esc(p)+'</p>'; } }

    html+='</div>';

  }

  html+='<div class="rule-section"><p><strong>'+esc(R.makeNote)+'</strong></p>';

  html+='<p>'+esc(R.makers)+'</p>';

  html+='<p><br><strong>'+esc(R.refNote)+'</strong></p>';

  for(const r of R.refs){ html+='<p>'+esc(r)+'</p>'; }

  html+='<p>'+esc(R.closing)+'</p></div>';

  dom.innerHTML=html;

}

const ruleScrollDom=$('#ruleScrollDom');

function scrollToSec(id){

  const tar=document.getElementById(id);

  if(!tar){ return; }

  const top=tar.getBoundingClientRect().top-ruleScrollDom.getBoundingClientRect().top+ruleScrollDom.scrollTop;

  ruleScrollDom.scrollTo({top:top-16,behavior:'smooth'});

}

document.addEventListener('click',(e)=>{

  const a=e.target.closest('#ruleToc a');

  if(a){ e.preventDefault(); scrollToSec(a.getAttribute('href').substring(1)); }

});



$('#ruleSearchBtn').onclick=()=>doRuleSearch($('#ruleSearchInput').value);

$('#ruleSearchInput').addEventListener('keydown',(e)=>{

  if(e.key==='Enter' && !suggestOpen('ruleSuggest')){ doRuleSearch(e.target.value); }

});

function doRuleSearch(kw){

  const tip=$('#ruleTip');

  tip.textContent='';

  kw=kw.trim();

  if(!kw){ tip.textContent='请输入搜索关键词'; return; }

  const kwLow=kw.toLowerCase();

  const sections=document.querySelectorAll('.rule-section');

  let found=false;

  for(const sec of sections){

    if(sec.innerText.toLowerCase().includes(kwLow)){

      scrollToSec(sec.id);

      tip.textContent='已定位关键词：'+kw;

      found=true; break;

    }

  }

  if(!found){ tip.textContent='未在公约中找到匹配关键词'; }

}







function searchUnits(){

  const units=[];

  const pids=['home','notice','feed','event','cdkey','sponsor','rule'];

  const navName={home:'首页',notice:'公告',feed:'动态',event:'赛事活动',cdkey:'兑换码',sponsor:'服务器赞助',rule:'玩家公约'};

  for(const pid of pids){ units.push({page:pid, text:navName[pid], kind:'page'}); }

  for(const a of (SITE_DATA.announcements||[])){ if(!String(a.title||'').startsWith('hist:')) units.push({page:'notice', elId:'notice-'+a.id, text:a.title+' '+a.content, kind:'公告'}); }

  for(const f of (SITE_DATA.feeds||[])){ units.push({page:'feed', elId:'feed-'+f.id, text:f.title+' '+f.content, kind:'动态'}); }

  for(const s of (SITE_DATA.sponsors||[])){ units.push({page:'sponsor', text:'赞助 '+s.name+' '+s.amount, kind:'赞助'}); }

  const sections=document.querySelectorAll('.rule-section');

  sections.forEach((sec,idx)=>{

    units.push({page:'rule', ruleSec:sec.id||('sec'+idx), text:sec.innerText, kind:'公约'});

  });

  
  const wk=document.querySelectorAll('#wk2Main .wk2-art');
  wk.forEach((sec,idx)=>{
    var uid=sec.getAttribute('data-uid');
    if(!uid) return;
    units.push({page:'wiki', elId:uid, text:sec.innerText, kind:'Wiki'});
  });

  return units;

}

function clearHighlight(){

  document.querySelectorAll('mark').forEach(m=>{

    const t=document.createTextNode(m.textContent);

    m.parentNode.replaceChild(t,m);

  });

  document.querySelectorAll('.search-flash').forEach(el=>el.classList.remove('search-flash'));

}

function highlightIn(el,kwLow){

  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null);

  const nodes=[];

  while(walker.nextNode()){

    const n=walker.currentNode;

    if(n.nodeValue && n.nodeValue.toLowerCase().includes(kwLow)){ nodes.push(n); }

  }

  nodes.forEach(n=>{

    const frag=document.createDocumentFragment();

    let rest=n.nodeValue, low=rest.toLowerCase(), idx=low.indexOf(kwLow);

    while(idx!==-1){

      frag.appendChild(document.createTextNode(rest.slice(0,idx)));

      const mk=document.createElement('mark');

      mk.textContent=rest.slice(idx,idx+kwLow.length);

      frag.appendChild(mk);

      rest=rest.slice(idx+kwLow.length);

      low=rest.toLowerCase();

      idx=low.indexOf(kwLow);

    }

    frag.appendChild(document.createTextNode(rest));

    n.parentNode.replaceChild(frag,n);

  });

  el.classList.add('search-flash');

  setTimeout(()=>{ if(el){ el.classList.remove('search-flash'); } },1800);

}

function goToUnit(u,kw){

  clearHighlight();

  switchPage(u.page);

  const kwLow=kw.toLowerCase();

  requestAnimationFrame(()=>{

    let el=null;

    if(u.ruleSec){ el=document.getElementById(u.ruleSec); }

    else if(u.elId){ el=document.getElementById(u.elId)||document.querySelector('[data-uid="'+u.elId+'"]'); }

    if(u.page==='wiki' && window.__wkOpen){ window.__wkOpen(u.elId); return; }
    if(u.page==='rule' && el){ scrollToSec(u.ruleSec); }

    else if(el){ el.scrollIntoView({behavior:'smooth',block:'center'}); }

    if(el){ highlightIn(el,kwLow); }

  });

  hideResults();

}

function snippet(text,kwLow){

  const idx=text.toLowerCase().indexOf(kwLow);

  if(idx<0){ return text.slice(0,60); }

  const start=Math.max(0,idx-18);

  const end=Math.min(text.length,idx+kwLow.length+42);

  return (start>0?'…':'')+text.slice(start,end)+(end<text.length?'…':'');

}

function renderResults(matches,kw){

  const box=$('#globalResults');

  box.innerHTML='';

  const head=document.createElement('div');

  head.className='results-head';

  head.textContent='找到'+matches.length+'条结果，点击跳转：'+kw;

  box.appendChild(head);

  const kwLow=kw.toLowerCase();

  matches.forEach(m=>{

    const row=document.createElement('div');

    row.className='result-item';

    const badge=document.createElement('span');

    badge.className='result-badge';

    badge.textContent=m.kind||m.page;

    const snip=document.createElement('span');

    snip.className='result-snip';

    snip.textContent=snippet(m.text,kwLow);

    row.appendChild(badge);

    row.appendChild(snip);

    row.onclick=()=>goToUnit(m,kw);

    box.appendChild(row);

  });

  box.classList.add('show');

}

function hideResults(){

  const box=$('#globalResults');

  box.classList.remove('show');

  box.innerHTML='';

}

function doGlobalSearch(kw){

  const tip=$('#globalTip');

  tip.textContent='';

  hideResults();

  kw=kw.trim();

  if(!kw){ tip.textContent='请输入搜索关键词'; return; }

  const kwLow=kw.toLowerCase();

  const matches=searchUnits().filter(u=>u.text.toLowerCase().includes(kwLow));

  if(!matches.length){ tip.textContent='网站内未检索到该关键词'; return; }

  if(matches.length===1){

    goToUnit(matches[0],kw);

    tip.textContent='已定位关键词：'+kw;

    return;

  }

  renderResults(matches,kw);

}

$('#globalSearchBtn').onclick=()=>doGlobalSearch($('#globalSearchInput').value);

$('#globalSearchInput').addEventListener('keydown',(e)=>{

  if(e.key==='Enter' && !suggestOpen('globalSuggest')){ doGlobalSearch(e.target.value); }

});

$('#globalSearchInput').addEventListener('input',()=>hideResults());







function suggestOpen(id){ return document.getElementById(id).classList.contains('show'); }

function getSuggestions(kwLow){

  const pool=['首页','公告','动态','赛事活动','兑换码','服务器赞助','玩家公约','服务器地址','QQ交流群','裂痕杯','PVP','红石','生电','建筑','领地','经济','交易','村民','外挂','赌博','赞助','运行时间','状态'];

  for(const s of RULES.sections){ pool.push(s.title); }

  return pool.filter(x=>x.toLowerCase().includes(kwLow)).slice(0,8);

}

function initSuggest(inputId,boxId,runSearch){

  const input=document.getElementById(inputId);

  const box=document.getElementById(boxId);

  let active=-1;

  function close(){ box.innerHTML=''; box.classList.remove('show'); active=-1; }

  function render(items){

    box.innerHTML='';

    items.forEach((it,i)=>{

      const div=document.createElement('div');

      div.className='suggest-item';

      div.textContent=it;

      div.onmouseenter=()=>setActive(i);

      div.onclick=()=>{ input.value=it; close(); runSearch(it); };

      box.appendChild(div);

    });

    box.classList.add('show');

    active=-1;

  }

  function setActive(i){

    active=i;

    Array.from(box.children).forEach((c,k)=>c.classList.toggle('active',k===i));

    const el=box.children[i];

    if(el){ el.scrollIntoView({block:'nearest'}); }

  }

  input.addEventListener('focus',()=>{

    const kw=input.value.trim();

    if(!kw){ render(['服务器地址','QQ交流群','玩家公约','兑换码','裂痕杯','赞助']); }

  });

  input.addEventListener('input',()=>{

    const kw=input.value.trim();

    if(!kw){ render(['服务器地址','QQ交流群','玩家公约','兑换码','裂痕杯','赞助']); return; }

    const items=getSuggestions(kw.toLowerCase());

    if(!items.length){ close(); return; }

    render(items);

  });

  input.addEventListener('keydown',(e)=>{

    if(!box.classList.contains('show') || !box.children.length){ return; }

    const n=box.children.length;

    if(e.key==='ArrowDown'){ e.preventDefault(); setActive((active+1)%n); }

    else if(e.key==='ArrowUp'){ e.preventDefault(); setActive((active-1+n)%n); }

    else if(e.key==='Enter'){

      if(active>=0 && box.children[active]){

        e.preventDefault();

        const it=box.children[active].textContent;

        input.value=it; close(); runSearch(it);

      }

    } else if(e.key==='Escape'){ close(); }

  });

  document.addEventListener('click',(e)=>{

    if(!e.target.closest('.search-row')){ close(); }

  });

}

initSuggest('globalSearchInput','globalSuggest',(kw)=>doGlobalSearch(kw));

initSuggest('ruleSearchInput','ruleSuggest',(kw)=>doRuleSearch(kw));







const osModal=$('#osModal');

function openOs(){ if(osModal) osModal.classList.add('open'); }

function closeOs(){ if(osModal) osModal.classList.remove('open'); }

$('#osClose').onclick=closeOs;

$('#osCancel').onclick=closeOs;

$('#osGo').onclick=()=>{ closeOs(); window.open('https://github.com/severuszx/TST','_blank'); };

osModal.addEventListener('click',(e)=>{ if(e.target===osModal){ closeOs(); } });

let ADMIN_TOKEN=sessionStorage.getItem('tst_admin_token')||'';

const adminModal=$('#adminModal');

function openAdmin(){

  adminModal.classList.add('open');

  if(ADMIN_TOKEN){ showAdminPanel(); } else { $('#adminLoginBox').style.display='block'; $('#adminPanel').style.display='none'; }

}

function closeAdmin(){ adminModal.classList.remove('open'); }

$('#adminClose').onclick=()=>closeAdmin();

adminModal.addEventListener('click',(e)=>{

  if(e.target===adminModal){ closeAdmin(); }

});

$('#adminLoginBtn').onclick=async()=>{

  const pwd=$('#adminPwd').value;

  if(!pwd){ showToast('请输入密码'); return; }

  const r=await fetch('https://tst-server-site.pages.dev/api/admin',{

    method:'POST',

    headers:{'Content-Type':'application/json'},

    body:JSON.stringify({action:'login',password:pwd})

  });

  const d=await r.json();

  if(d.ok){

    ADMIN_TOKEN=d.token;

    sessionStorage.setItem('tst_admin_token',ADMIN_TOKEN);

    sessionStorage.setItem('tst_admin_pw',pwd);

    showToast('登录成功');

    showAdminPanel();

  }else{

    showToast(d.error||'登录失败');

  }

};

$('#adminPwd').addEventListener('keydown',(e)=>{

  if(e.key==='Enter'){ $('#adminLoginBtn').click(); }

});

function showAdminPanel(){

  $('#adminLoginBox').style.display='none';

  $('#adminPanel').style.display='block';

  refreshAdminLists();

  loadStats();

}

const lpEditorBtn=$('#lpEditorBtn');

if(lpEditorBtn){

  lpEditorBtn.onclick=async()=>{

    const pw=sessionStorage.getItem('tst_admin_pw')||'';

    const headers=pw?{'x-admin-pw':pw}:{'Authorization':'Bearer '+(ADMIN_TOKEN||'')};

    const w=window.open('about:blank','_blank');

    if(w){ try{ w.opener=null; }catch(e){} }

    try{

      const r=await fetch('/api/admin/luckperms',{headers:headers});

      const d=await r.json();

      if(d&&d.ok&&d.url){ if(w){ w.location.href=d.url; } else { showToast('浏览器拦截了新窗口'); } }

      else{ if(w){ w.close(); } showToast(d&&d.error==='not_configured'?'权限编辑器链接未配置':(d&&d.error==='forbidden'?'无管理员权限':'打开失败')); }

    }catch(e){ if(w){ w.close(); } showToast('网络错误，请稍后重试'); }

  };

}

async function loadStats(){

  const pw = sessionStorage.getItem('tst_admin_pw');

  if(!pw){ return; }

  const el = $('#paneStats');

  try{

    const r = await fetch('https://theslowtidefk.pages.dev/api/stats', { headers:{'x-admin-pw':pw} });

    const d = await r.json();

    if(!d.ok){ if(el) el.innerHTML='<div class="card"><div style="color:var(--text-secondary);font-size:13px;">统计加载失败：'+(d.error||'未知错误')+'</div></div>'; return; }

    $('#stTodayPv').textContent = d.today_pv;

    $('#stTodayUv').textContent = d.today_uv;

    $('#stTotalPv').textContent = d.total_pv;

    $('#stTotalUv').textContent = d.total_uv;

    const tv = d.trend || [];

    const max = Math.max(1, ...tv.map(x=>x.pv));

    $('#stTrend').innerHTML = tv.map(x=>{

      const h = Math.max(2, Math.round(x.pv/max*100));

      return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;">'

        + '<div style="width:100%;background:var(--accent);opacity:.85;border-radius:4px 4px 0 0;height:'+h+'px;" title="'+x.vdate+' PV:'+x.pv+' UV:'+x.uv+'"></div>'

        + '<div style="font-size:10px;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;">'+String(x.vdate).slice(5)+'</div>'

        + '<div style="font-size:10px;color:var(--text-secondary);">'+x.pv+'</div></div>';

    }).join('') || '<span style="font-size:12px;color:var(--text-secondary);">暂无数据</span>';

    const pg = d.pages || [];

    $('#stPages').innerHTML = pg.map((x,i)=>{

      return '<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px dashed var(--border);">'

        + '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:70%;">'+(i+1)+'. '+esc(x.path)+'</span>'

        + '<span style="color:var(--text-secondary);">'+x.n+' 次</span></div>';

    }).join('') || '<span style="font-size:12px;color:var(--text-secondary);">暂无数据</span>';

    const dv = d.devices || [];

    const totalDev = dv.reduce((s,x)=>s+x.n,0) || 1;

    $('#stDevices').innerHTML = dv.map(x=>{

      const w = Math.round(x.n/totalDev*100);

      return '<div style="display:flex;align-items:center;gap:8px;padding:3px 0;">'

        + '<span style="width:70px;">'+(x.t==='mobile'?'手机':'电脑')+'</span>'

        + '<div style="flex:1;height:10px;background:var(--bg-secondary);border-radius:5px;overflow:hidden;"><div style="width:'+w+'%;height:100%;background:var(--accent);"></div></div>'

        + '<span>'+w+'%</span></div>';

    }).join('') || '<span style="font-size:12px;color:var(--text-secondary);">暂无数据</span>';

  }catch(e){

    if(el) el.innerHTML='<div class="card"><div style="color:var(--text-secondary);font-size:13px;">统计服务暂时不可用，请稍后重试。</div></div>';

  }

}



document.querySelectorAll('.admin-tab').forEach(t=>{

  t.onclick=()=>{

    document.querySelectorAll('.admin-tab').forEach(x=>x.classList.remove('active'));

    document.querySelectorAll('.admin-pane').forEach(x=>x.classList.remove('active'));

    t.classList.add('active');

    $('#pane'+t.dataset.tab.charAt(0).toUpperCase()+t.dataset.tab.slice(1)).classList.add('active');

  };

});

async function adminApi(action,data,extra){

  let r;

  try{

    r=await fetch('https://tst-server-site.pages.dev/api/admin',{

      method:'POST',

      headers:{'Content-Type':'application/json','Authorization':'Bearer '+ADMIN_TOKEN},

      body:JSON.stringify({action,data,...(extra||{})})

    });

  }catch(err){ showToast('网络错误：数据服务暂时不可用，请稍后重试'); return null; }

  if(r.status===503||r.status===502||r.status===504){ showToast('数据服务暂时不可用，请稍后重试'); return null; }

  let d;

  try{ d=await r.json(); }catch(err){ showToast('服务响应异常，请重试'); return null; }

  if(!d.ok && r.status===401){

    ADMIN_TOKEN='';

    sessionStorage.removeItem('tst_admin_token');

    showToast('登录已过期，请重新登录');

    document.getElementById('adminLoginBox').style.display='block';

    document.getElementById('adminPanel').style.display='none';

    return null;

  }

  if(!d.ok){ showToast(d.error||d.msg||'操作失败，请重试'); return null; }

  return d;

}

async function refreshAdminLists(){

  if(ADMIN_TOKEN){

    await loadData();

  }

  renderAdminNotices();

  renderAdminHistory();

  renderAdminFeeds();

  renderAdminSponsors();

  renderAdminReplays();

  renderAdminImages();

}

function renderAdminNotices(){

  const list=(SITE_DATA.announcements||[]).filter(a=>!String(a.title||'').startsWith('hist:'));

  $('#anList').innerHTML=list.map(a=>`

  <div class="admin-list-item">

    <div>

      <strong>${esc(a.title)}</strong>

      <div class="meta">${esc(a.date||'')}</div>

      <div style="font-size:13px;color:var(--text-secondary);margin-top:4px;">${esc(a.content)}</div>

    </div>

    <div class="ops"><button class="btn" data-edit="announcement" data-id="${esc(a.id)}">编辑</button><button class="btn btn-danger" data-del="announcement" data-id="${esc(a.id)}">删除</button></div>

  </div>`).join('')||'<div class="empty-hint">暂无公告</div>';

}

function renderAdminHistory(){

  const list=histItems();

  $('#hyList').innerHTML=list.map(a=>`

  <div class="admin-list-item">

    <div>

      <strong>${esc(String(a.title).replace(/^hist:/,''))}</strong>

      <div class="meta">${esc(a.date||'')}</div>

      <div style="font-size:13px;color:var(--text-secondary);margin-top:4px;">${esc(a.content)}</div>

    </div>

    <div class="ops"><button class="btn" data-edit="history" data-id="${esc(a.id)}">编辑</button><button class="btn btn-danger" data-del="history" data-id="${esc(a.id)}">删除</button></div>

  </div>`).join('')||'<div class="empty-hint">暂无历史，可添加后展示在首页</div>';

}

function renderAdminFeeds(){

  const list=SITE_DATA.feeds||[];

  $('#fdList').innerHTML=list.map(f=>`

  <div class="admin-list-item">

    <div>

      <strong>${esc(f.title)}${f.pinned?' <span class="pinned-tag">置顶</span>':''}</strong>

      <div class="meta">${esc(f.date||'')}</div>

      <div style="font-size:13px;color:var(--text-secondary);margin-top:4px;">${esc(f.content)}</div>

      ${f.image?`<img src="${esc(resolveImg(f.image))}" alt="配图" style="max-width:120px;border-radius:4px;margin-top:6px;border:1px solid var(--border);">`:''}

    </div>

    <div class="ops"><button class="btn" data-edit="feed" data-id="${esc(f.id)}">编辑</button><button class="btn btn-danger" data-del="feed" data-id="${esc(f.id)}">删除</button></div>

  </div>`).join('')||'<div class="empty-hint">暂无动态</div>';

}

function renderAdminSponsors(){

  const list=SITE_DATA.sponsors||[];

  $('#spList').innerHTML=list.map(s=>`

  <div class="admin-list-item">

    <div><strong>${esc(s.name)}</strong> <span class="meta">赞助 ${esc(s.amount)}</span></div>

    <div class="ops"><button class="btn" data-edit="sponsor" data-id="${esc(s.id)}">编辑</button><button class="btn btn-danger" data-del="sponsor" data-id="${esc(s.id)}">删除</button></div>

  </div>`).join('')||'<div class="empty-hint">暂无赞助记录</div>';

}

document.addEventListener('click',async(e)=>{

  const btn=e.target.closest('[data-del]');

  if(!btn || !ADMIN_TOKEN){ return; }

  const kind=btn.dataset.del, id=btn.dataset.id;

  const action=kind==='announcement'||kind==='history'?'deleteAnnouncement':kind==='feed'?'deleteFeed':kind==='sponsor'?'deleteSponsor':kind==='replay'?'deleteReplay':'deleteImage';

  if(!await TSTUI.confirm('确定删除这条记录吗？',{title:'删除记录',okText:'删除'})){ return; }

  const d=await adminApi(action,{id});

  if(d && d.ok){

    SITE_DATA={...SITE_DATA,...d};

    showToast('已删除');

    renderAdminNotices(); renderAdminHistory(); renderAdminFeeds(); renderAdminSponsors(); renderAdminReplays(); renderAdminImages(); renderAll();

  }

});



let editingAn=null, editingHy=null, editingFd=null, editingSp=null;

document.addEventListener('click',(e)=>{

  const eb=e.target.closest('[data-edit]');

  if(!eb || !ADMIN_TOKEN){ return; }

  const kind=eb.dataset.edit, id=eb.dataset.id;

  if(kind==='announcement'){

    const a=(SITE_DATA.announcements||[]).find(x=>x.id===id);

    if(!a){ return; }

    $('#anTitle').value=a.title;

    $('#anContent').value=a.content;

    $('#anDate').value=a.date||'';

    editingAn=id;

    $('#anAddBtn').textContent='保存修改';

    $('#anCancelBtn').style.display='';

    $('#paneNotice .card').scrollIntoView({behavior:'smooth',block:'start'});

  }else if(kind==='history'){

    const a=(SITE_DATA.announcements||[]).find(x=>x.id===id && String(x.title||'').startsWith('hist:'));

    if(!a){ return; }

    $('#hyDate').value=String(a.title).replace(/^hist:/,'');

    $('#hyText').value=a.content;

    editingHy=id;

    $('#hyAddBtn').textContent='保存修改';

    $('#hyCancelBtn').style.display='';

    $('#paneHistory .card').scrollIntoView({behavior:'smooth',block:'start'});

  }else if(kind==='feed'){

    const f=(SITE_DATA.feeds||[]).find(x=>x.id===id);

    if(!f){ return; }

    $('#fdTitle').value=f.title;

    $('#fdContent').value=f.content;

    $('#fdDate').value=f.date||'';

    $('#fdPinned').checked=!!f.pinned;

    fdImageData=null;

    $('#fdImage').value='';

    editingFd=id;

    if(f.image){

      const src=resolveImg(f.image);

      if(src){

        $('#fdImgPreviewImg').src=src;

        $('#fdImgPreview').style.display='block';

      }else{

        $('#fdImgPreview').style.display='none';

      }

      $('#fdImageRef').value=f.image.startsWith('img:')?f.image:'';

    }else{

      $('#fdImgPreview').style.display='none';

      $('#fdImageRef').value='';

    }

    $('#fdAddBtn').textContent='保存修改';

    $('#fdCancelBtn').style.display='';

    $('#paneFeed .card').scrollIntoView({behavior:'smooth',block:'start'});

  }else if(kind==='sponsor'){

    const s=(SITE_DATA.sponsors||[]).find(x=>x.id===id);

    if(!s){ return; }

    $('#spName').value=s.name;

    $('#spAmount').value=s.amount;

    editingSp=id;

    $('#spAddBtn').textContent='保存修改';

    $('#spCancelBtn').style.display='';

    $('#paneSponsor .card').scrollIntoView({behavior:'smooth',block:'start'});

  }else if(kind==='replay'){

    const r=(SITE_DATA.replays||[]).find(x=>x.id===id);

    if(!r){ return; }

    $('#rpTitle').value=r.title;

    $('#rpUrl').value=r.url;

    $('#rpDate').value=r.date||'';

    editingRp=id;

    $('#rpAddBtn').textContent='保存修改';

    $('#rpCancelBtn').style.display='';

    $('#paneReplay .card').scrollIntoView({behavior:'smooth',block:'start'});

  }

});

function cancelAnEdit(){

  editingAn=null;

  $('#anAddBtn').textContent='发布公告';

  $('#anCancelBtn').style.display='none';

  $('#anTitle').value=''; $('#anContent').value=''; $('#anDate').value='';

}

function cancelHyEdit(){

  editingHy=null;

  $('#hyAddBtn').textContent='添加历史';

  $('#hyCancelBtn').style.display='none';

  $('#hyDate').value=''; $('#hyText').value='';

}

function cancelFdEdit(){

  editingFd=null;

  $('#fdAddBtn').textContent='发布动态';

  $('#fdCancelBtn').style.display='none';

  $('#fdTitle').value=''; $('#fdContent').value=''; $('#fdDate').value='';

  $('#fdPinned').checked=false; $('#fdImage').value='';

  fdImageData=null; $('#fdImgPreview').style.display='none';

  $('#fdImageRef').value='';

}

function cancelSpEdit(){

  editingSp=null;

  $('#spAddBtn').textContent='添加赞助记录';

  $('#spCancelBtn').style.display='none';

  $('#spName').value=''; $('#spAmount').value='';

}

let editingRp=null;

function cancelRpEdit(){

  editingRp=null;

  $('#rpAddBtn').textContent='发布回放';

  $('#rpCancelBtn').style.display='none';

  $('#rpTitle').value=''; $('#rpUrl').value=''; $('#rpDate').value='';

}

$('#anCancelBtn').onclick=cancelAnEdit;

$('#hyCancelBtn').onclick=cancelHyEdit;

$('#fdCancelBtn').onclick=cancelFdEdit;

$('#hyAddBtn').onclick=async()=>{

  const date=$('#hyDate').value.trim(), text=$('#hyText').value.trim();

  if(!date||!text){ showToast('请填写历史日期和内容'); return; }

  const title='hist:'+date;

  const d=editingHy

    ? await adminApi('updateAnnouncement',{title,content:text,date:date||undefined},{id:editingHy})

    : await adminApi('addAnnouncement',{title,content:text,date:date||undefined});

  if(d && d.ok){

    SITE_DATA.announcements=d.announcements;

    const wasEdit=!!editingHy;

    cancelHyEdit();

    showToast(wasEdit?'历史已更新':'历史已添加');

    renderAdminHistory(); renderAll();

  } else { showToast('保存失败，请检查登录状态'); }

};

$('#spCancelBtn').onclick=cancelSpEdit;

$('#rpCancelBtn').onclick=cancelRpEdit;



$('#anAddBtn').onclick=async()=>{

  const title=$('#anTitle').value.trim(), content=$('#anContent').value.trim(), date=$('#anDate').value.trim();

  if(!title||!content){ showToast('请填写标题和内容'); return; }

  const d=editingAn

    ? await adminApi('updateAnnouncement',{title,content,date:date||undefined},{id:editingAn})

    : await adminApi('addAnnouncement',{title,content,date:date||undefined});

  if(d && d.ok){

    SITE_DATA.announcements=d.announcements;

    const wasEdit=!!editingAn;

    cancelAnEdit();

    showToast(wasEdit?'公告已更新':'公告已发布');

    renderAdminNotices(); renderAdminHistory(); renderAll();

  }

};



let fdImageData=null;

$('#fdImage').addEventListener('change',(e)=>{

  const file=e.target.files[0];

  if(!file){ fdImageData=null; $('#fdImgPreview').style.display='none'; return; }

  if(file.size>1.5*1024*1024){ showToast('图片超过 1.5MB，请压缩后上传'); e.target.value=''; fdImageData=null; $('#fdImgPreview').style.display='none'; return; }

  const reader=new FileReader();

  reader.onload=()=>{

    fdImageData=reader.result;

    $('#fdImgPreviewImg').src=fdImageData;

    $('#fdImgPreview').style.display='block';

  };

  reader.readAsDataURL(file);

});

$('#fdAddBtn').onclick=async()=>{

  const title=$('#fdTitle').value.trim(), content=$('#fdContent').value.trim();

  const date=$('#fdDate').value.trim(), pinned=$('#fdPinned').checked;

  const ref=$('#fdImageRef').value.trim();

  if(!title||!content){ showToast('请填写标题和内容'); return; }

  const imgVal=fdImageData||ref||undefined;

  const d=editingFd

    ? await adminApi('updateFeed',{title,content,image:imgVal,pinned,date:date||undefined},{id:editingFd})

    : await adminApi('addFeed',{title,content,image:imgVal,pinned,date:date||undefined});

  if(d && d.ok){

    SITE_DATA.feeds=d.feeds;

    const wasEdit=!!editingFd;

    cancelFdEdit();

    showToast(wasEdit?'动态已更新':'动态已发布');

    renderAdminFeeds(); renderAll();

  }

};



$('#spAddBtn').onclick=async()=>{

  const name=$('#spName').value.trim(), amount=$('#spAmount').value.trim();

  if(!name||!amount){ showToast('请填写玩家名和金额'); return; }

  const d=editingSp

    ? await adminApi('updateSponsor',{name,amount},{id:editingSp})

    : await adminApi('addSponsor',{name,amount});

  if(d && d.ok){

    SITE_DATA.sponsors=d.sponsors;

    const wasEdit=!!editingSp;

    cancelSpEdit();

    showToast(wasEdit?'赞助记录已更新':'赞助记录已添加');

    renderAdminSponsors(); renderAll();

  }

};



function renderAdminReplays(){

  const list=SITE_DATA.replays||[];

  $('#rpList').innerHTML=list.map(r=>`

  <div class="admin-list-item">

    <div>

      <strong>${esc(r.title)}</strong>

      <div class="meta">${esc(r.date||'')}</div>

      <div style="font-size:13px;color:var(--text-secondary);margin-top:4px;word-break:break-all;">${esc(r.url)}</div>

    </div>

    <div class="ops"><button class="btn" data-edit="replay" data-id="${esc(r.id)}">编辑</button><button class="btn btn-danger" data-del="replay" data-id="${esc(r.id)}">删除</button></div>

  </div>`).join('')||'<div class="empty-hint">暂无赛事回放</div>';

}

$('#rpAddBtn').onclick=async()=>{

  const title=$('#rpTitle').value.trim(), url=$('#rpUrl').value.trim(), date=$('#rpDate').value.trim();

  if(!title||!url){ showToast('请填写标题和视频链接'); return; }

  const d=editingRp

    ? await adminApi('updateReplay',{title,url,date:date||undefined},{id:editingRp})

    : await adminApi('addReplay',{title,url,date:date||undefined});

  if(d && d.ok){

    SITE_DATA.replays=d.replays;

    const wasEdit=!!editingRp;

    cancelRpEdit();

    showToast(wasEdit?'回放已更新':'回放已发布');

    renderAdminReplays(); renderAll();

  }

};







function resolveImg(src){

  if(typeof src==='string' && src.startsWith('img:') && Array.isArray(SITE_DATA.images)){

    const it=SITE_DATA.images.find(x=>x.id===src.slice(4));

    if(it){ return it.data; }

  }

  return src;

}

function fmtSize(n){

  if(!n){ return ''; }

  if(n>1024*1024){ return (n/1024/1024).toFixed(1)+'MB'; }

  if(n>1024){ return Math.round(n/1024)+'KB'; }

  return n+'B';

}

function renderAdminImages(){

  const list=SITE_DATA.images||[];

  $('#imList').innerHTML=list.length

    ? `<div class="img-grid">${list.map(i=>`

      <div class="img-item">

        <img src="${esc(i.data)}" alt="${esc(i.name)}">

        <div class="im-name">${esc(i.name)}</div>

        <div class="im-meta">${fmtSize(i.size)} · ${esc(i.date||'')}</div>

        <div class="im-meta" style="word-break:break-all;">${esc('img:'+i.id)}</div>

        <div class="im-ops">

          <button class="btn" data-copyimg="${esc(i.id)}">复制引用</button>

          <button class="btn btn-danger" data-delimg="${esc(i.id)}">删除</button>

        </div>

      </div>`).join('')}</div>`

    : '<div class="empty-hint">暂无已上传图片</div>';

}

$('#imUploadBtn').onclick=async()=>{

  const file=$('#imFile').files[0];

  if(!file){ showToast('请先选择图片'); return; }

  if(file.size>1.5*1024*1024){ showToast('图片超过 1.5MB'); return; }

  const name=$('#imName').value.trim()||file.name;

  const reader=new FileReader();

  reader.onload=async()=>{

    const d=await adminApi('uploadImage',{name,data:reader.result});

    if(d && d.ok){

      SITE_DATA.images=d.images;

      $('#imFile').value=''; $('#imName').value='';

      showToast('图片已上传');

      renderAdminImages();

    }

  };

  reader.readAsDataURL(file);

};

document.addEventListener('click',async(e)=>{

  const cp=e.target.closest('[data-copyimg]');

  if(cp){

    const ref='img:'+cp.dataset.copyimg;

    try{

      await navigator.clipboard.writeText(ref);

      showToast('已复制引用：'+ref);

    }catch(err){ showToast('复制失败，请手动复制：'+ref); }

    return;

  }

  const dg=e.target.closest('[data-delimg]');

  if(!dg || !ADMIN_TOKEN){ return; }

  if(!await TSTUI.confirm('确定删除这张图片吗？引用它的动态将无法显示图片。',{title:'删除图片',okText:'删除'})){ return; }

  const d=await adminApi('deleteImage',{id:dg.dataset.delimg});

  if(d && d.ok){

    SITE_DATA.images=d.images;

    showToast('已删除');

    renderAdminImages(); renderAll();

  }

});

// ============================================================

// 回到顶部 / 快捷键

// ============================================================

const backTop=$('#backTop');

function updateBackTop(){

  const s=Math.max(window.scrollY||0, ruleScrollDom?ruleScrollDom.scrollTop:0);

  backTop.classList.toggle('show',s>300);

}

window.addEventListener('scroll',updateBackTop,{passive:true});

if(ruleScrollDom){ ruleScrollDom.addEventListener('scroll',updateBackTop,{passive:true}); }

backTop.onclick=()=>{

  window.scrollTo({top:0,behavior:'smooth'});

  if(ruleScrollDom){ ruleScrollDom.scrollTo({top:0,behavior:'smooth'}); }

};

document.addEventListener('keydown',(e)=>{

  if(e.key==='/' && !e.ctrlKey && !e.metaKey && !e.altKey){

    const tag=document.activeElement&&document.activeElement.tagName;

    if(tag!=='INPUT' && tag!=='TEXTAREA'){

      e.preventDefault();

      $('#globalSearchInput').focus();

    }

  }else if(e.key==='Escape'){

    const ae=document.activeElement;

    if(ae && (ae.id==='globalSearchInput'||ae.id==='ruleSearchInput')){ ae.blur(); }

  }

});

// ============================================================

// 初始化

// ============================================================

renderRules();

loadData();

// 旧浏览器检测（FNZ7A8）

try{ eval('const __t=()=>1;'); }catch(e){

  document.addEventListener('DOMContentLoaded',function(){

    var b=document.createElement('div');

    b.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#fbbf24;color:#1a1a1a;padding:10px 16px;font-size:13px;text-align:center;';

    b.textContent='当前浏览器版本过旧，部分功能可能无法正常显示，建议升级到最新版 Chrome / Edge / Firefox。';

    document.body.appendChild(b);

  });

}

// 访问统计（86QECW，本地计数，仅作参考）

(function(){

  try{

    var n=parseInt(localStorage.getItem('tst_visits')||'0',10)+1;

    localStorage.setItem('tst_visits',String(n));

    var el=document.getElementById('visitCount');

    if(el) el.textContent='本站访问 '+n+' 次';

  }catch(e){}

})();

// PWA 简易 Service Worker（2689L3/H2QK36/L9ANJD）

(function(){

  if('serviceWorker' in navigator){

    navigator.serviceWorker.register('/sw.js').catch(function(){});

  }

})();

// 隐藏管理入口：连续点击页脚 5 次进入（UK4B38）

(function(){

  var fb=document.getElementById('footerBottom');

  var cnt=0, timer=null;

  if(fb) fb.addEventListener('click',function(){

    cnt++;

    if(timer) clearTimeout(timer);

    timer=setTimeout(function(){ cnt=0; },1600);

    if(cnt>=5){ cnt=0; if(window.TSTOpenAdminPage) window.TSTOpenAdminPage(); }

  });

})();

// Logo 连点 5 次进入管理页（与页脚入口一致）

(function(){

  var lg=document.getElementById('brandLogo');

  var cnt=0, timer=null;

  if(lg) lg.addEventListener('click',function(){

    cnt++;

    if(timer) clearTimeout(timer);

    timer=setTimeout(function(){ cnt=0; },1600);

    if(cnt>=5){ cnt=0; if(window.TSTOpenAdminPage) window.TSTOpenAdminPage(); }

  });

})();

// 复制地址成功动画（PCMNY4）

(function(){

  var oldCopy=$('#copyAddrBtn')&&$('#copyAddrBtn').onclick;

  var btnEl=$('#copyAddrBtn');

  if(btnEl){

    btnEl.addEventListener('click',function(){

      setTimeout(function(){

        btnEl.classList.add('copy-ok');

        setTimeout(function(){ btnEl.classList.remove('copy-ok'); },900);

      },80);

    });

  }

})();

// 服务器状态保存

(function(){

  const btn=document.getElementById("serverStatusSaveBtn");

  const sel=document.getElementById("serverStatusSelect");

  if(!btn||!sel) return;

  // 回填当前状态

  setTimeout(()=>{ sel.value=(SITE_DATA.serverStatus||'online'); },1000);

  btn.onclick=async function(){

    const status=sel.value;

    btn.disabled=true; btn.textContent="保存中...";

    try{

      const token=sessionStorage.getItem("tst_admin_token");

      const r=await fetch("https://tst-server-site.pages.dev/api/admin",{

        method:"POST",

        headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},

        body:JSON.stringify({action:"updateServer",data:{status:status}})

      });

      const d=await r.json();

      if(d.ok){

        SITE_DATA.serverStatus=status;

        applyServerStatus();

        showToast("已保存");

      } else {

        showToast("保存失败");

      }

    }catch(e){ showToast("网络错误"); }

    btn.disabled=false; btn.textContent="保存";

  };

})();

