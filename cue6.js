/* CanUEven: the camera goes into the lens. Every value comes from the scroll place alone,
   so up and down, fast and slow, all end in the same picture. Only transform and opacity move. */
(function(){
  var root=document.getElementById('canueven');
  if(!root||!window.CSS||!CSS.supports('overflow','clip')||!CSS.supports('position','sticky')) return;
  var $=function(s){ return root.querySelector(s); }, D=document;
  var track=$('.cue6-track'),stage=$('.cue6-stage'),far=$('.cue6-far'),near=$('.cue6-near'),views=$('.cue6-views'),disp=$('.cue6-disp'),
      lit=$('.cue6-lit'),lit2=$('.cue6-lit2'),title=$('.cue6-title'),look=$('.cue6-look'),ui=$('.cue6-ui'),hint=$('.cue6-hint'),tap=$('.cue6-tap'),says=$('.cue6-says');
  var calm=matchMedia('(prefers-reduced-motion:reduce)');
  var cl=function(x){ return x<0?0:x>1?1:x; }, part=function(a,b,x){ return cl((x-a)/(b-a)); }, soft=function(t){ return t*t*(3-2*t); }, mix=function(a,b,t){ return a+(b-a)*t; };
  root.classList.add('cue6-live'); ui.hidden=false; look.hidden=false;

  /* where the lens display lies in the drawing (its four corners), and the close-up of the same view */
  var Q=[[.3638,.5955],[.5622,.5870],[.5656,.7416],[.3646,.7549]], N=[.224,.429,.48];
  var m={}, last=null;
  var ruler=D.createElement('i'); ruler.style.cssText='position:absolute;visibility:hidden;width:0;height:var(--svh)'; stage.appendChild(ruler);

  function measure(){
    var vw=D.documentElement.clientWidth, L=stage.offsetHeight, S=ruler.offsetHeight||L, tall=vw<=innerHeight&&vw/S<=1;
    var W=far.offsetWidth, H=W/1.6, ox=far.offsetLeft, oy=far.offsetTop, nav=66, low=S<480;
    var bub=says.offsetHeight, hh=low?28:tall?58:44, pad=low?12:tall?18:34;
    var dw,dy,hy,sb;
    if(tall){
      dw=Math.min(vw*.92,(S-nav-hh-bub-90)*2,640);
      var rest=S-nav-hh-dw/2-bub, g=Math.max(8,rest/5);
      hy=nav+g*1.35+dw*.045; dy=nav+g*2.1+hh; sb=Math.max(14,g*1.1-18);
    }else{
      dw=Math.min(vw*.64,(S-nav-hh-bub-pad*2.6)*2);
      hy=nav+pad*.75; dy=hy+hh+pad*.3; sb=pad*1.05;
      dy+=Math.max(0,(S-sb-bub-dy-dw/2)*.4);
    }
    var dx=(vw-dw)/2, gw=dw/.6158;
    var st=root.style;
    st.setProperty('--dw',dw+'px');st.setProperty('--dx',dx+'px');st.setProperty('--dy',dy+'px');st.setProperty('--hy',hy+'px');st.setProperty('--sb',sb+'px');
    st.setProperty('--gw',gw+'px');st.setProperty('--gx',dx-.1559*gw+'px');st.setProperty('--gy',dy-.3083*gw*1260/1520+'px');
    var c=[0,0]; Q.forEach(function(q){ c[0]+=q[0]/4; c[1]+=q[1]/4; });
    var Z=dw/((Q[1][0]-Q[0][0])*W);
    near.style.width=N[2]*W*Z+'px';
    var t=track.getBoundingClientRect().top+scrollY;
    m={vw:vw,L:L,S:S,W:W,H:H,ox:ox,oy:oy,c:c,Z:Z,dw:dw,dx:dx,dy:dy,top:t,go:track.offsetHeight-L,low:low,win:innerWidth};
    draw(true);
  }
  /* a flat picture onto four corners */
  function quad(w,h,p){
    var x0=p[0][0],y0=p[0][1],x1=p[1][0],y1=p[1][1],x2=p[2][0],y2=p[2][1],x3=p[3][0],y3=p[3][1];
    var a1=x1-x2,a2=x3-x2,a3=x0-x1+x2-x3,b1=y1-y2,b2=y3-y2,b3=y0-y1+y2-y3,d=a1*b2-a2*b1,g=(a3*b2-a2*b3)/d,k=(a1*b3-a3*b1)/d;
    return 'matrix3d('+[(x1-x0+g*x1)/w,(y1-y0+g*y1)/w,0,g/w,(x3-x0+k*x3)/h,(y3-y0+k*y3)/h,0,k/h,0,0,1,0,x0,y0,0,1].map(function(v){ return +v.toFixed(8); }).join(',')+')';
  }
  /* 0: on the table. 1: through the lens. */
  function where(y){
    var a=y-m.top, i=part(0,m.go*.62,a), o=part(m.go+m.L*.1,m.go+m.L*.62,a);
    if(calm.matches) return a>m.go*.4?1:0;
    return i*(1-soft(o));
  }
  var inside=false, bar=D.getElementById('nav'), tint=D.querySelector('meta[name=theme-color]'), dusk=false;
  /* the bar at the top goes dark while this scene is under it */
  function shade(){
    var a=scrollY-m.top, d=a>-30&&a<m.go+m.L-34; if(d===dusk||!bar) return;
    dusk=d; bar.classList.toggle('cue6-nav',d); if(tint) tint.content=d?'#322d27':'#f7f6f2';
  }
  function draw(force){
    asked=0; if(!m.W) return;
    shade();
    var p=where(scrollY); if(p===last&&force!==true) return; last=p;
    var z=part(0,.84,p), e=soft(z), s=Math.exp(Math.log(m.Z)*e), u=m.Z===1?e:(s-1)/(m.Z-1);
    var x0=m.ox+m.c[0]*m.W, y0=m.oy+m.c[1]*m.H, X=mix(x0,m.dx+m.dw/2,u), Y=mix(y0,m.dy+m.dw/4,u);
    var tx=X-s*m.c[0]*m.W, ty=Y-s*m.c[1]*m.H, seen=part(.72,.96,p), sq=soft(part(.6,.9,p));
    far.style.transform='translate3d('+(tx-m.ox)+'px,'+(ty-m.oy)+'px,0) scale('+s+')';
    near.style.transform='translate3d('+(tx+s*N[0]*m.W)+'px,'+(ty+s*N[1]*m.H)+'px,0) scale('+s/m.Z+')';
    var r=[[m.dx,m.dy],[m.dx+m.dw,m.dy],[m.dx+m.dw,m.dy+m.dw/2],[m.dx,m.dy+m.dw/2]];
    disp.style.transform=quad(m.dw,m.dw/2,Q.map(function(q,i){ return [mix(tx+s*q[0]*m.W,r[i][0],sq),mix(ty+s*q[1]*m.H,r[i][1],sq)]; }));
    views.style.opacity=seen; views.style.visibility=seen?'visible':'hidden'; far.style.visibility=near.style.visibility=seen===1?'hidden':'visible';
    var t=1-part(.07,.36,p); title.style.opacity=t; title.style.transform='translate3d(0,'+(1-t)*-40+'px,0)'; title.style.pointerEvents=t<.5?'none':'';
    var k=part(.86,1,p); ui.style.opacity=k; ui.style.transform='translate3d(0,'+(1-k)*26+'px,0)';
    if((k>.6)!==inside){ inside=k>.6; root.classList.toggle('cue6-in',inside); if(inside) fetchAll(); }
    if(inside) settle();
  }
  var asked=0; function ask(){ if(!asked) asked=requestAnimationFrame(draw); }
  addEventListener('scroll',function(){ if(inside) settle(); ask(); },{passive:true});
  /* a phone's address bar coming and going is not a new size */
  addEventListener('resize',function(){ if(innerWidth!==m.win||stage.offsetHeight!==m.L||ruler.offsetHeight!==m.S) measure(); else m.top=track.getBoundingClientRect().top+scrollY,ask(); });
  if(window.ResizeObserver) new ResizeObserver(function(){ var t=track.getBoundingClientRect().top+scrollY; if(Math.abs(t-m.top)>1){ m.top=t; ask(); } }).observe(D.body);
  calm.addEventListener&&calm.addEventListener('change',function(){ draw(true); });

  /* a click on "Look through the lens", or the keyboard reaching a sentence, brings the page to the lens */
  function goIn(how){ scrollTo({top:m.top+m.go*.8,behavior:how}); }
  look.addEventListener('click',function(){ goIn(calm.matches?'auto':'smooth'); });
  title.addEventListener('focusin',function(ev){ if(+title.style.opacity<.9&&ev.target.matches(':focus-visible')) scrollTo({top:m.top,behavior:'instant'}); });
  ui.addEventListener('focusin',function(){ if(!inside) goIn('instant'); });

  /* ---- the lens answers ---- */
  var P='img/cue/', keep={}, got=false;
  function pic(n){ if(!keep[n]){ var i=new Image(); i.src=P+n+'.webp'; keep[n]=i.decode?i.decode().catch(function(){}):Promise.resolve(); } return keep[n]; }
  function fetchAll(){ if(got) return; got=true; ['push-n0','list','homeby','place-home','place-shop'].forEach(pic); }
  /* the big pictures are ready before the camera moves */
  function early(){ [].forEach.call(stage.querySelectorAll('img[loading=lazy]'),function(i){ i.loading='eager'; if(i.decode) i.decode().catch(function(){}); }); }
  if('IntersectionObserver' in window) new IntersectionObserver(function(es,o){ if(es.some(function(e){ return e.isIntersecting; })){ early(); o.disconnect(); } },{rootMargin:'900px 0px'}).observe(track); else early();

  var now='day', run=0, base='Make me an app that counts my push-ups', first=says.children[0];
  var HINT={
    'push-n0':'Ready at once, no AI needed. Tap to count.',
    'push-n3':'Three. Now give it a goal.',
    'push-g3':'Seven to go. Tap the lens.',
    'push-g10':'Ten. Goal reached.',
    'list':'Tap the lens to tick off the coffee.',
    'ticked':'Ticked. Bananas are next.',
    'homeby':'At ten past four. This is one of the 28 apps that come with it.'
  };
  var ALT={'list':'Shopping list: bread, coffee beans, bananas, olive oil.','ticked':'Coffee beans has a tick.','homeby':'Home By: 4:10 PM, 1 hour 50 minutes to spare.'};
  function next(n){
    if(n==='list') return 'ticked';
    var k=/^push-([ng])(\d+)$/.exec(n); if(!k) return ''; var c=+k[2];
    return k[1]==='n'?(c<3?'push-n'+(c+1):''):(c<10?'push-g'+(c+1):'');
  }
  function place(n){
    var cur=views.lastElementChild; if(cur.dataset.place===n) return;
    var old=views.querySelector('[data-place='+n+']'), v=old||cur.cloneNode(true);
    if(!old){ v.dataset.place=n; v.querySelector('.cue6-place').src=P+'place-'+n+'.webp'; var f=v.querySelector('.cue6-frame'); f.srcset=P+'glasses-'+n+'-small.webp 1140w,'+P+'glasses-'+n+'.webp 1520w'; f.src=P+'glasses-'+n+'-small.webp'; }
    v.classList.add('cue6-new'); views.appendChild(v);
    var f2=v.querySelector('.cue6-frame'), go=function(){ v.offsetWidth; v.classList.remove('cue6-new'); };
    (f2.decode?f2.decode().catch(function(){}):Promise.resolve()).then(go);
  }
  function show(n,auto){
    now=n; var id=run;
    pic(n).then(function(){
      if(id!==run||now!==n) return;
      stage.classList.remove('cue6-listen'); lit.src=lit2.src=P+n+'.webp'; lit.classList.remove('cue6-gone');
      var c=/(\d+)$/.exec(n);
      if(HINT[n]) hint.textContent=n==='homeby'&&m.low?'Ten past four.':HINT[n];
      else if(c) hint.textContent=/-g/.test(n)?(10-c[1])+' to go.':c[1]+'. Tap again.';
      tap.hidden=!next(n);
      tap.firstChild.textContent='Tap the lens. It shows: '+(ALT[n]||'Push-Ups, '+(c?c[1]:0)+(/-g/.test(n)?' of 10.':'.'));
      var goal=n==='push-n3'; first.textContent=goal?'Make the goal 10':base; first.classList.toggle('cue6-next',goal); first.dataset.goal=goal?'1':'';
      if(goal) first.setAttribute('aria-pressed','false');
      if(n==='push-g10') wave();
      if(next(n)) pic(next(n)); if(/^push-n/.test(n)) pic('push-g3');
    });
  }
  function copyOf(b){
    var f=D.createElement('span'), s=stage.getBoundingClientRect(), r=b.getBoundingClientRect(); f.className='cue6-fly'; f.textContent=b.textContent; f.setAttribute('aria-hidden','true');
    f.style.width=r.width+'px'; f.style.height=r.height+'px'; stage.appendChild(f);
    return {el:f,x:r.left-s.left,y:r.top-s.top,w:r.width,h:r.height};
  }
  function fly(b){
    var f=copyOf(b), X=m.dx+m.dw/2-f.w/2, Y=m.dy+m.dw/4-f.h/2;
    f.el.animate([{transform:'translate('+f.x+'px,'+f.y+'px)',opacity:1},{transform:'translate('+mix(f.x,X,.75)+'px,'+mix(f.y,Y,.75)+'px) scale(.86)',opacity:1,offset:.62},{transform:'translate('+X+'px,'+Y+'px) scale(.2)',opacity:0}],{duration:560,easing:'cubic-bezier(.4,0,.3,1)',fill:'forwards'}).onfinish=function(){ f.el.remove(); };
  }

  /* the ring of the push-up screen, as parts of the display's width */
  var RING=[.2045,.2395,.1447];
  /* "Make me an app": the sentence becomes a line of light, curls once, and closes onto that ring */
  function light(b,id,done){
    var f=copyOf(b), z=Math.min(.86,m.dw*.6/f.w), W=f.w*z, Y=m.dy+m.dw*.5-f.h*.9, X=cl((f.x-m.dx-m.dw*.05)/(m.dw*.15))*m.dw*.15+m.dx+m.dw*.05, up=300, box=D.createElement('b'), tr=function(k){ return 'translate('+(X-(f.w-W)/2)+'px,'+Y+'px) scale('+z+','+k+')'; };
    f.el.animate([{transform:'translate('+f.x+'px,'+f.y+'px)',opacity:1},{transform:tr(z),opacity:1,offset:.72},{transform:tr(.05),opacity:0}],{duration:up+110,easing:'cubic-bezier(.4,0,.3,1)',fill:'forwards'}).onfinish=function(){ f.el.remove(); };
    /* the way: along the sentence, round the lens, onto the ring; in the display's own units */
    var cx=RING[0]*m.dw, cy=RING[1]*m.dw, r=RING[2]*m.dw, x0=X-m.dx, x1=x0+W, y0=Y-m.dy+f.h/2, d=(m.dw*.98-x1)*1.75, pts=[], far_=[0], i, t, u;
    pts.push([x0,y0]);
    for(i=0;i<=60;i++){ t=i/60; u=1-t; pts.push([u*u*u*x1+3*u*u*t*(x1+d)+3*u*t*t*(cx+m.dw*.62)+t*t*t*cx, u*u*u*y0+3*u*u*t*y0+3*u*t*t*(cy-r)+t*t*t*(cy-r)]); }
    for(i=1;i<=72;i++){ t=i/72*Math.PI*2; pts.push([cx-Math.sin(t)*r,cy-Math.cos(t)*r]); }
    for(i=1;i<pts.length;i++) far_[i]=far_[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    var all=far_[pts.length-1], loop=2*Math.PI*r, N=56, bits=[], w=Math.max(W,loop)/N*1.3;
    box.className='cue6-light'; for(i=0;i<N;i++){ t=D.createElement('i'); t.style.width=w+'px'; bits.push(t); box.appendChild(t); } disp.insertBefore(box,lit);
    function at(s,j){ while(j<pts.length-2&&far_[j+1]<s) j++; var q=(s-far_[j])/(far_[j+1]-far_[j]); return [mix(pts[j][0],pts[j+1][0],q),mix(pts[j][1],pts[j+1][1],q),Math.atan2(pts[j+1][1]-pts[j][1],pts[j+1][0]-pts[j][0]),j]; }
    var t0=performance.now()+up-20, D_=900;
    (function step(n){
      if(id!==run){ box.remove(); f.el.remove(); return; }
      var q=cl((n-t0)/D_), e=q<.5?2*q*q:1-2*(1-q)*(1-q), a=mix(0,all-loop,e), len=mix(W,loop,e), j=0;
      box.style.opacity=part(-60,70,n-t0);
      for(var k=0;k<N;k++){ var g=at(a+(k+.5)/N*len,j); j=g[3]; bits[k].style.transform='translate('+(g[0]-w/2)+'px,'+(g[1]-2)+'px) rotate('+g[2]+'rad) scaleX('+len/N*1.3/w+')'; }
      if(q<1){ requestAnimationFrame(step); return; }
      done(); box.animate([{opacity:1},{opacity:0}],{duration:380,fill:'forwards'}).onfinish=function(){ box.remove(); };
    })(performance.now());
  }
  /* at ten the ring gives one soft wave, behind the words */
  function wave(){
    if(calm.matches||!disp.animate) return;
    var o=D.createElement('b'), i, a, t, R=RING[2]*m.dw; o.className='cue6-wave'; o.style.cssText='left:'+RING[0]*100+'%;top:'+RING[1]*200+'%';
    for(i=0;i<16;i++){ a=i/16*Math.PI*2+.2; t=D.createElement('i'); o.appendChild(t);
      t.animate([{transform:'rotate('+a+'rad) translate('+R*1.02+'px,0) scaleX(.4)',opacity:0},{opacity:1,offset:.2},{transform:'rotate('+a+'rad) translate('+R*1.34+'px,0) scaleX(1)',opacity:0}],{duration:700,easing:'cubic-bezier(.1,.6,.3,1)',fill:'both'}); }
    t=D.createElement('u'); t.style.cssText='width:'+2*R+'px;height:'+2*R+'px;margin:'+-R+'px'; o.appendChild(t); disp.insertBefore(o,lit);
    t.animate([{transform:'scale(1)',opacity:.9},{transform:'scale(1.36)',opacity:0}],{duration:900,easing:'cubic-bezier(.1,.6,.3,1)',fill:'both'}).onfinish=function(){ o.remove(); };
  }

  function say(b,auto){
    var k=b.dataset.say, goal=b.dataset.goal==='1', id=++run, to=goal?'push-g3':k==='push'?'push-n0':k;
    [].forEach.call(says.children,function(o){ o.setAttribute('aria-pressed',String(o===b)); });
    tap.hidden=true; pic(to);
    var room={'homeby':'hall','list':'shop'}[to]||'home';
    if(calm.matches||!b.animate){ place(room); show(to); return; }
    if(k!=='push'&&first.dataset.goal){ first.textContent=base; first.classList.remove('cue6-next'); first.dataset.goal=''; }
    stage.classList.remove('cue6-listen'); lit.classList.add('cue6-gone'); hint.textContent='It listens.';
    if(to==='push-n0'){
      setTimeout(function(){ if(id===run) place(room); },260);
      light(b,id,function(){ show(to,auto); }); return;
    }
    fly(b); if(goal){ b.textContent=base; b.classList.remove('cue6-next'); b.dataset.goal=''; }
    setTimeout(function(){ if(id===run){ stage.classList.add('cue6-listen'); place(room); } },430);
    setTimeout(function(){ if(id===run) show(to); },1250);
  }
  says.addEventListener('click',function(ev){ var b=ev.target.closest('button'); if(b) say(b); });

  /* Someone who only scrolls: once the view has rested in the lens, the push-up sentence plays by itself, one time. */
  var played=false, rest=0;
  function never(){ played=true; clearTimeout(rest); }
  function settle(){
    clearTimeout(rest); if(played||calm.matches) return;
    rest=setTimeout(function(){ if(played||!inside||last!==1||now!=='day'||D.hidden) return; played=true; say(first,true); },1000);
  }
  ['pointerdown','touchstart','focusin','keydown'].forEach(function(t){ stage.addEventListener(t,function(ev){ if(t!=='touchstart'&&t!=='pointerdown'||ev.target.closest('button')) never(); else settle(); },{passive:true}); });

  tap.addEventListener('click',function(ev){
    var n=next(now); if(!n) return; var had=D.activeElement===tap;
    if(!calm.matches&&tap.animate){
      var s=stage.getBoundingClientRect(),r=D.createElement('i'); r.className='cue6-ring';
      r.style.left=(ev.clientX?ev.clientX-s.left:m.dx+m.dw*.2)+'px'; r.style.top=(ev.clientY?ev.clientY-s.top:m.dy+m.dw*.24)+'px'; stage.appendChild(r);
      r.animate([{transform:'scale(.3)',opacity:.9},{transform:'scale(1.35)',opacity:0}],{duration:460,easing:'ease-out'}).onfinish=function(){ r.remove(); };
    }
    show(n); if(had&&!next(n)) setTimeout(function(){ says.children[0].focus({preventScroll:true}); },60);
  });

  /* the first drawing comes last: a page opened in the middle of this scene needs everything above */
  if(D.fonts&&D.fonts.ready) D.fonts.ready.then(measure);
  addEventListener('load',measure); measure();
})();
