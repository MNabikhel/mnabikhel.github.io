/* CloseDesk: the scroll sends 19 envelopes into the laptop, top of the heap first,
   then the camera goes in. One press takes the held one out again. */
(function(){
  var root=document.getElementById('closedesk'); if(!root) return;
  var $=function(s){ return root.querySelector(s); };
  var ask=$('.cd6-ask'), back=$('.cd6-back-btn'), letter=$('.cd6-letter');
  // the pictures wait until the block is near
  function near(){ root.classList.add('cd6-near'); }
  if('IntersectionObserver' in window) new IntersectionObserver(function(es,o){ if(es.some(function(e){ return e.isIntersecting; })){ near(); o.disconnect(); } },{rootMargin:'1800px 0px'}).observe(root); else near();

  var can=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:500px)'), tallQ=matchMedia('(max-aspect-ratio:1/1)'), listQ=matchMedia('(max-width:599px) and (max-aspect-ratio:1/1)');
  var run=$('.cd6-run'), stage=$('.cd6-stage'), cams=[].slice.call(root.querySelectorAll('.cd6-cam')), screen=$('.cd6-screen'), dim=$('.cd6-dim'),
      name=$('.cd6-name'), count=$('.cd6-count'), tag=$('.cd6-tag'), frame=$('.cd6-frame'), chin=$('.cd6-chin'), hit=$('.cd6-hit'), num=$('[data-n]'), word=$('[data-w]'), need=$('.cd6-need');
  var N=19, envs=[], live=false, open=false, g=null, shown=-1, loaded=false, queued=false;
  for(var k=0;k<N;k++) envs.push({e:$('.cd6-e'+k),s:$('.cd6-s'+k),on:-1});
  // the page on the laptop starts empty and fills in as the mail lands: [x, y, width, height of what is still covered, its colour, after how many emails]
  var PW=1375, PH=860, ROWS=[830.4,704.4,597.4,471.4,364.4,238.4], G='#f3f5f7', W_='#fff', blanks=[
    [214,239,386,125,W_,19],[214,365,386,106,W_,4],[214,472,386,125,W_,6],[214,598,386,106,W_,8],[214,705,386,125,W_,10],[214,831,386,29,W_,12],
    [222,92,374,25,W_,17],[222,174,374,60,W_,17],[424,14,113,25,W_,19],[176,60,26,22,'#e9f1fc',17],[176,92,26,20,W_,17],[176,230,28,122,W_,17],[172,396,36,28,W_,19],
    [604,66,750,80,G,17],[604,148,750,88,G,15],[604,242,750,124,G,19],[604,370,750,184,G,7],[604,556,750,140,G,11],[604,706,750,42,G,13]
  ].map(function(b){ var e=document.createElement('b'); e.className='cd6-blank'; e.style.cssText='left:'+b[0]/PW*100+'%;top:'+b[1]/PH*100+'%;width:'+b[2]/PW*100+'%;height:'+b[3]/PH*100+'%;background:'+b[4]; screen.insertBefore(e,dim); return {e:e,n:b[5],off:null}; });
  // the laptop's frame, in widths of its screen: above, beside, below (as drawn), below (at the end)
  function rim(tall){ return tall?{t:.0148,s:.0153,b:.0300,c:.0125}:{t:.0161,s:.0153,b:.0245,c:.0125}; }
  function rnd(i,n){ var x=Math.sin((i+1)*n)*9999; return x-Math.floor(x); }
  function part(t,a,b){ return Math.min(1,Math.max(0,(t-a)/(b-a))); }
  function ease(t){ return t*t*(3-2*t); }

  function measure(){
    var vw=stage.clientWidth, vh=stage.clientHeight, tall=tallQ.matches, cs=getComputedStyle(root), f=function(n){ return parseFloat(cs.getPropertyValue(n))/100; };
    var W=cams[0].offsetWidth, H=cams[0].offsetHeight, sx=f('--sx')*W, sy=f('--sy')*H, sw=f('--sw')*W;
    var ox=(vw-W)/2, oy=vh-H;
    // where the screen ends up: on a phone its list fills the width; on a computer the page is nearly whole
    // and the lower edge of the scene never cuts through a line: a row of the page ends there, on the laptop's own frame
    var w1,x1,y1,R=rim(tall),part_=listQ.matches,fits=part_?ROWS:[ROWS[0],ROWS[1],ROWS[4]],i,u,top,free;
    root.style.setProperty('--air','0px');
    if(tall){
      w1=Math.min(vw*PW/392,1500); top=ask.offsetTop+ask.offsetHeight+14;
      if(!part_) fits.forEach(function(b){ var w=(vh-top)/(R.t+b/PW+R.c); if(w>vw*1.2&&w<w1&&w>w1*.7) w1=w; });
      x1=-212/PW*w1; u=w1/PW; top+=R.t*w1; y1=top;
      if(top+PH*u+R.b*w1>vh) for(i=0;i<fits.length;i++){ free=vh-R.c*w1-fits[i]*u-top; if(free>-7||i===fits.length-1){ root.style.setProperty('--air',Math.min(56,Math.max(0,free*.4))+'px'); y1=top+free; break; } }
    }else{
      var most=Math.min(vw-2*Math.max(40,vw*.09),1500); top=count.offsetTop+count.offsetHeight+24; w1=(vh-top-16)/(R.t+PH/PW+R.b); y1=0;
      if(w1>=most){ w1=most; y1=top+R.t*w1; }
      else{ w1=0; fits.forEach(function(b){ var w=(vh-top)/(R.t+b/PW+R.c); if(w<=most&&w>w1){ w1=w; y1=top+R.t*w; } }); if(!w1){ w1=most; y1=top+R.t*w1; } }
      x1=(vw-w1)/2;
    }
    screen.style.width=w1+'px'; screen.style.height=w1*PH/PW+'px';
    frame.style.width=chin.style.width=w1*(1+2*R.s)+'px'; frame.style.height=w1*(PH/PW+R.t+R.b)+'px'; chin.style.height=w1*R.c+1+'px'; frame.style.borderRadius=[.011,.011,.004,.004].map(function(k){ return w1*k+'px'; }).join(' '); var rimw=Math.max(2,w1*.0024); frame.style.boxShadow='inset 0 0 0 '+rimw+'px #8f97a3'; chin.style.boxShadow='inset '+rimw+'px 0 #8f97a3,inset -'+rimw+'px 0 #8f97a3';
    var now=$('.cd6-now'),then=$('.cd6-then');
    [now,then].forEach(function(p){ var i=p.querySelector('img'); if(listQ.matches){ i.style.cssText='left:'+208/13.75+'%;width:'+400/13.75+'%;right:auto'; } else i.style.cssText=''; });
    envs.forEach(function(v,i){
      if(!v.e.offsetWidth){ v.off=true; return; } v.off=false;
      v.x=v.e.offsetLeft+v.e.offsetWidth/2; v.y=v.e.offsetTop+v.e.offsetHeight/2; v.w=v.e.offsetWidth; v.h=v.e.offsetHeight; v.on=-1;
      v.up=(.16+rnd(i,91.3)*.2)*vh; v.rot=(rnd(i,4.1)-.5)*90; v.tx=sx+sw*(.3+.4*rnd(i,12.9)); v.ty=sy+f('--sh')*H*(.34+.3*rnd(i,37.7));
      v.end=Math.min(.2,sw*.13/v.w); v.bx=(rnd(i,55.5)-.5)*W*(tall?.8:.24);
    });
    // the first row of the list opens the letter too
    var list=listQ.matches, lw=list?w1*400/1375:w1;
    hit.style.cssText=list?'left:'+208/13.75+'%;width:'+400/13.75+'%;top:'+lw*.594+'px;height:'+lw*.318+'px':'left:15.7%;width:27.9%;top:27.8%;height:14.6%';
    // on a computer the letter lies over the mail it came from, and covers the program's own rating of it
    if(tall) letter.style.left=letter.style.top=letter.style.bottom='';
    else{ letter.style.bottom='auto'; letter.style.left=Math.min(x1+w1*.445,vw-letter.offsetWidth-24)+'px'; letter.style.top=Math.max(78,Math.min(y1+w1*.066,vh-letter.offsetHeight-26))+'px'; }
    g={vw:vw,vh:vh,W:W,ox:ox,oy:oy,sx:sx,sy:sy,sw:sw,x0:ox+sx,y0:oy+sy,w1:w1,x1:x1,y1:y1,tall:tall,R:R};
  }
  function draw(){
    queued=false; if(!live||!g) return;
    var r=run.getBoundingClientRect(); if(r.bottom<-200||r.top>innerHeight+400) return;
    var t=Math.min(1,Math.max(0,-r.top/(r.height-g.vh))), landed=0;
    // the mail, last on the heap goes first
    for(var i=0;i<N;i++){
      var v=envs[i], j=N-1-i, a=.055+.41*j/(N-1), p=part(t,a,a+.15);
      if(p>=.93) landed++;
      if(v.off||p===v.on) continue; v.on=p;
      if(p<=0){ v.e.style.transform=''; v.e.style.opacity=1; v.s.style.opacity=1; continue; }
      var q=ease(p), u=1-q, cx=(v.x+v.tx)/2+v.bx, cy=Math.min(v.y,v.ty)-v.up;
      var px=u*u*v.x+2*u*q*cx+q*q*v.tx, py=u*u*v.y+2*u*q*cy+q*q*v.ty, big=1+.14*Math.sin(Math.PI*Math.min(1,q*1.6)), s=q<.3?1:1-(1-v.end)*Math.pow((q-.3)/.7,1.15);
      v.e.style.transform='translate('+(px-v.x)+'px,'+(py-v.y)+'px) rotate('+v.rot*Math.sin(q*Math.PI*.8)+'deg) scale('+s*big+','+s*big*(1+.2*Math.min(1,q*2.4))+')';
      v.e.style.opacity=part(1-p,0,.07);
      v.s.style.opacity=1-part(p,0,.16);
    }
    // the camera
    var z=ease(part(t,.52,.76)), w0=g.sw*(1+.035*part(t,0,.52)), w=Math.exp(Math.log(w0)+(Math.log(g.w1)-Math.log(w0))*z), m=(w-g.sw)/(g.w1-g.sw);
    var x=g.x0+(g.x1-g.x0)*m, y=g.y0+(g.y1-g.y0)*m, sc=w/g.sw, tr='translate('+(x-g.sx*sc)+'px,'+(y-g.sy*sc)+'px) scale('+sc+')';
    cams[0].style.transform=cams[1].style.transform=tr; cams[1].style.visibility=t>.7?'hidden':'';
    var big1=w/g.w1, fx=x-g.R.s*w;
    screen.style.transform='translate('+x+'px,'+y+'px) scale('+big1+')'; frame.style.transform='translate('+fx+'px,'+(y-g.R.t*w)+'px) scale('+big1+')';
    chin.style.transform='translate('+fx+'px,'+Math.min(y+w*PH/PW,g.vh-g.R.c*w)+'px) scale('+big1+')';
    // the words
    var o=1-part(t,.05,.15); name.style.opacity=o; name.style.visibility=o?'':'hidden'; name.style.transform='translateY('+(o-1)*26+'px)';
    count.style.opacity=landed?part(t,.19,.215):0;
    if(landed!==shown){ shown=landed; dim.style.opacity=landed?0:1; blanks.forEach(function(b){ var off=landed>=b.n; if(off!==b.off){ b.off=off; b.e.style.opacity=off?0:1; } }); num.textContent=landed; word.textContent=landed===1?'email.':'emails.'; }
    var e=ease(part(t,.66,.76)); need.style.opacity=e; need.style.transform='translateY('+(1-e)*18+'px)';
    var b=part(t,.70,.77); ask.style.opacity=b; ask.style.pointerEvents=b>.5?'':'none'; tag.style.opacity=b; hit.style.visibility=b===1?'visible':'hidden';
    if(t>.3&&!loaded){ loaded=true; $('.cd6-then source').srcset=$('.cd6-then source').dataset.srcset; $('.cd6-then img').src=$('.cd6-then img').dataset.src; }
    if(open&&t<.68) toggle(false,true);
  }
  function soon(){ if(!queued){ queued=true; requestAnimationFrame(draw); } }
  function toggle(on,quiet){
    if(on===open) return; open=on; root.classList.toggle('cd6-open',on); ask.setAttribute('aria-expanded',on); ask.tabIndex=on?-1:0;
    if(on) letter.focus({preventScroll:true}); else if(!quiet) ask.focus({preventScroll:true});
  }
  ask.addEventListener('click',function(){ toggle(!open); });
  // the keyboard reaching the button brings the page to it; a finger or a mouse is already there, and must not lose it
  ask.addEventListener('focus',function(){ if(!live||!ask.matches(':focus-visible')) return; var r=run.getBoundingClientRect(), len=r.height-stage.clientHeight; if(-r.top<len*.77||-r.top>len+40) scrollTo({top:scrollY+r.top+len*.88,behavior:'instant'}); });
  hit.addEventListener('click',function(e){ e.stopPropagation(); toggle(!open); });
  back.addEventListener('click',function(){ toggle(false); });
  root.addEventListener('keydown',function(e){ if(e.key==='Escape'&&open) toggle(false); });
  document.addEventListener('click',function(e){ if(open&&!letter.contains(e.target)&&!ask.contains(e.target)) toggle(false,true); });

  function clear(){
    [screen,tag,frame,chin,dim,hit,letter,name,count,need,ask].concat(cams).forEach(function(n){ n.removeAttribute('style'); });
    envs.forEach(function(v){ v.e.removeAttribute('style'); v.s.removeAttribute('style'); v.on=-1; });
    num.textContent=N; word.textContent='emails.'; shown=-1; g=null;
  }
  function mode(){
    live=can.matches&&!paper; toggle(false,true); clear(); root.classList.toggle('cd6-live',live); ask.hidden=back.hidden=!live;
    if(live){ measure(); draw(); }
  }
  // on paper: the still version, with every word
  var paper=false;
  addEventListener('beforeprint',function(){ paper=true; near(); mode(); }); addEventListener('afterprint',function(){ paper=false; mode(); });
  var lastW=0,lastH=0;
  addEventListener('scroll',soon,{passive:true});
  addEventListener('resize',function(){ var w=innerWidth,h=stage.clientHeight; if(!live||(w===lastW&&h===lastH)) return; lastW=w; lastH=h; measure(); soon(); });
  can.addEventListener('change',mode); tallQ.addEventListener('change',mode);
  mode(); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ if(live){ measure(); soon(); } });
  root.classList.add('cd6-ready');
})();
