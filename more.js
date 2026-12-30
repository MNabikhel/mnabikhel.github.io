/* Opens and closes "Learn more about CanUEven" and "Learn more about CloseDesk" in place.
   Each part hears about it through two events on its own element: more:open and more:close. */
(function(){
  var D=document, calm=matchMedia('(prefers-reduced-motion:reduce)');
  function jump(y){ scrollTo({top:y,behavior:'instant'}); }
  function top(e){ return e.getBoundingClientRect().top; }
  /* reloaded, or come back to: the same place on the page, with both parts closed. Only a press or a link opens one. */
  var kept=null, nav=performance.getEntriesByType('navigation')[0];
  function place(){ var y=scrollY, cut=0; [].forEach.call(D.querySelectorAll('.more:not([hidden])'),function(b){ var t=top(b)+scrollY, h=b.offsetHeight; if(y>t-innerHeight*.5) cut+=y<t+h?y-t+innerHeight*.5:h; }); return Math.max(0,y-cut); }
  try{ if(nav&&nav.type!=='navigate') kept=JSON.parse(sessionStorage.getItem('more')); }catch(e){}
  addEventListener('pagehide',function(){ try{ sessionStorage.setItem('more',JSON.stringify({y:place()})); }catch(e){} });
  if(kept&&!D.getElementById(location.hash.slice(1)||'-')) addEventListener('DOMContentLoaded',function(){
    var moved=false, go=function(){ if(!moved) jump(kept.y); };                                // not once the reader has moved on
    ['touchstart','wheel','keydown','pointerdown'].forEach(function(n){ addEventListener(n,function(){ moved=true; },{once:true,passive:true}); });
    setTimeout(go); addEventListener('load',function(){ setTimeout(go,60); },{once:true});
  });
  [].forEach.call(D.querySelectorAll('.more'),function(box){
    var link=D.querySelector('.more-open[href="#'+box.id+'"]'), inner=box.querySelector('.more-in'), shut=box.querySelector('.more-close'); if(!link||!inner||!shut) return;
    var open=D.createElement('button'); open.type='button'; open.className=link.className; open.id=link.id; open.innerHTML=link.innerHTML; link.replaceWith(open);
    var label=open.querySelector('span'), first=label.textContent, shown=false, id=0, going=null;
    open.setAttribute('aria-controls',box.id); shut.hidden=false; say(false);
    function say(o){ open.setAttribute('aria-expanded',String(o)); label.textContent=o?'Close this part':first; }
    function tell(n){ box.dispatchEvent(new Event(n)); dispatchEvent(new Event('scroll')); }     // the scenes further down look again where they are
    function show(quiet){
      if(shown) return; shown=true; var me=++id; box.removeAttribute('hidden'); say(true); tell('more:open');
      if(quiet||calm.matches||!box.animate) return;
      var h=Math.min(inner.offsetHeight,innerHeight*1.15);
      inner.animate([{opacity:0},{opacity:1}],{duration:520,easing:'ease-out'});
      box.style.overflow='hidden'; box.animate([{height:'0px'},{height:h+'px'}],{duration:620,easing:'cubic-bezier(.3,.7,.2,1)'}).onfinish=function(){ if(me===id){ box.style.overflow=''; tell('more:open'); } };
      // where the button was low on the screen, the new part comes into view and the button stays on it
      var up=Math.min(top(box)-innerHeight*.48,top(open)-104); if(up>30) scrollBy({top:up,behavior:'smooth'});
    }
    /* closing at the end puts the opening button where the pressed one was */
    function hide(from){
      if(!shown) return;
      if(going){ if(from!==open) return; id++; going.forEach(function(a){ a.cancel(); }); going=null; box.style.overflow=''; say(true); return; }   // pressed again while closing: it stays
      var me=++id, y=top(from);
      function done(){
        if(me!==id) return; shown=false; going=null; box.style.overflow=''; box.hidden=true; say(false);
        if(from!==open){ jump(scrollY+top(open)-Math.min(innerHeight*.72,Math.max(150,y))); open.focus({preventScroll:true}); }
        if(location.hash==='#'+box.id) history.replaceState(null,'',location.pathname+location.search);
        tell('more:close');
      }
      if(calm.matches||!box.animate) return done();
      if(from!==open){ going=[inner.animate([{opacity:1},{opacity:0}],{duration:240,easing:'ease-in'})]; going[0].onfinish=done; return; }
      say(false);
      box.style.overflow='hidden';
      going=[inner.animate([{opacity:1},{opacity:0}],{duration:400}),box.animate([{height:Math.min(box.offsetHeight,innerHeight)+'px'},{height:'0px'}],{duration:420,easing:'cubic-bezier(.4,0,.2,1)'})]; going[1].onfinish=done;
    }
    open.addEventListener('click',function(){ if(shown) hide(open); else show(); });
    shut.addEventListener('click',function(){ hide(shut); });
    /* a link straight to this part, or to something in it, opens it */
    function linked(){
      var t=location.hash.slice(1), e=t&&D.getElementById(t); if(!e||!box.contains(e)) return;
      show(true); var go=function(){ jump(scrollY+top(e)-(e===box?0:84)); };
      go(); requestAnimationFrame(go); if(D.readyState!=='complete') addEventListener('load',function(){ setTimeout(go,60); },{once:true});
    }
    addEventListener('hashchange',linked); addEventListener('DOMContentLoaded',linked);
    /* on paper an open part shows everything */
    var fold=box.querySelector('.more-tech'), was=false;
    addEventListener('beforeprint',function(){ if(fold){ was=fold.open; fold.open=true; } if(shown) [].forEach.call(box.querySelectorAll('img'),function(i){ i.loading='eager'; }); });
    addEventListener('afterprint',function(){ if(fold) fold.open=was; });
  });
})();
