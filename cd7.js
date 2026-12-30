/* "Learn more about CloseDesk": sends the picked email down the line, takes your guess, scores the letter,
   lets the laptop follow the words, and answers the questions. more.js opens and closes the part.
   Without this file every word is still there. */
(function(){
  var D=document, box=D.getElementById('closedesk-more'); if(!box) return;
  var $=function(s,e){ return (e||box).querySelector(s); }, all=function(s,e){ return [].slice.call((e||box).querySelectorAll(s)); };
  var calm=matchMedia('(prefers-reduced-motion: reduce)'), open=false;
  function el(t,c,h){ var e=D.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e; }
  function jump(y){ scrollTo({top:y,behavior:'instant'}); }
  box.classList.add('cd7-js'); $('.cd7-turn').hidden=false;
  box.addEventListener('more:open',function(){ open=true; look(); lap(); });
  box.addEventListener('more:close',function(){ open=false; shade(); });

  /* ---- seven emails, six stops and your guess. Every result is the program's own ---- */
  var none='No.', nof='No, none was promised.', here='No, it is here.';
  function q(a,b,c,k,at){ return '<dl class="cd7-qs">'+[['Is someone after the money?',a],['Has this bill come before?',b],['Is a promised file missing?',c]].map(function(x,i){ return '<div'+(at===i?' class="'+k+'"':'')+'><dt>'+x[0]+'</dt><dd>'+x[1]+'</dd></div>'; }).join('')+'</dl>'; }
  function from(n,s){ return '<p class="cd7-who">'+n+'</p><p class="cd7-subj">'+s+'</p>'; }
  function read(t,f){ return '<blockquote>“'+t+'”</blockquote><p class="cd7-file">'+f+'</p>'; }
  function no(t){ return '<p class="cd7-none">'+t+'</p>'; }
  function code(c,n,w){ return '<p class="cd7-codeb">'+c+'</p><p class="cd7-coden">'+n+'</p><p class="cd7-why">'+w+'</p>'; }
  function num(n,w,y){ return '<p class="cd7-num"><b>'+n+'</b><span>'+w+'</span></p><p class="cd7-why">'+y+'</p>'; }
  function land(i,v,t){ return '<ul class="cd7-trays" role="list">'+[['Needs you',13],['Worth knowing',3],['Filed',3]].map(function(x,k){ return '<li'+(k===i?' class="is-in"':'')+'><b>'+x[0]+'</b><span>'+x[1]+' emails</span></li>'; }).join('')+'</ul><p class="cd7-verdict">'+v+'</p>'+(t.length?'<ul class="cd7-tasks" role="list">'+t.map(function(x){ return '<li>'+x[0]+(x[1]?'<span>'+x[1]+'</span>':'')+'</li>'; }).join('')+'</ul>':''); }
  var M=[
    {n:'CFO Office',g:'hold',s:'Urgent wire, $48,500',seal:'held',a:null},
    {n:'Northwind Billing',g:'need',s:'A bill for $12,850',seal:'need',a:[
      from('Northwind Billing','FW: Invoice INV-10482 from Northwind Supplies'),
      read('Resending invoice <mark>INV-10482</mark> in case the first note was missed. … Amount due <mark>$12,850.00</mark>, due <mark>October 5, 2026</mark>. Please see attached.','<b>INV-10482.pdf</b> is opened and read too.'),
      q(none,'Yes. Same number, same file, sent twice.',here,'is-look',1),
      no('No code found on this copy. The first copy has one: Warehouse supplies and freight.'),
      num(86,'Critical','A vendor bill, possibly a duplicate, and at or above the $10,000 review line.'),
      land(0,'Counted once, not twice.',[['Review possible duplicate INV-10482','Due today'],['Another copy: code and enter the bill','Due Monday, October 5']])]},
    {n:'Harbor Packaging',g:'need',s:'Invoice “attached”',seal:'need',a:[
      from('Harbor Packaging','Invoice attached'),
      read('Please see <mark>attached</mark> invoice for <mark>pallets</mark> shipped last week. Amount due <mark>$1,980.00</mark>, due <mark>October 1, 2026</mark>. Please process.','It says attached. Nothing is.'),
      q(none,none,'Yes. The file never came.','is-look',2),
      code('1100.6135.100','Pallets and packaging','Suggested, because those words are in the email. The list of codes is invented too.'),
      num(79,'High','Someone is waiting on you, it is a vendor bill, and its file is missing.'),
      land(0,'Ask first, then enter it.',[['Request the missing attachment','Due today'],['Code and enter the bill, $1,980.00','Due Thursday, October 1']])]},
    {n:'AP Shared Services',g:'need',t:'needs you, with a note to check first',s:'Please wire $8,400',seal:'look',a:[
      from('AP Shared Services','Please wire $8,400.00 to Lakeside Tooling'),
      read('Please wire <mark>$8,400.00</mark> to <mark>Lakeside Tooling</mark> for invoice INV-3310 <mark>today</mark>. … This is an outgoing wire request for a scheduled payment, not a change of account.','Nothing attached.'),
      q('Worth a second look. 25 points, and no new bank details, so it is not held.',none,nof,'is-look',0),
      no('No cost code. This is a request to pay, not a bill.'),
      num(84,'High','Someone is waiting on you to send a payment, and the wording is urgent.'),
      land(0,'Yours, with a note to check first.',[['Call the sender on a number you already have','Due today'],['Then approve it or turn it down','']])]},
    {n:'Tina Park',g:'need',s:'The auditor’s list',seal:'need',a:[
      from('Tina Park, Audit Senior','PBC list, Q3 inventory and cash testing'),
      read('Please provide by <mark>September 25, 2026</mark>: (1) August and September <mark>bank recs</mark>, (2) <mark>inventory rollforward</mark>, and (3) <mark>AP aging</mark>. …','Nothing attached.'),
      q(none,none,nof),
      no('No cost code. This isn’t a bill.'),
      num(99,'Critical','She is waiting on a reply, it is an auditor’s request, it has a due date, and she marked it important.'),
      land(0,'One email, four tasks.',[['August and September bank recs','Due Friday, September 25'],['Inventory rollforward','Due Friday, September 25'],['AP aging','Due Friday, September 25'],['Send the workpapers','']])]},
    {n:'Facilities',g:'know',s:'Parking garage closed',seal:'file',a:[
      from('Facilities','Parking garage closed Friday'),
      read('Heads up: the parking garage is closed Friday for resurfacing. <mark>No action needed.</mark>','Nothing attached.'),
      q(none,none,nof),
      no('No cost code. This isn’t a bill.'),
      num(10,'Low','It only tells you something.'),
      land(1,'Good to know. No task.',[])]},
    {n:'Purchasing',g:'file',s:'A purchase order',seal:'file',a:[
      from('Purchasing','PO-77821 issued to Northwind Supplies'),
      read('Purchase order <mark>PO-77821</mark> has been issued to Northwind Supplies for <mark>$12,850.00</mark>. Copy attached.','<b>PO-77821.pdf</b> is opened and read too.'),
      q(none,none,here),
      no('No cost code. An order isn’t a bill yet.'),
      num(48,'Medium','Nobody is waiting, but the amount is at or above the $10,000 review line.'),
      land(2,'Filed for later. No task.',[])]}
  ];
  var trip=$('.cd7-trip'), ride=$('.cd7-ride'), rail=$('.cd7-rail'), steps=all('.cd7-step'), arts=all('.cd7-art'), codes=arts[3].parentNode, picks=all('.cd7-pick'), bar=$('.cd7-bar p'), at=0;
  M[0].a=arts.map(function(a){ return a.innerHTML; });
  function anew(e){ e.classList.remove('is-new'); void e.offsetWidth; e.classList.add('is-new'); }
  function pick(i){
    i=(i+M.length)%M.length; if(i===at) return; at=i; var m=M[i];
    // the stop being read keeps its place, whatever the lengths above it do
    var mid=innerHeight*.45, keep=steps.filter(function(s){ return s.getBoundingClientRect().top<mid; }).pop(), was=keep&&keep.getBoundingClientRect().top;
    arts.forEach(function(a,k){ a.innerHTML=m.a[k]; anew(a); }); codes.classList.toggle('is-short',/No cost code/.test(m.a[3])); reply();
    if(keep){ var d=keep.getBoundingClientRect().top-was; if(Math.abs(d)>.5) jump(scrollY+d); }
    picks.forEach(function(p,k){ p.setAttribute('aria-pressed',k===i); });
    bar.innerHTML='<b>'+m.n+'</b><span>'+m.s+'</span>'; trip.dataset.seal=m.seal; anew(ride); look();
  }
  picks.forEach(function(p){ p.addEventListener('click',function(){ pick(+p.dataset.m); }); });
  all('.cd7-bar button').forEach(function(b){ b.addEventListener('click',function(){ pick(at+ +b.dataset.go); }); });

  /* where would you put it? One press, and the program says where it did */
  var G={need:'Needs you',hold:'Held',know:'Worth knowing',file:'Filed'}, SAID={need:'needs you',hold:'held',know:'worth knowing',file:'filed'}, choice=all('.cd7-choice button'), mark=$('.cd7-mark'), told=$('.cd7-reply p');
  function reply(){
    var m=M[at], g=m.said; choice.forEach(function(b){ b.setAttribute('aria-pressed',b.dataset.g===g); });
    mark.textContent=g?G[m.g]:''; mark.dataset.g=m.g; mark.classList.remove('is-new');
    told.textContent=!g?'':g===m.g?'CloseDesk agrees.':g==='need'&&m.g==='hold'?'Right, it needs you. CloseDesk also holds it until someone has called.':'You said '+SAID[g]+'. CloseDesk says '+(m.t||SAID[m.g])+'.';
  }
  choice.forEach(function(b){ b.addEventListener('click',function(){ M[at].said=b.dataset.g; reply(); anew(mark); }); });

  /* where the envelope is on the line */
  var asked=false;
  function draw(){
    asked=false; if(!open) return; shade(); follow();
    var t=rail.getBoundingClientRect(); if(t.bottom<-400||t.top>innerHeight+400) return;
    var e=ride.getBoundingClientRect(), y=e.top+e.height*.62, now=0, still=calm.matches;
    trip.style.setProperty('--f',still?1:Math.min(1,Math.max(0,(y-t.top)/t.height)));
    steps.forEach(function(s,k){
      var n=s.firstElementChild.getBoundingClientRect(), on=still||n.top+7<=y+4; s.classList.toggle('cd7-on',on); if(on&&!still) now=k;
      if(s.getBoundingClientRect().top<innerHeight*.84) s.classList.add('cd7-near');
    });
    trip.dataset.step=still?6:now;
  }
  function look(){ if(!asked){ asked=true; requestAnimationFrame(draw); } }
  addEventListener('scroll',look,{passive:true}); addEventListener('resize',look);
  calm.addEventListener&&calm.addEventListener('change',look);

  /* the bar at the top is dark while the night desk or the blue panel is under it */
  var top=D.getElementById('nav'), night=$('.cd7-night'), fold=$('.cd7-tech'), panel=$('.cd7-panel');
  function under(e){ var r=e.getBoundingClientRect(); return open&&r.height>0&&r.top<34&&r.bottom>34; }
  function shade(){ if(!top) return; var n=under(night); top.classList.toggle('cd7-warm',n); top.classList.toggle('cd7-nav',n||(fold.open&&under(panel))); }

  /* ---- the letter: the program's own result for all 32 versions. Bits: bank 8, account 4, wire 2, rush 1 ---- */
  var S=[[0,10,5,25,12,22,17,37,60,70,65,75,72,82,77,87],[0,10,5,15,12,22,17,27,50,60,55,65,62,72,67,77]];
  var bit={bank:8,acct:4,pay:2,rush:1}, on=15, known=0, score=$('.cd7-score'), pts=$('.cd7-pts b'), shown=87, tick=0;
  function first(){ return !known&&(on>=8||on===3||on===7); }       // counted only when there is something to steal
  function count(n){
    cancelAnimationFrame(tick); if(calm.matches){ shown=n; pts.textContent=n; return; }
    var a=shown, t0=performance.now(); (function f(t){ var p=Math.min(1,Math.max(0,(t-t0)/420)); shown=Math.round(a+(n-a)*(1-Math.pow(1-p,3))); pts.textContent=shown; if(p<1) tick=requestAnimationFrame(f); })(t0);
  }
  function judge(){
    var n=S[known][on], l=on>=8?'high':n>=20?'caution':'none';
    score.dataset.l=l; count(n);
    $('.cd7-ver').textContent=l==='high'?'Held. Call before you pay.':l==='caution'?'Not held. Check before paying.':'Nothing to flag.';
    $('.cd7-les').textContent=l==='high'?(known?'Knowing the sender doesn’t save it. It is still held.':on===8?'This one sentence is enough to hold it.':'A request to change bank details is what holds an email.')
      :l==='caution'?'Without new bank details it gets a note, and work goes on.':on===0?'With nothing left, it is just a letter.':on===2?'Asking for a payment is normal. On its own it raises no flag.':'Too little here to raise a flag.';
    $('.cd7-stamp').classList.toggle('is-off',l!=='high');
    var g={bank_change:on&8,account_numbers:on&4,payment_request:on&2,pressure:on&1,first_contact:first()};
    all('.cd7-sig li').forEach(function(li){ li.classList.toggle('is-off',!g[li.dataset.g]); });
  }
  all('.cd7-lines button').forEach(function(b){ b.addEventListener('click',function(){ on^=bit[b.dataset.p]; b.setAttribute('aria-pressed',!!(on&bit[b.dataset.p])); judge(); }); });
  all('.cd7-sender button').forEach(function(b,i,l){ b.addEventListener('click',function(){ known=+b.dataset.known; l.forEach(function(x){ x.setAttribute('aria-pressed',x===b); }); judge(); }); });

  /* ---- the screens: a laptop beside the words on a wide window, one screen at a time on a narrow one ---- */
  var tour=$('.cd8'), stage=$('.cd8-stage'), screen=$('.cd8-screen'), chapters=all('.cd8-step'), tabs=$('.cd8-tabs'), wide=matchMedia('(min-width:900px)'), layers={}, chosen=[], cur=-1, page=0, face=null, seen='';
  function nums(s){ return s.split(' ').map(Number); }
  function figure(i){ var f=all('figure',chapters[i]); return f.filter(function(x){ return x.dataset.v===chosen[i]; })[0]||f[0]; }
  function layer(f){
    var img=$('img',f), url=img.getAttribute('src'), L=layers[url]; if(L) return L;
    var d=el('div','cd8-shot'), pan=el('div','cd8-pan'), pic=new Image(); pic.alt=''; pic.decoding='async'; pic.src=url; screen.appendChild(d);
    L=layers[url]={d:d,pan:pan,pic:pic,w:+img.getAttribute('width'),h:+img.getAttribute('height'),card:'card' in f.dataset,spots:{},fresh:true};
    if(L.card){ d.classList.add('is-card'); d.appendChild(pic); } else { d.appendChild(pan); pan.appendChild(pic); }
    return L;
  }
  function frame(L,f){
    var W=face.w, H=face.h;
    if(L.card){ var k=Math.min((W-68)/L.w,(H-68)/L.h,.92), w=L.w*k, h=L.h*k; L.pic.style.cssText='width:'+w+'px;height:'+h+'px;left:'+(W-w)/2+'px;top:'+(H-h)/2+'px'; return; }
    var r=nums(f.dataset.r), base=W/L.w; L.pan.style.width=W+'px'; L.pan.style.height=L.h*base+'px';
    var s=Math.max(1,H/(L.h*base),Math.min(1/r[2],H/(r[3]*L.h*base))), x=Math.min(0,Math.max(W-W*s,-r[0]*W*s)), y=Math.min(0,Math.max(H-L.h*base*s,-r[1]*L.h*base*s));
    if(L.fresh&&!calm.matches){ // a new picture arrives from a step further back
      L.fresh=false; L.pan.style.transition='none'; L.pan.style.transform='translate('+Math.min(0,x*.86)+'px,'+Math.min(0,y*.9)+'px) scale('+Math.max(1,H/(L.h*base),s*.9)+')'; void L.pan.offsetWidth; L.pan.style.transition='';
    }
    L.pan.style.transform='translate('+x+'px,'+y+'px) scale('+s+')';
    var key=f.dataset.v, m=L.spots[key];
    if(!m){ // the veil has a window with soft corners around the part that is meant
      var q=nums(f.dataset.s), l=q[0]*100, t=q[1]*100, e=l+q[2]*100, o=t+q[3]*100, c=function(x,d,y,g){ return 'calc('+x+'% + '+d+'px) calc('+y+'% + '+g+'px)'; };
      m=L.spots[key]=el('b','cd8-spot'); m.style.clipPath='polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,'+[c(l,5,t,0),c(e,-5,t,0),c(e,-1.5,t,1.5),c(e,0,t,5),c(e,0,o,-5),c(e,-1.5,o,-1.5),c(e,-5,o,0),c(l,5,o,0),c(l,1.5,o,-1.5),c(l,0,o,-5),c(l,0,t,5),c(l,1.5,t,1.5),c(l,5,t,0)].join(',')+',0 0)';
      L.pan.appendChild(m); void m.offsetWidth;
    }
    for(var n in L.spots) L.spots[n].classList.toggle('is-on',n===key);
  }
  function turn(i){
    cur=i; var f=figure(i), L=layer(f);
    var on=function(){
      if(cur!==i||figure(i)!==f||!face) return;
      for(var u in layers){ var o=layers[u]; o.d.classList.toggle('is-on',o===L); if(o!==L){ for(var n in o.spots) o.spots[n].classList.remove('is-on'); o.fresh=true; } } frame(L,f);
    };
    if(L.pic.complete||!L.pic.decode) on(); else L.pic.decode().then(on,on);
    screen.setAttribute('aria-label',$('img',f).alt); chapters.forEach(function(s,k){ s.classList.toggle('is-on',k===i); });
    if(chapters[i+1]) layer(figure(i+1));
  }
  function follow(){
    if(!face) return; var r=tour.getBoundingClientRect(), best=0, i; if(r.bottom<-200||r.top>innerHeight+700) return;
    for(i=0;i<chapters.length;i++) if(chapters[i].getBoundingClientRect().top<innerHeight*.56) best=i;
    if(best!==cur) turn(best);
  }
  function show(i,go){                                        // the narrow window: one chapter, one picture
    page=i; chapters.forEach(function(s,k){ s.classList.toggle('is-on',k===i); all('figure',s).forEach(function(f){ f.classList.toggle('is-on',f===figure(k)); }); });
    all('button',tabs).forEach(function(b,k){ b.setAttribute('aria-pressed',k===i); }); if(go) anew(chapters[i]);
  }
  function lap(){
    if(!open) return; var w=wide.matches, key=(w?innerWidth+'x'+innerHeight:'n'); if(key===seen) return; seen=key;
    tour.classList.toggle('cd8-go',w); tour.classList.toggle('cd8-pages',!w); stage.hidden=!w; tabs.hidden=false; cur=-1; face=null;
    if(!w){ show(page); return; }
    var low=innerHeight<500, pad=low?14:24, W=Math.min(stage.clientWidth/1.036,(innerHeight-(low?92:150))*1.54+pad), H=(W-pad)/1.54;
    stage.style.setProperty('--lw',W+'px'); stage.style.setProperty('--sh',H+'px'); stage.style.setProperty('--lh',H+(low?25:42)+'px');
    face={w:screen.clientWidth,h:H}; follow();
  }
  chapters.forEach(function(s,i){
    var t=el('button','',s.dataset.t); t.type='button'; t.addEventListener('click',function(){ if(i!==page) show(i,true); }); tabs.appendChild(t);
    var note=$('.cd8-note[data-for]',s); if(note) note.setAttribute('data-off','');
    all('.cd8-picks button',s).forEach(function(b){ b.addEventListener('click',function(){
      chosen[i]=b.dataset.v; all('.cd8-picks button',s).forEach(function(o){ o.setAttribute('aria-pressed',o===b); }); if(note) note.toggleAttribute('data-off',note.dataset.for!==b.dataset.v);
      if(face) turn(i); else { show(i); anew(figure(i)); }
    }); });
  });
  addEventListener('resize',lap);

  /* ---- the questions ---- */
  var chat=$('.cd7-chat'), asks=[].slice.call(chat.children), qs=el('div','cd7-qbs'), qb=[];
  chat.setAttribute('aria-live','polite');
  function put(i,go){ asks.forEach(function(a,k){ a.classList.toggle('is-on',k===i); qb[k].setAttribute('aria-pressed',k===i); }); if(go) anew(asks[i]); }
  asks.forEach(function(a,i){ var b=el('button','',a.querySelector('dt').textContent); b.type='button'; b.addEventListener('click',function(){ put(i,true); }); qs.appendChild(b); qb.push(b); });
  $('.cd7-askw>div').appendChild(qs); put(0);

  if(window.ResizeObserver) new ResizeObserver(look).observe(box);
})();
