/* op- : moves the one dashboard. Everything is a function of the scroll place;
   sizes are measured on load and resize only, never while scrolling. */
(function(){
  var root=document.documentElement, op=document.getElementById('op');
  if(!op || !root.classList.contains('op-live')) return;
  function $(s){ return op.querySelector(s); }
  function $$(s){ return [].slice.call(op.querySelectorAll(s)); }

  var view=$('.op-view'), stage=$('.op-stage'), cam=$('.op-cam'), seat=$('.op-seat'), night=$('.op-night'), scrim=$('.op-scrim'), nav=document.getElementById('nav'),
      text=$('.op-text'), tools=$('.op-tools-w'), head=$('.op-head'), last_=$('.op-end'), finds=$$('.op-find'),
      shell=[$('.op-shell'),$('.op-bar'),$('.op-foot')], kpis=$('.op-kpis'), panels=$('.op-panels'),
      wip=$('.op-wip'), wipOthers=[$('.op-wip .op-ph'),$('.op-rest-rows')], bill=$('.op-bill-p'), cos=$('.op-cos-p'),
      halo=$('.op-halo'), caps=$$('.op-cap'), fa=$$('.op-kpi:not(.op-same) .op-face-a'), fb=$$('.op-kpi:not(.op-same) .op-face-b'),
      sameN=$('.op-same .op-face-a .op-n'), sameK=$('.op-same .op-face-a .op-k'), sameB=$('.op-same .op-face-b'), tiles=$$('.op-tile');

  /* the places, in screens */
  var T={full:.62, numsA:.98, numsB:1.26, seat:1.6, nightA:1.74, nightB:1.94, a1:2.26, b1:2.44, a2:2.74, b2:2.92, a3:3.16, b3:3.34, end:3.68, rest:3.8};
  var LEN=T.rest+1;
  root.style.setProperty('--op-len',LEN);

  function clamp(x){ return x<0?0:x>1?1:x; }
  function ss(p,a,b){ var x=clamp((p-a)/(b-a)); return x*x*(3-2*x); }          // smooth step
  function seg(p,a,b){ return clamp((p-a)/(b-a)); }
  function hump(p,a,b,c,d){ return ss(p,a,b)*(1-ss(p,c,d)); }

  var W,H,VW,VH,poses,phone,dropN=0,bigN=1;
  function box(el){ var x=0,y=0,w=el.offsetWidth,h=el.offsetHeight; while(el && el!==cam){ x+=el.offsetLeft; y+=el.offsetTop; el=el.offsetParent; } return {x:x,y:y,w:w,h:h,cx:x+w/2,cy:y+h/2}; }
  /* put the point (cx,cy) of the dashboard on (vx,vy) of the window, at scale s */
  function pose(cx,cy,vx,vy,s,rx,ry){ return {x:vx-W/2-(cx-W/2)*s, y:vy-H/2-(cy-H/2)*s, s:s, rx:rx||0, ry:ry||0}; }

  function lineH(m){ return parseFloat(getComputedStyle(m).lineHeight)||m.offsetHeight; }

  function measure(){
    finds.forEach(function(e){ e.style.top=''; });
    phone=innerWidth<=820; VW=stage.offsetWidth; VH=stage.offsetHeight; W=cam.offsetWidth; H=cam.offsetHeight;
    var top=phone?66:76, k=box(kpis), w=box(wip), fl=box($('.op-row.flag')), b=box(bill), c=box(cos);
    var sr=seat.getBoundingClientRect(), vr=view.getBoundingClientRect();
    var fit=Math.min((VW-(phone?28:120))/W,(VH-top-(phone?18:40))/H), mid=top+(VH-top)/2;
    var nb=sameB.querySelector('.op-n'); bigN=nb.offsetHeight/sameN.offsetHeight; dropN=sameN.offsetTop-nb.offsetTop;   // $371M lands exactly on its neighbours' line
    var P=poses={};
    if(phone){
      var peek=Math.max(sr.bottom-vr.top-VH*.2, text.offsetTop+text.offsetHeight+34);
      P.hero=pose(W/2,0,VW/2,peek,(VW-48)/W,16,0);
      P.full=pose(W/2,H/2,VW/2,mid,fit);
      P.nums=pose(k.cx,k.cy,VW/2,mid,(VW-28)/k.w);
      P.night=pose(W/2,0,VW/2,Math.max(VH*.54,head.offsetTop+head.offsetHeight+30),(VW-48)/W,14,0);
      P.p1=pose(w.cx,fl.cy,VW/2,VH*.41,(VW-20)/w.w);
      var sp=Math.min((VW-40)/b.w,(VH*.505-top-14)/b.h);   // the panel ends where the shade begins
      P.p2=pose(b.cx,b.cy,VW/2,VH*.505-b.h*sp/2,sp);
      P.p3=pose(c.cx,c.cy,VW/2,VH*.505-c.h*sp/2,sp);
      P.end=pose(W/2,0,VW/2,Math.max(VH*.6,last_.offsetTop+last_.offsetHeight+34),(VW-48)/W,14,0);
    } else {
      var sx=sr.left-vr.left+sr.width/2;
      P.hero=pose(W/2,H/2,sx,VH*.52,sr.width/W,4,-9);
      P.full=pose(W/2,H/2,VW/2,mid,fit);
      P.nums=pose(k.cx,k.cy,VW/2,VH*.52,Math.min(VW-2*40,1900)/k.w);
      P.night=pose(W/2,H/2,sx,VH*.53,sr.width/W,4,-9);
      // the sentences stand on the page's own margins; the dashboard takes the room beside them
      var gap=Math.max(32,VW*.03), L=finds[0].offsetLeft+finds[0].offsetWidth+gap, R=finds[1].offsetLeft-gap, pad=w.x;
      var s1=(VW*.985-L)/(w.w+pad), s2=Math.min(R*.93/(b.w+pad),VH*.8/b.h);
      // the coloured words and the lit bar share one line, at 58% of the height
      var line=VH*.58, big=box($('.op-row.big')), pend=box($('.op-row.pend'));
      finds.forEach(function(e){ var m=e.querySelector('em'); e.style.top=(line-(m.offsetTop+m.offsetHeight-lineH(m)/2)+e.offsetHeight/2).toFixed(1)+'px'; });
      P.p1=pose(0,fl.cy,L,line,s1);
      P.p2=pose(W,big.cy,R,line,s2);
      P.p3=pose(W,pend.cy,R,line,s2);
      P.end=P.night;
    }
    marks();
  }

  function mix(a,b,t){
    /* the scale moves by equal ratios and the place follows the scale, so a zoom keeps one fixed point */
    var s=a.s*Math.pow(b.s/a.s,t), q=Math.abs(b.s-a.s)<.02*a.s?t:(s-a.s)/(b.s-a.s);
    return {x:a.x+(b.x-a.x)*q, y:a.y+(b.y-a.y)*q, s:s, rx:a.rx+(b.rx-a.rx)*t, ry:a.ry+(b.ry-a.ry)*t};
  }
  var track=[[0,'hero'],[.06,'hero'],[T.full,'full'],[T.numsA,'nums'],[T.numsB,'nums'],[T.seat,'night'],[T.nightB,'night'],[T.a1,'p1'],[T.b1,'p1'],[T.a2,'p2'],[T.b2,'p2'],[T.a3,'p3'],[T.b3,'p3'],[T.end,'end']];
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

    // first screen leaves at the speed of the finger
    var up=-Math.min(p,1)*VH;
    t(text,'translateY('+up.toFixed(1)+'px)'); t(tools,'translateY('+up.toFixed(1)+'px)');
    o(text,1-ss(p,.1,.32)); o(tools,1-ss(p,.05,.3));

    // inside the tiles: everything but the four tiles steps back, then the drums turn
    var alone=hump(p,T.full+.03,T.numsA-.1,T.numsB+.02,T.numsB+.24);
    o(shell[0],1-alone); o(shell[1],1-alone);
    fa.forEach(function(e,i){
      var r=hump(p,T.full+.14+i*.04,T.full+.3+i*.04,T.numsB+.01+i*.03,T.numsB+.16+i*.03);
      t(e,'translateY('+(-100*r).toFixed(2)+'%)'); t(fb[i],'translateY('+(100-100*r).toFixed(2)+'%)');
    });

    // landed, the numbers stand bare on the paper
    var bare=1-hump(p,T.numsA-.04,T.numsA+.06,T.numsB-.08,T.numsB+.02); tiles.forEach(function(e){ o(e,bare); });
    // $371M is the one number both rows share: it stays, and grows
    var g=hump(p,T.full+.12,T.full+.32,T.numsB+.02,T.numsB+.2); t(sameN,'translateY('+(-dropN*g).toFixed(2)+'px) scale('+(1+(bigN-1)*g).toFixed(4)+')'); o(sameK,1-seg(g,0,.45)); o(sameB,seg(g,.55,1));

    // night
    t(night,'translateY('+(102*(1-ss(p,T.numsB+.24,T.nightA+.02))).toFixed(2)+'%)');
    var hd=hump(p,T.nightA-.08,T.nightA+.06,T.nightB,T.nightB+.14); o(head,hd); live(head,hd);

    // three places: the rest dims, one thing stays lit
    var d1=hump(p,T.nightB+.12,T.a1,T.b1,T.a2-.08), d2=hump(p,T.b1+.08,T.a2,T.b2,T.a3-.04), d3=hump(p,T.b2+.04,T.a3,T.b3,T.end-.12), any=Math.max(d1,d2,d3), lo=.8;
    o(shell[2],(1-alone)*(1-any)); o(kpis,1-lo*any);
    o(panels,1-alone);
    wipOthers.forEach(function(e){ o(e,1-lo*Math.max(d1*.7,d2,d3)); });
    o(halo,d1);
    o(bill,1-lo*Math.max(d1,d3)); o(cos,1-lo*Math.max(d1,d2));
    var F=[[T.a1,T.b1],[T.a2,T.b2],[T.a3,T.b3]];
    finds.forEach(function(e,i){
      var v=hump(p,F[i][0]-.12,F[i][0]+.01,F[i][1],F[i][1]+(phone?.07:.1));
      o(e,v); t(e,'translateY('+((seg(p,F[i][0]-.12,F[i][1]+.1)-.5)*-46).toFixed(1)+'px)');
    });
    var e=ss(p,T.end-.12,T.end+.02); o(last_,e); live(last_,e);
    var cs='scale('+seg(p,LEN-1,LEN-.92).toFixed(3)+')'; caps.forEach(function(x){ t(x,cs); });
    if(phone) o(scrim,any);
    var dark=p>T.nightA-.08 && p<dEnd;
    if(dark!==nav._d){ nav._d=dark; nav.classList.toggle('op-dark',dark); }
  }

  /* the page's own anchors point at places in the scene */
  var markTop,markFeat,dEnd=99;
  function mark(id,a,b){ var m=document.createElement('span'); m.className='op-mark'; m.id=id; op.appendChild(m); m._a=a; m._b=b; return m; }
  function marks(){
    markTop.style.top='0'; markTop.style.height=(T.nightA-.4)*VH+'px';
    markFeat.style.top=(T.nightA+.08)*VH+'px'; markFeat.style.height=(LEN-T.nightA-.08)*VH+'px';
    dEnd=(op.offsetHeight-40)/VH;
  }
  ['top','featured'].forEach(function(id){ var e=document.getElementById(id); if(e) e.removeAttribute('id'); });
  markTop=mark('top'); markFeat=mark('featured');

  var y0=0, cur=-1, want=0, raf=0, last=0;
  function place(){ return Math.max(0,(scrollY-y0)/VH); }
  function tick(now){
    var dt=Math.min(64,now-last||16); last=now;
    cur+= (want-cur)*(1-Math.exp(-dt/70));
    if(Math.abs(want-cur)<.0006) cur=want;
    paint(cur);
    raf= cur===want?0:requestAnimationFrame(tick);
  }
  function kick(){ want=place(); if(cur<0){ cur=want; paint(cur); return; } if(!raf && want!==cur){ last=performance.now(); raf=requestAnimationFrame(tick); } }
  function resize(){ measure(); y0=op.offsetTop; want=cur=place(); paint(cur); }
  addEventListener('scroll',kick,{passive:true});
  var lastW=0,lastH=0;
  function maybe(){ var w=innerWidth,h=stage.offsetHeight; if(w!==lastW||h!==lastH){ lastW=w; lastH=h; resize(); } }
  addEventListener('resize',maybe);
  maybe();
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(resize);
  addEventListener('load',resize);

  /* a link that has scrolled out of sight brings its place back when focused */
  text.addEventListener('focusin',function(){ if(place()>.2) scrollTo(0,y0); });
  head.addEventListener('focusin',function(){ var p=place(); if(p<T.nightA || p>T.nightB+.05) scrollTo(0,y0+(T.nightA+.1)*VH); });
  last_.addEventListener('focusin',function(){ var p=place(); if(p<T.end || p>T.rest+.4) scrollTo(0,y0+(T.end+.06)*VH); });
})();
