(function(){
  function paint(){
    var b=document.getElementById('themeBtn');
    if(!b) return;
    var dark=document.documentElement.getAttribute('data-theme')==='dark';
    b.textContent=dark?'☀':'◐';
    b.setAttribute('aria-label',dark?'切到亮色':'切到暗色');
  }
  function toggle(){
    var dark=document.documentElement.getAttribute('data-theme')==='dark';
    var next=dark?'light':'dark';
    document.documentElement.setAttribute('data-theme',next);
    try{localStorage.setItem('tst-theme',next);}catch(e){}
    paint();
  }
  function init(){
    var b=document.getElementById('themeBtn');
    if(b){b.addEventListener('click',toggle);paint();}
  }
  if(document.readyState!=='loading') init();
  else document.addEventListener('DOMContentLoaded',init);
})();
