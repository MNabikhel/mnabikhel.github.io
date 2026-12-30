/* CanUEven, more about it: runs the light down the thread,
   and lets you press sentences, tap lenses and leaf through the 28 apps. */
(function(){
  var D=document, R=D.documentElement, root=D.getElementById('canueven-more'), shown=false;
  if(!root) return;
  var $=function(s,e){ return (e||root).querySelector(s); }, all=function(s,e){ return [].slice.call((e||root).querySelectorAll(s)); };
  var calm=matchMedia('(prefers-reduced-motion:reduce)'), small=matchMedia('(max-width:900px)');
  var bar=D.getElementById('nav'), tint=D.querySelector('meta[name=theme-color]'), inner=$('.cue7-all-in'), bead=$('.cue7-bead');
  var P='img/cue7/';
  root.classList.add('cue7-live'); root.classList.toggle('cue7-move',!calm.matches);
  all('.cue7-nth,.cue7-says,.cue7-slide,.cue7-groups,.cue7-pick').forEach(function(e){ e.hidden=false; });

  /* ---- the thread ---- */
  var segs=[], stops=[], lit=0, head=-1, tall=0, queued=false, end=0;
  function measure(){
    if(!shown) return;
    var t=root.getBoundingClientRect().top, y=function(e){ var r=e.getBoundingClientRect(); return {a:r.top-t,h:r.height,x:r.left,w:r.width}; };
    segs=all(small.matches?'.cue7-rail':'.cue7-th').map(function(e){
      var r=y(e), d=(e.dataset.th||'0 0').split(' '); return {e:e,a:r.a,h:r.h,x:r.x,w:r.w,from:+d[0],to:+d[1],clip:e.querySelector('.cue7-clip'),svg:e.querySelector('.cue7-clip svg'),i:e.firstElementChild,p:-1};
    }).filter(function(s){ return s.h; });
    stops=all('[data-lit]').map(function(e){ var r=y(e); return {e:e,at:r.a+Math.min(r.h*.3,90)}; });
    var u=y($('.cue7-done ul')); end=u.a; tall=root.offsetHeight; draw(true);
  }
  function xAt(s,y){
    if(small.matches) return s.x+1.5;
    if(s.from===s.to) return s.x+s.w*s.from/100;
    var lo=0,hi=1,t=.5,u,i; for(i=0;i<16;i++){ t=(lo+hi)/2; u=1-t; if(3*u*u*t*.55+3*u*t*t*.45+t*t*t<y) lo=t; else hi=t; }
    return s.x+s.w*(s.from+(s.to-s.from)*(3*(1-t)*t*t+t*t*t))/100;
  }
  function draw(force){
    queued=false; if(!shown) return;
    var r=root.getBoundingClientRect(), y=Math.min(innerHeight*.64-r.top,end), now=null;
    if(r.top+tall<innerHeight) y=end;
    shade(r.top<34&&r.bottom>34);
    if(calm.matches) y=end;
    lit=Math.max(lit,y);                                         // never undone
    if(lit===head&&force!==true) return; head=lit;
    segs.forEach(function(s){
      var p=Math.min(1,Math.max(0,(lit-s.a)/s.h)); if(p>0&&p<1&&(!now||s.h<now.h)) now=s;
      if(p===s.p) return; s.p=p;
      if(small.matches) s.i.style.transform='scaleY('+p+')';
      else{ s.clip.style.transform='translateY('+(p-1)*100+'%)'; s.svg.style.transform='translateY('+(1-p)*100+'%)'; }
    });
    if(now) bead.style.transform='translate('+xAt(now,now.p)+'px,'+lit+'px)';
    bead.style.opacity=now&&lit<end?1:0;
    stops.forEach(function(s){ if(!s.on&&(lit>=s.at||calm.matches)){ s.on=true; s.e.classList.add('cue7-on'); } });
  }
  function ask(){ if(shown&&!queued){ queued=true; requestAnimationFrame(draw); } }
  addEventListener('scroll',ask,{passive:true});
  var last=''; if(window.ResizeObserver) new ResizeObserver(function(){ var k=root.offsetWidth+'x'+inner.offsetHeight; if(shown&&k!==last){ last=k; measure(); } }).observe(inner);
  addEventListener('resize',ask);
  calm.addEventListener&&calm.addEventListener('change',function(){ root.classList.toggle('cue7-move',!calm.matches); measure(); });
  small.addEventListener&&small.addEventListener('change',measure);

  /* the bar at the top is dark while this part is under it */
  var dusk=false;
  function shade(d){ if(d===dusk||!bar) return; dusk=d; bar.classList.toggle('cue7-nav',d); if(tint) tint.content=d?'#261e17':'#f7f6f2'; }

  root.addEventListener('more:open',function(){ shown=true; measure(); });
  root.addEventListener('more:close',function(){ shown=false; shade(false); });

  /* ---- a lens that changes its picture ---- */
  var keep={};
  function pic(n){ if(!keep[n]){ var i=new Image(); i.src=P+n+'.webp'; keep[n]=i.decode?i.decode().catch(function(){}):Promise.resolve(); } return keep[n]; }
  function put(box,n,alt){
    var d=$('.cue7-disp',box), id=box._id=(box._id||0)+1;
    return pic(n).then(function(){
      if(id!==box._id) return false; all('.cue7-hear,.cue7-oldpic',d).forEach(function(e){ e.remove(); });
      var o=$('img',d), i=o?o.cloneNode():new Image(); i.className=calm.matches?'':'cue7-newpic'; i.removeAttribute('style'); i.src=P+n+'.webp'; i.alt=alt; i.width=900; i.height=450; i.loading='eager';
      if(o){ o.className='cue7-oldpic'; o.alt=''; setTimeout(function(){ o.remove(); },calm.matches?0:230); } d.appendChild(i); return true;
    });
  }
  /* the lens comes into view if it was pressed from below it */
  function see(box){
    var r=$('.cue7-disp',box).getBoundingClientRect(), off=r.top-88; if(off<-24) scrollBy({top:off,behavior:calm.matches?'instant':'smooth'});
  }
  /* what is said goes to the lens as a point of light, the lens listens, then it shows */
  function send(b,box,then){
    see(box); if(calm.matches||!b.animate){ then(); return; }
    var d=$('.cue7-disp',box), i=root.getBoundingClientRect(), a=b.getBoundingClientRect(), z=d.getBoundingClientRect(), s=D.createElement('b'), id=box._id=(box._id||0)+1;
    var x0=a.left+a.width/2-i.left,y0=a.top+4-i.top,x1=z.left+z.width/2-i.left,y1=z.top+z.height/2-i.top,k=[],n,t,u; s.className='cue7-spark'; inner.appendChild(s);
    for(n=0;n<=16;n++){ t=n/16;u=1-t; k.push({transform:'translate('+(u*u*x0+2*u*t*(x0+(x1-x0)*.15)+t*t*x1)+'px,'+(u*u*y0+2*u*t*(y1-20)+t*t*y1)+'px) scale('+(1+.5*Math.sin(t*Math.PI))+')'}); }
    all('.cue7-hear',d).forEach(function(e){ e.remove(); }); var o=$('img',d); if(o) o.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});
    s.animate(k,{duration:560,easing:'cubic-bezier(.45,0,.4,1)',fill:'forwards'}).onfinish=function(){
      s.remove(); if(id!==box._id) return; var h=D.createElement('b'); h.className='cue7-hear'; h.innerHTML='<i></i><i></i><i></i>'; d.appendChild(h);
      setTimeout(function(){ if(id===box._id) then(); },620);
    };
  }
  function press(b){ [].forEach.call(b.parentNode.children,function(o){ o.setAttribute('aria-pressed',String(o===b)); }); }

  /* the last stop of the question */
  var ANS={
    sky:['way-answer-sky','Air scatters blue light more than red, so the sky looks blue. A question like this goes to the AI. This is a sample answer.'],
    rain:['ask-picture','The sun warms water, step one of four. The AI can answer with a drawing. This is a sample.'],
    tokyo:['ask-tokyo','A quarter to midnight there. The bright band is a good time to call. No AI needed.'],
    plants:['ask-plants','Noted by Last Time, one of the 28 apps, without opening it. No AI needed.'],
    three:['ask-three','One sentence, three orders, all done. A swipe up takes them back. No AI needed.']
  };
  var ans=$('#cue7-ans');
  $('.cue7-says',ans).addEventListener('click',function(ev){
    var b=ev.target.closest('button'); if(!b) return; press(b); var a=ANS[b.dataset.k], box=$('.cue7-lens',ans); pic(a[0]);
    send(b,box,function(){ put(box,a[0],a[1]).then(function(ok){ if(ok) $('.cue7-status',ans).textContent=a[1]; }); });
  });

  /* lenses that wait for a tap */
  function tapped(part,box,set,start){
    var tap=$('.cue7-tap',part), st=$('.cue7-status',part), now=start;
    function to(n){
      now=n; var s=set[n]; return put(box,s[0],s[1]).then(function(ok){
        if(!ok) return; st.textContent=s[2]; tap.hidden=!s[3]; tap.firstChild.textContent=s[4]||'Tap the lens'; tap.classList.remove('cue7-nudge','cue7-hit'); if(s[3]){ tap.offsetWidth; tap.classList.add('cue7-nudge'); if(set[s[3]]) pic(set[s[3]][0]); }
      });
    }
    tap.addEventListener('click',function(){
      var n=set[now][3], had=D.activeElement===tap; if(!n) return; tap.classList.remove('cue7-nudge','cue7-hit'); tap.offsetWidth; tap.classList.add('cue7-hit');
      setTimeout(function(){ to(n).then(function(){ if(had&&tap.hidden) $('[aria-pressed=true]',part).focus({preventScroll:true}); }); },calm.matches?0:160);
    });
    $('.cue7-says',part).addEventListener('click',function(ev){ var b=ev.target.closest('button'); if(!b) return; press(b); tap.hidden=true; pic(set[b.dataset.k][0]); send(b,box,function(){ to(b.dataset.k); }); });
    tap.hidden=false; tap.firstChild.textContent=set[start][4];
    if('IntersectionObserver' in window) new IntersectionObserver(function(es,o){ if(es.some(function(e){ return e.isIntersecting; })){ o.disconnect(); if(now===start){ tap.classList.add('cue7-nudge'); st.textContent=set[start][2]; } } },{threshold:.9}).observe(tap);
  }
  var mk=$('#cue7-make');
  tapped(mk,$('.cue7-view',mk),{
    count:['make-count-0','The new app, Push-Ups, shows 0 today.','Ready, no AI needed. Tap the lens to count.','count12','Tap the lens. It counts to twelve.'],
    count12:['make-count-12','Push-Ups: 12 today.','Twelve taps later. Tap to see it with a goal of 50.','goal','Tap the lens. It shows a goal of 50.'],
    goal:['make-count-goal','Push-Ups: 12 of 50, 38 to go.','You said: make the goal 50. The twelve are kept.'],
    pick:['make-pick-0','The new app shows pizza, sushi and tacos.','Ready, no AI needed. Tap the lens and it picks.','pick1','Tap the lens. It picks one.'],
    pick1:['make-pick-1','The app picked sushi.','Sushi, then. Chance decided.'],
    daily:['make-daily-0','Daily checklist: stretching, reading, vitamins. None done.','Ready, no AI needed. Tap the lens to tick off stretching.','daily1','Tap the lens. It ticks off stretching.'],
    daily1:['make-daily-1','Stretching is ticked. One of three.','One of three. It starts afresh every day.'],
    rounds:['make-rounds-0','Interval timer: 8 rounds, 40 seconds work, 20 seconds rest.','Ready, no AI needed. Tap the lens to start.','rounds1','Tap the lens. It starts the timer.'],
    rounds1:['make-rounds-1','Work, 29 seconds left. Round 1 of 8.','Round one of eight, 29 seconds left.'],
    days:['make-days','166 days to go to the wedding, Monday June 14.','Ready, no AI needed. 166 days to go.'],
    refused:['make-refused','The lens says: An app has no internet, so it cannot show the weather. Ask for one that works with what you say, like a counter or a list.','An app has no internet, so it says no, and says why.']
  },'count');
  var gate=$('#cue7-gate');
  tapped(gate,$('.cue7-lens',gate),{
    todo:['ask-todo-yesno','The lens asks: Add to your to-do list? Buy flowers.','It shows what it would add, and waits. Tap the lens to say yes.','todo1','Tap the lens. It adds buy flowers.'],
    todo1:['ask-todo-done','Buy flowers is on your list.','Added, because you said yes.'],
    meet:['ask-permission','Next Meeting wants to look at your calendar, to show your next meetings.','The app has to ask for your calendar first. Tap the lens to allow it.','meet1','Tap the lens. It allows Next Meeting to look at the calendar.'],
    meet1:['ask-next-meeting','Coffee with Priya in 28 minutes, at the Corner Café.','Allowed. Coffee with Priya is in 28 minutes.']
  },'todo');

  /* who answers */
  var where=$('.cue7-where');
  $('.cue7-pick').addEventListener('click',function(ev){ var b=ev.target.closest('button'); if(b){ press(b); where.dataset.mode=b.dataset.m; } });

  /* ---- 28 apps on one lens ---- */
  var apps=[], shelf=$('#cue7-apps'), view=$('.cue7-view',shelf), box=$('.cue7-disp',view), name=$('.cue7-now h5'), line=$('.cue7-now p'), range=$('.cue7-range input'), nth=$('.cue7-nth'), kinds=all('.cue7-groups button'), at=0, ready=false;
  all('.cue7-list ul').forEach(function(u,g){ all('li',u).forEach(function(l){ apps.push({g:g,place:u.dataset.place,n:'app-'+l.dataset.app,name:$('b',l).textContent,line:$('span',l).textContent}); }); });
  function room(n){
    var old=$('.cue7-room:last-of-type',view)||$('.cue7-room',view), rooms=all('.cue7-room',view); old=rooms[rooms.length-1]; if(old.dataset.place===n) return;
    rooms.slice(0,-1).forEach(function(r){ r.remove(); });
    var v=old.cloneNode(true), Q=n==='door'?P:'img/cue/', w=$('.cue7-world',v), f=$('.cue7-frame',v); v.dataset.place=n; v.classList.add('cue7-newroom');
    w.loading=f.loading='eager'; w.src=Q+'place-'+n+'.webp'; f.srcset=Q+'glasses-'+n+'-small.webp 1140w,'+Q+'glasses-'+n+'.webp 1520w'; f.src=Q+'glasses-'+n+'-small.webp';
    view.insertBefore(v,box);
    (f.decode?f.decode().catch(function(){}):Promise.resolve()).then(function(){ v.offsetWidth; v.classList.remove('cue7-newroom'); setTimeout(function(){ if(v.nextElementSibling===box&&old.parentNode) old.remove(); },calm.matches?0:620); });
  }
  function near(){ for(var i=-2;i<4;i++) pic(apps[(at+i+28)%28].n); }
  function go(i,dir){
    i=(i+28)%28; var a=apps[i]; at=i; range.value=i+1; range.setAttribute('aria-valuetext',a.name+', '+(i+1)+' of 28');
    range.parentNode.style.setProperty('--at',i/27); name.textContent=a.name; line.textContent=a.line; nth.textContent=(i+1)+' of 28';
    kinds.forEach(function(k,g){ k.setAttribute('aria-pressed',String(g===a.g)); }); room(a.place);
    pic(a.n).then(function(){
      if(at!==i) return; var o=all('img',box), im=new Image(); im.src=P+a.n+'.webp'; im.alt=a.name+' on the lens.'; im.width=900; im.height=450; im.draggable=false; box.appendChild(im);
      o.forEach(function(e,j){ if(calm.matches||!e.animate||j<o.length-1||!dir){ e.remove(); return; } e.alt=''; e.animate([{transform:e._x||'none',opacity:e._o||1},{transform:'translateX('+-dir*34+'%)',opacity:0}],{duration:240,easing:'ease-out',fill:'forwards'}).onfinish=function(){ e.remove(); }; });
      if(!calm.matches&&im.animate&&dir) im.animate([{transform:'translateX('+dir*34+'%)',opacity:0},{transform:'none',opacity:1}],{duration:340,easing:'cubic-bezier(.2,.8,.3,1)'});
      near();
    });
  }
  $('.cue7-prev').addEventListener('click',function(){ go(at-1,-1); });
  $('.cue7-nxt').addEventListener('click',function(){ go(at+1,1); });
  range.addEventListener('pointerdown',function(){ apps.forEach(function(a){ pic(a.n); }); },{once:true});
  range.addEventListener('input',function(){ var n=range.value-1; if(n!==at) go(n,0); });
  kinds.forEach(function(k,g){ k.addEventListener('click',function(){ for(var i=0;apps[i].g!==g;) i++; go(i,i<at?-1:1); see(view); }); });
  /* a finger or a mouse pushes the picture aside */
  var grab=null;
  box.addEventListener('pointerdown',function(ev){ if(ev.button) return; grab={x:ev.clientX,d:0,id:ev.pointerId,w:box.offsetWidth}; near(); });
  box.addEventListener('pointermove',function(ev){
    if(!grab||ev.pointerId!==grab.id) return; grab.d=ev.clientX-grab.x; if(Math.abs(grab.d)<6) return;
    if(!grab.on){ grab.on=true; try{ box.setPointerCapture(ev.pointerId); }catch(e){} }
    var i=box.lastElementChild, o=1-Math.min(.7,Math.abs(grab.d)/grab.w*1.4); i._x='translateX('+grab.d+'px)'; i._o=o; i.style.transform=i._x; i.style.opacity=o;
  });
  function drop(ev){
    if(!grab||ev.pointerId!==grab.id) return; var d=grab.d, w=grab.w, i=box.lastElementChild; grab=null;
    if(ev.type==='pointerup'&&Math.abs(d)>Math.min(48,w*.12)){ go(at+(d<0?1:-1),d<0?1:-1); return; }
    if(i._x){ if(i.animate&&!calm.matches) i.animate([{transform:i._x,opacity:i._o},{transform:'none',opacity:1}],{duration:220,easing:'ease-out'}); i.style.transform=i.style.opacity=''; i._x=i._o=null; }
  }
  box.addEventListener('pointerup',drop); box.addEventListener('pointercancel',drop); box.addEventListener('dragstart',function(e){ e.preventDefault(); });
  if('IntersectionObserver' in window) new IntersectionObserver(function(es,o){ if(es.some(function(e){ return e.isIntersecting; })){ near(); o.disconnect(); } },{rootMargin:'300px 0px'}).observe(shelf);
  range.setAttribute('aria-valuetext',apps[0].name+', 1 of 28');

  D.addEventListener('visibilitychange',ask);
  if(D.fonts&&D.fonts.ready) D.fonts.ready.then(measure);
})();
