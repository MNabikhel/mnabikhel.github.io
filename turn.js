/* Turning the phone keeps your place. The two scenes and the still page have different lengths on each side,
   so this remembers which part is on screen, and how far through it you are, and goes back there.
   The opening does the same for itself (op.js). */
(function(){
  var D=document, W=innerWidth, at=null, hold=0, wait=0, back=[];
  var scenes=[['.cue6-track','.cue6-stage'],['.cd6-run','.cd6-stage']].map(function(s){ return {run:D.querySelector(s[0]),pin:D.querySelector(s[1])}; });
  var parts=[].slice.call(D.querySelectorAll('.ng-in,.ng-nums,.wk-head,.wk-job,.cue6-foot,.cd6-foot,.wk-side,.wk-back,.wk-certs,.wk-also,.wk-hello,.cue7-row,.cue7-head,.cue7-apps,.cue7-make,.cue7-end,.cd7-top,.cd7-step,.cd7-scam,.cd8-head,.cd8-step,.cd7-askb,.cd7-night,.cd7-keep,.cd7-built,footer'));
  var op=D.getElementById('op'), desk=scenes[1];
  function box(e){ return e.getBoundingClientRect(); }
  function pinned(s){ return getComputedStyle(s.pin).position==='sticky'; }
  function look(){
    var mid=innerHeight/2, i, r, h;
    if(op&&box(op).bottom>mid) return null;
    for(i=0;i<2;i++){ r=box(scenes[i].run); if(r.top>mid||r.bottom<mid) continue;
      h=scenes[i].pin.offsetHeight; if(pinned(scenes[i])) return {s:scenes[i],q:Math.min(1,Math.max(0,-r.top/(r.height-h)))};
      return {e:scenes[i].run,q:(mid-r.top)/r.height}; }
    var best=null,gap=1e9;
    parts.forEach(function(e){ if(e.closest('[hidden]')) return; var r=box(e), g=Math.max(r.top-mid,mid-r.bottom,0); if(r.height&&g<gap){ gap=g; best={e:e,q:Math.min(1,Math.max(0,(mid-r.top)/r.height))}; } });
    return best;
  }
  function note(){ if(innerWidth===W&&performance.now()>hold) at=look(); }
  function go(){
    if(!at) return; var y, r;
    if(at.s&&pinned(at.s)){ r=box(at.s.run); y=r.top+at.q*(r.height-at.s.pin.offsetHeight); }
    else if(at.s){ // CloseDesk on a phone on its side stands still: the heap first, then the count and the page
      r=box(at.s.pin.querySelector(at.s!==desk||at.q<.56?'.cd6-set':'.cd6-sum')); y=at.q<.56?r.top:r.top-84;
    }else{ r=box(at.e); y=r.top+at.q*r.height-innerHeight/2; }
    scrollTo({top:scrollY+y,behavior:'instant'});
  }
  function stop(){ back.forEach(clearTimeout); back=[]; hold=0; }
  addEventListener('scroll',function(){ if(innerWidth!==W||performance.now()<hold) return; clearTimeout(wait); wait=setTimeout(note,90); },{passive:true});
  addEventListener('resize',function(){
    if(innerWidth===W) return;                       // only the address bar
    W=innerWidth; clearTimeout(wait); stop(); hold=performance.now()+900;
    requestAnimationFrame(function(){ requestAnimationFrame(go); }); back=[setTimeout(go,180),setTimeout(go,480)];
  });
  ['touchstart','wheel','keydown','pointerdown'].forEach(function(t){ addEventListener(t,function(){ if(back.length) stop(); },{passive:true}); });
  addEventListener('load',note); setTimeout(note,600);
})();
