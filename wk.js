/* wk: the line that runs from job to job, and the four pictures it wakes.
   Without this file everything is there, finished and still. */
(function(){
  var calm=matchMedia('(prefers-reduced-motion: reduce)');
  if(calm.matches || !('IntersectionObserver' in window)) return;
  var root=document.getElementById('work'); if(!root) return;
  var NS='http://www.w3.org/2000/svg';
  function el(n,a,p){ var e=document.createElementNS(NS,n); for(var k in a) e.setAttribute(k,a[k]); p.appendChild(e); return e; }

  // the "by hand" state is laid over the finished picture and then taken away, mark by mark
  function tick(p,x1,y1,x2,y2,w){ el('line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:'#1F4E79','stroke-width':w},p); }
  var build={
    dial:function(svg){
      var g=el('g',{},svg);
      [198,164,130,96].forEach(function(r,ring){
        for(var i=0;i<60;i++){
          var a=(i*6-87)*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
          if(i%5===0) var h=el('g',{'class':'wk-lay',style:'transition-delay:'+((3-ring)*260+(55-i)*15)+'ms'},g);
          tick(h,240+(r-11)*c,240+(r-11)*s,240+(r+11)*c,240+(r+11)*s,3.4);
        }
      });
    },
    ruler:function(svg){
      var g=el('g',{},svg);
      for(var i=0;i<60;i++){ var x=36+i*8; if(i%5===0) var h=el('g',{'class':'wk-lay',style:'transition-delay:'+(55-i)*22+'ms'},g); tick(h,x,30,x,i%5?72:92,3); }
    },
    sheet:function(svg){
      var g=el('g',{},svg);
      for(var i=0;i<10;i++) el('rect',{x:(i?30:18)+i*48,y:30,width:i==9?64:i?48:60,height:306,fill:'#fff','class':'wk-lay',style:'transition-delay:'+(9-i)*110+'ms'},g),
        el('rect',{x:30+i*48,y:30,width:48,height:306,fill:'url(#wk-cell)','class':'wk-lay',style:'transition-delay:'+(9-i)*110+'ms'},g);
    },
    dots:function(svg){
      var ring={}, hr=el('g',{},svg);
      for(var r=0;r<13;r++) for(var c=0;c<16;c++){
        var k=Math.round(Math.hypot(c-7.5,r)); if(!ring[k]) ring[k]=el('g',{'class':'wk-ha',style:'transition-delay:'+k*70+'ms'},svg);
        el('circle',{cx:45+c*30,cy:45+r*30,r:7.5,'class':'wk-hr'},hr);
        el('circle',{cx:45+c*30,cy:45+r*30,r:7.5},ring[k]);
      }
    }
  };
  root.classList.add('wk-js');
  var see=document.querySelector('[data-wk-see]');
  if(see){ see.parentNode.classList.add('wk-js'); new IntersectionObserver(function(es,o){ if(es.some(function(e){ return e.isIntersecting; })){ see.classList.add('wk-on'); o.disconnect(); } },{threshold:.6}).observe(see); }
  var pics=[].slice.call(root.querySelectorAll('[data-wk-pic]'));
  pics.forEach(function(p){ p.querySelectorAll('.wk-num,.wk-unit:not(.wk-end),.wk-end-dot').forEach(function(t){ t.classList.add('wk-late'); }); build[p.dataset.wkPic](p.querySelector('svg')); });

  // the line: a window that opens downward (transform only), with the amber dot at its edge
  var lines=[].map.call(document.querySelectorAll('[data-wk-line]'),function(l){
    var d=l.dataset.wkLine.split(' ');
    return {el:l,clip:l.querySelector('.wk-clip'),svg:l.querySelector('svg'),dot:l.querySelector('.wk-dot'),pic:pics[+d[0]],a:+d[1],b:+d[2],p:-1};
  });
  var phone=matchMedia('(max-width:700px)');
  function xAt(l,y){ // where the curve M a,0 C a,55 b,45 b,100 is at height y (0..1)
    if(phone.matches) return 50;
    var lo=0,hi=1,t=.5; for(var i=0;i<16;i++){ t=(lo+hi)/2; var u=1-t, yy=3*u*u*t*.55+3*u*t*t*.45+t*t*t; if(yy<y) lo=t; else hi=t; }
    return l.a+(l.b-l.a)*(3*(1-t)*t*t+t*t*t);
  }
  var queued=false, force=false;
  function draw(){
    queued=false; var f=force; force=false;
    var edge=innerHeight*.7;
    var rects=lines.map(function(l){ return l.el.getBoundingClientRect(); });
    lines.forEach(function(l,i){
      var r=rects[i], p=r.height?Math.max(l.p,0,Math.min(1,(edge-r.top)/r.height)):0; // never undone
      if(calm.matches) p=1;
      if(p===l.p&&!f) return; l.p=p;
      l.clip.style.transform='translateY('+(p-1)*100+'%)';
      l.svg.style.transform='translateY('+(1-p)*100+'%)';
      l.dot.style.transform='translate('+(xAt(l,p)/100*r.width)+'px,'+(p*r.height)+'px)';
      l.dot.style.opacity=p>0&&p<1?1:0;
      if(p>=1&&l.pic) l.pic.classList.add('wk-on');
    });
  }
  function ask(){ if(!queued){ queued=true; requestAnimationFrame(draw); } }
  addEventListener('scroll',ask,{passive:true}); addEventListener('resize',function(){ force=true; ask(); });
  calm.addEventListener('change',function(){ if(calm.matches&&see) see.classList.add('wk-on'); ask(); });
  draw();
})();

/* ==== CanUEven ==== */
(function(){
  var root=document.getElementById('canueven');if(!root)return;
  var $=function(s){return root.querySelector(s)},$$=function(s){return [].slice.call(root.querySelectorAll(s))};
  var calm=matchMedia('(prefers-reduced-motion:reduce)');
  var glasses=$('.wk-cue-glasses'),live=$('[role=status]'),line=$('.wk-cue-line'),pulse=$('.wk-cue-line i'),
      clock=$('[data-clock]'),bar=$('[data-bar]'),count=$('[data-count]'),buttons=$$('[data-say]');
  var dayLabel=glasses.getAttribute('aria-label'),tick=0,step=0,wait=0,active='day';
  var says={
    day:'Back to the day. 9:12 AM. Next 10:30 AM, Call the plumber.',
    timer:'Timer set for ten minutes.',
    push:'Push-Ups counter. 12 today.',
    list:'Shopping list: milk, eggs.'
  };

  function startTimer(){
    var end=Date.now()+600000;
    function paint(){
      var s=Math.max(0,Math.ceil((end-Date.now())/1000));
      clock.firstChild.data=Math.floor(s/60);clock.lastChild.data=('0'+s%60).slice(-2);
      bar.style.transform='scaleX('+s/600+')';
      if(!s)clearInterval(tick);
    }
    paint();tick=setInterval(paint,250);
  }
  function startCount(){
    if(calm.matches){count.textContent=12;return}
    var n=0;count.textContent=0;
    step=setInterval(function(){count.textContent=++n;if(n>=12)clearInterval(step)},85);
  }
  function show(name){
    clearInterval(tick);clearInterval(step);
    if(name==='timer')startTimer();
    if(name==='push')startCount();
    $$('.wk-cue-view').forEach(function(v){v.classList.toggle('wk-cue-on',v.dataset.view===name)});
  }
  function ask(name){
    active=name;clearTimeout(wait);
    buttons.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.say===name))});
    live.textContent=says[name];
    glasses.setAttribute('aria-label',name==='day'?dayLabel:'A drawing of glasses. '+says[name]);
    if(calm.matches||!pulse.animate||name==='day'){show(name);return}
    /* what was said runs down the line, into the glasses */
    pulse.animate([{transform:'translateY(-100%)',opacity:1},{transform:'translateY(100%)',opacity:1}],{duration:520,easing:'cubic-bezier(.45,0,.7,1)'});
    wait=setTimeout(show,300,name);
  }
  buttons.forEach(function(b){b.addEventListener('click',function(){
    ask(active===b.dataset.say?'day':b.dataset.say);
    var strip=b.parentNode;
    if(strip.scrollWidth>strip.clientWidth+1)strip.scrollTo({left:b.offsetLeft-strip.offsetLeft-20,behavior:calm.matches?'auto':'smooth'});
  })});
  buttons.forEach(function(b){b.addEventListener('focus',function(){var s=b.parentNode;if(b.matches(':focus-visible')&&s.scrollWidth>s.clientWidth+1)s.scrollTo({left:b.offsetLeft-s.offsetLeft-20})})});
  $('.wk-cue-says').hidden=false;

  /* entrance, once: the line comes down, splits, draws the glasses, and they become real */
  if(calm.matches||!line.animate||!('IntersectionObserver' in window))return;
  root.classList.add('wk-cue-wait');
  var NS='<svg viewBox="0 0 1100 352"><g fill="none" stroke="#1F4E79" stroke-width="2.5"><use href="#wk-cue-lens" vector-effect="non-scaling-stroke"/><use href="#wk-cue-lens" transform="matrix(-1 0 0 1 1100 0)"/><use href="#wk-cue-bridge"/></g></svg>';
  /* fixed window: x, y, width, height, side it opens from, delay, duration.
     Inside it a clip slides in while the drawing moves the other way, so the line seems to be drawn. */
  var parts=[
    [825,0,285,150,-1,160,330],[-10,0,835,150,1,160,700],
    [825,150,285,202,1,450,340],[550,150,275,202,-1,430,360],[-10,150,560,202,1,500,480]
  ];
  function play(){
    var u=function(n){return 'calc(var(--u)*'+n+')'},done=[];
    var wins=parts.map(function(p){
      var w=document.createElement('div');w.className='wk-cue-win';w.setAttribute('aria-hidden','true');w.innerHTML='<div>'+NS+'</div>';
      w.style.cssText='left:'+u(p[0])+';top:'+u(p[1])+';width:'+u(p[2])+';height:'+u(p[3]);
      var m=w.firstChild,s=m.firstChild;s.style.left=u(-p[0]);s.style.top=u(-p[1]);
      glasses.appendChild(w);
      var px=w.offsetWidth*p[4],o={duration:p[6],delay:p[5],easing:'cubic-bezier(.35,.1,.3,1)',fill:'both'};
      m.animate([{transform:'translateX('+px+'px)'},{transform:'none'}],o);
      s.animate([{transform:'translateX('+-px+'px)'},{transform:'none'}],o);
      return w;
    });
    line.animate([{transform:'scaleY(0)'},{transform:'none'}],{duration:240,easing:'cubic-bezier(.4,0,.7,1)',fill:'backwards'});
    $('.wk-cue-art').animate([{opacity:0},{opacity:1}],{duration:600,delay:750,easing:'ease-out',fill:'backwards'});
    $('.wk-cue-show').animate([{opacity:0},{opacity:1}],{duration:500,delay:1050,easing:'ease-out',fill:'backwards'})
      .onfinish=function(){wins.forEach(function(w){w.remove()})};
    root.classList.remove('wk-cue-wait');
  }
  var io=new IntersectionObserver(function(es){
    if(es.some(function(e){return e.isIntersecting})){io.disconnect();calm.matches?root.classList.remove('wk-cue-wait'):play()}
  },{threshold:.25});
  io.observe(glasses);
  calm.addEventListener('change',function(){if(calm.matches){io.disconnect();root.classList.remove('wk-cue-wait');root.getAnimations({subtree:true}).forEach(function(a){a.finish()})}});
})();
