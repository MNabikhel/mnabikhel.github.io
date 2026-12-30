/* op- : moves the one dashboard. Everything is a function of the scroll place;
   sizes are measured on load and resize only, never while scrolling. */
(function(){
  var root=document.documentElement, op=document.getElementById('op');
  if(!op) return;
  function $(s){ return op.querySelector(s); }
  function $$(s){ return [].slice.call(op.querySelectorAll(s)); }

  var view=$('.op-view'), stage=$('.op-stage'), cam=$('.op-cam'), seat=$('.op-seat'), night=$('.op-night'), scrim=$('.op-scrim'), nav=document.getElementById('nav'),
      text=$('.op-text'), head=$('.op-head'), last_=$('.op-end'), finds=$$('.op-find'),
      foot=$('.op-foot'), kpis=$('.op-kpis'),
      wip=$('.op-wip'), wipOthers=[$('.op-wip .op-ph'),$('.op-rest-rows')], bill=$('.op-bill-p'), cos=$('.op-cos-p'),
      halo=$('.op-halo'), caps=$$('.op-cap'), others=$$('.op-cos .op-row:not(.pend)');

  /* the places, in screens */
  var T={full:.5, go:.52, seat:.9, nightA:.86, nightB:1.24, a1:1.47, b1:1.67, a2:2.07, b2:2.27, a3:2.5, b3:2.76, end:3.02};
  var LEN;

  function clamp(x){ return x<0?0:x>1?1:x; }
  function ss(p,a,b){ var x=clamp((p-a)/(b-a)); return x*x*(3-2*x); }          // smooth step
  function seg(p,a,b){ return clamp((p-a)/(b-a)); }
  function hump(p,a,b,c,d){ return ss(p,a,b)*(1-ss(p,c,d)); }

  var W,H,VW,VH,poses,phone,air;
  function box(el){ var x=0,y=0,w=el.offsetWidth,h=el.offsetHeight; while(el && el!==cam){ x+=el.offsetLeft; y+=el.offsetTop; el=el.offsetParent; } return {x:x,y:y,w:w,h:h,cx:x+w/2,cy:y+h/2}; }
  /* put the point (cx,cy) of the dashboard on (vx,vy) of the window, at scale s */
  function pose(cx,cy,vx,vy,s,rx,ry){ return {x:vx-W/2-(cx-W/2)*s, y:vy-H/2-(cy-H/2)*s, s:s, rx:rx||0, ry:ry||0}; }

  function edge(c,right){ return c.x+W/2+(right?.5:-.5)*W*c.s; }
  function ink(el,right){
    var w=document.createTreeWalker(el,4), r=document.createRange(), x=right?-1e4:1e4, n;
    function add(b){ if(b.width) x=right?Math.max(x,b.right):Math.min(x,b.left); }
    while(n=w.nextNode()) if(n.data.trim()){ r.selectNodeContents(n); [].forEach.call(r.getClientRects(),add); }
    [].forEach.call(el.querySelectorAll('.btn'),function(b){ add(b.getBoundingClientRect()); });
    return x;
  }

  function lineH(m){ return parseFloat(getComputedStyle(m).lineHeight)||m.offsetHeight; }

  function measure(){
    finds.forEach(function(e){ e.style.top=''; });
    phone=innerWidth<=820; LEN=T.end+(phone?1.06:1.02); root.style.setProperty('--op-len',LEN); VW=stage.offsetWidth; VH=stage.offsetHeight; W=cam.offsetWidth; H=cam.offsetHeight;
    var top=phone?66:76, k=box(kpis), w=box(wip), fl=box($('.op-row.flag')), b=box(bill), c=box(cos);
    var sr=seat.getBoundingClientRect(), vr=view.getBoundingClientRect();
    var fit=Math.min((VW-(phone?28:120))/W,(VH-top-(phone?18:40))/H), mid=top+(VH-top)/2;
    var P=poses={};
    if(phone){
      var peek=Math.max(sr.bottom-vr.top-VH*.2, text.offsetTop+text.offsetHeight+34);
      P.hero=pose(W/2,0,VW/2,peek,(VW-48)/W,16,0);
      P.full=pose(W/2,H/2,VW/2,mid,fit);
      P.night=pose(W/2,0,VW/2,Math.max(VH*.54,head.offsetTop+head.offsetHeight+30),(VW-48)/W,14,0);
      P.p1=pose(w.cx,fl.cy,VW/2,VH*.41,(VW-20)/w.w);
      var sp=Math.min((VW-40)/b.w,(VH*.505-top-14)/b.h);   // the panel ends where the shade begins
      P.p2=pose(b.cx,b.cy,VW/2,VH*.505-b.h*sp/2,sp);
      P.p3=pose(c.cx,c.cy,VW/2,VH*.505-c.h*sp/2,sp);
      P.end=pose(W/2,0,VW/2,VH*1.2,(VW-48)/W,14,0);   // gone: the last words need no fourth look at it
    } else {
      var sx=sr.left-vr.left+sr.width/2;
      P.hero=pose(W/2,H/2,sx,VH*.52,sr.width/W,4,-9);
      P.full=pose(W/2,H/2,VW/2,mid,fit);
      P.night=pose(W/2,H/2,sx,VH*.53,sr.width/W,4,-9);
      // the sentences stand on the page's own margins; the dashboard takes the room beside them
      var gap=Math.max(32,VW*.03), L=finds[0].offsetLeft+finds[0].offsetWidth+gap, R=finds[1].offsetLeft-gap, pad=w.x;
      var s1=(VW*.985-L)/(w.w+pad), s2=Math.min(R*.93/(b.w+pad),VH*.8/b.h);
      // the coloured words and the lit bar share one line, at 58% of the height; the sentence always ends inside the window
      var big=box($('.op-row.big')), pend=box($('.op-row.pend'));
      var line=finds.map(function(e,i){
        var m=e.querySelector('em'), at=m.offsetTop+m.offsetHeight-lineH(m)/2, l=i?VH*.58:Math.max(VH*.58,top+(fl.cy-w.y)*s1+6);
        l=Math.min(l,VH-30-(e.offsetHeight-at));
        e.style.top=(l-at+e.offsetHeight/2).toFixed(1)+'px'; return l;
      });
      P.p1=pose(0,fl.cy,L,line[0],s1);
      P.p2=pose(W,big.cy,R,line[1],s2);
      P.p3=pose(W,pend.cy,R,line[2],s2);
      P.end=P.night;
      // how much air each text has beside the dashboard: it fades as that air closes, so nothing is ever cut through
      air=[[text,P.hero,1],[head,P.night,1],[finds[0],P.p1,1],[finds[1],P.p2,0],[finds[2],P.p3,0],[last_,P.end,1]].map(function(a){
        var x=ink(a[0],a[2])-vr.left, g=a[2]?edge(a[1],0)-x:x-edge(a[1],1);
        return {x:x,left:a[2],tight:g<8,need:Math.min(VW*.03,g*.8)};
      });
    }
    track[1][0]=phone?.13:.2;
    marks();
  }

  function mix(a,b,t){
    /* the scale moves by equal ratios and the place follows the scale, so a zoom keeps one fixed point */
    var s=a.s*Math.pow(b.s/a.s,t), q=Math.abs(b.s-a.s)<.02*a.s?t:(s-a.s)/(b.s-a.s);
    return {x:a.x+(b.x-a.x)*q, y:a.y+(b.y-a.y)*q, s:s, rx:a.rx+(b.rx-a.rx)*t, ry:a.ry+(b.ry-a.ry)*t};
  }
  var track=[[0,'hero'],[.2,'hero'],[T.full,'full'],[T.go,'full'],[T.seat,'night'],[T.nightB,'night'],[T.a1,'p1'],[T.b1,'p1'],[T.a2,'p2'],[T.b2,'p2'],[T.a3,'p3'],[T.b3,'p3'],[T.end,'end']];
  function camera(p){
    for(var i=1;i<track.length;i++) if(p<=track[i][0]) return mix(poses[track[i-1][1]],poses[track[i][1]],ss(p,track[i-1][0],track[i][0]));
    return poses.end;
  }

  function o(el,v){ v=v<.004?0:v>.996?1:+v.toFixed(3); if(el._o!==v){ el._o=v; el.style.opacity=v; } }
  function t(el,v){ if(el._t!==v){ el._t=v; el.style.transform=v; } }

  function live(el,v){ v=v>.5; if(el._p!==v){ el._p=v; el.style.pointerEvents=v?'auto':'none'; } }

  function paint(p){
    var c=camera(p);
    t(cam,'translate('+c.x.toFixed(2)+'px,'+c.y.toFixed(2)+'px) perspective(1800px) rotateX('+c.rx.toFixed(3)+'deg) rotateY('+c.ry.toFixed(3)+'deg) scale('+c.s.toFixed(4)+')');

    function clear(i){ var a=!phone&&air[i]; if(!a || a.tight) return 1; return ss(a.left?edge(c,0)-a.x:a.x-edge(c,1),0,a.need); }

    // first screen leaves at the speed of the finger
    var up=-Math.min(p,1)*VH;
    t(text,'translateY('+up.toFixed(1)+'px)');
    o(text,(1-ss(p,.24,.44))*clear(0));

    // night
    t(night,'translateY('+(102*(1-ss(p,T.full,T.nightA-.02))).toFixed(2)+'%)');
    var hd=hump(p,T.nightA-.05,T.nightA+.04,T.nightB+(phone?0:.05),T.nightB+(phone?.09:.12))*clear(1); o(head,hd); live(head,hd);

    // three places: the rest dims, one thing stays lit
    var d1=hump(p,T.nightB+.12,T.a1,T.b1,T.a2-.08), d2=hump(p,T.b1+.08,T.a2,T.b2,T.a3-.04), d3=hump(p,T.b2+.04,T.a3,T.b3,T.end-.12), any=Math.max(d1,d2,d3), lo=.8;
    // on a phone the last line would stand cut off under every close-up: it belongs to the whole dashboard only
    o(foot,phone?1-ss(p,T.go,T.nightA):1-any); o(kpis,1-any); others.forEach(function(e){ o(e,1-.6*d3); });
    wipOthers.forEach(function(e){ o(e,1-lo*Math.max(d1*.7,d2,d3)); });
    o(halo,d1);
    o(bill,1-lo*Math.max(d1,d3)); o(cos,1-lo*Math.max(d1,d2));
    /* a sentence comes while the picture is still travelling, and stays until the picture leaves:
       on a phone it stands below the picture; on a computer the dashboard uncovers it and covers it again */
    var F=phone?[[T.a1-.07,T.a1,T.b1+.18,T.b1+.24],[T.b1+.25,T.b1+.33,T.b2+.11,T.b2+.16],[T.b2+.16,T.b2+.22,T.b3+.05,T.b3+.11]]
               :[[T.nightB+.12,T.nightB+.2,T.b1+.1,T.b1+.2],[T.a2-.14,T.a2-.04,T.b2+.11,T.b2+.16],[T.b2+.16,T.b2+.22,T.b3+.08,T.b3+.16]];
    finds.forEach(function(e,i){
      var f=F[i]; o(e,hump(p,f[0],f[1],f[2],f[3])*clear(i+2)); t(e,'translateY('+((seg(p,f[0],f[3])-.5)*-46).toFixed(1)+'px)');
    });
    var e=ss(p,T.end-.12,T.end+.02)*clear(5); o(last_,e); live(last_,e);
    var cs='scale('+seg(p,LEN-1,LEN-.92).toFixed(3)+')'; caps.forEach(function(x){ t(x,cs); });
    if(phone) o(scrim,hump(p,T.nightB+.04,T.a1-.08,T.end-.08,T.end));   // the dashboard leaves behind the shade
    var lit=p>T.nightA+.02; if(lit!==cam._l){ cam._l=lit; cam.classList.toggle('op-lit',lit); }
    var away=p>1; if(away!==text._w){ text._w=away; text.classList.toggle('op-away',away); }
    dark(p>T.nightA-.04 && p<dEnd);
  }

  /* the page's own anchors point at places in the scene; in the still page they are the real parts */
  var ids=['top','featured'], homes=ids.map(function(id){ return document.getElementById(id); }), dEnd=99, on=false, meta=document.querySelector('meta[name=theme-color]');
  var pins=ids.map(function(){ var m=document.createElement('span'); m.className='op-mark'; op.appendChild(m); return m; });
  function marks(){
    pins[0].style.top='0'; pins[0].style.height=(T.nightA-.4)*VH+'px';
    pins[1].style.top=(T.nightA+.08)*VH+'px'; pins[1].style.height=(LEN-T.nightA-.08)*VH+'px';
    dEnd=(op.offsetHeight-40)/VH;
  }
  function mode(live){
    on=live; root.classList.toggle('op-live',live);
    ids.forEach(function(id,i){ homes[i].id=live?'':id; pins[i].id=live?id:''; pins[i].hidden=!live; });
    if(live) return;
    // back to the still page: give every moved part its own place again
    $$('*').forEach(function(e){
      if(e._t!==undefined) e.style.transform='';
      if(e._o!==undefined) e.style.opacity='';
      if(e._p!==undefined) e.style.pointerEvents='';
      e._t=e._o=e._p=undefined;
    });
    finds.forEach(function(e){ e.style.top=''; });
    dark(false);
  }
  function dark(d){ if(nav._d===d) return; nav._d=d; nav.classList.toggle('op-dark',d); if(meta && !nav.classList.contains('cue6-nav')) meta.content=d?'#0c1a2b':'#f7f6f2'; }

  var y0=0, cur=-1, want=0, raf=0, last=0;
  function place(){ return Math.max(0,(scrollY-y0)/VH); }
  function tick(now){
    raf=0; if(!on) return;
    var dt=Math.min(64,now-last||16); last=now;
    cur+= (want-cur)*(1-Math.exp(-dt/70));
    if(Math.abs(want-cur)<.0006) cur=want;
    paint(cur);
    if(cur!==want) raf=requestAnimationFrame(tick);
  }
  function kick(){ if(!on) return; want=place(); if(!raf && want!==cur){ last=performance.now(); raf=requestAnimationFrame(tick); } }
  function settle(){ if(!on) return; measure(); y0=op.offsetTop; want=cur=place(); paint(cur); }
  addEventListener('scroll',kick,{passive:true});

  /* a new window size: choose scene or still page again, and stay at the same place of the story.
     A phone's address bar changes only the height; that is not a new size. */
  var lastW=innerWidth, lastH=innerHeight, was=0, kept=null;
  addEventListener('scroll',function(){ if(innerWidth===lastW) was=scrollY; },{passive:true});
  function resized(){
    var w=innerWidth, h=innerHeight;
    if(w===lastW && (h===lastH || w<=820 && matchMedia('(pointer:coarse)').matches)) return;
    lastW=w; lastH=h;
    var p=on?Math.max(0,(was-y0)/VH):Math.max(0,(scrollY-op.offsetTop)/op.offsetHeight*LEN), fits=opFits();
    if(on) kept={p:p}; else if(kept && Math.abs(was-kept.y)<4) p=kept.p;     // turned and turned back: the exact place again
    if(fits!==on) mode(fits);
    if(on) measure();
    if(p>.02 && p<LEN-.2){
      root.style.scrollBehavior='auto';
      scrollTo(0,op.offsetTop+(on?p*VH:p/LEN*op.offsetHeight));
      root.style.scrollBehavior='';
    }
    was=scrollY; if(kept && !on) kept.y=was; settle();
  }
  addEventListener('resize',resized);
  /* paper gets the still page */
  var held=-1;
  addEventListener('beforeprint',function(){ if(on){ held=place(); mode(false); } });
  addEventListener('afterprint',function(){
    if(held<0) return;
    var p=held; held=-1; mode(opFits()); settle();
    root.style.scrollBehavior='auto'; scrollTo(0,op.offsetTop+p*VH); root.style.scrollBehavior=''; settle();
  });
  if(root.classList.contains('op-live')) mode(true);
  settle();
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(settle);
  addEventListener('load',settle);

  /* a link that has scrolled out of sight brings its place back when focused */
  function keys(e){ return on && e.target.matches(':focus-visible'); }   // a finger or a mouse is already there: nothing may move under it
  text.addEventListener('focusin',function(e){ if(keys(e) && place()>.2) scrollTo(0,y0); });
  head.addEventListener('focusin',function(e){ var p=place(); if(!keys(e)) return; if(p<T.nightA || p>T.nightB+.05) scrollTo(0,y0+(T.nightA+.1)*VH); });
  last_.addEventListener('focusin',function(e){ var p=place(); if(!keys(e)) return; if(p<T.end || p>LEN-.8) scrollTo(0,y0+(T.end+.06)*VH); });
})();
