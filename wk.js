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
          if(i%5===0) var h=el('g',{'class':'wk-lay',style:'transition-delay:'+((3-ring)*100+(55-i)*6)+'ms'},g);
          tick(h,240+(r-11)*c,240+(r-11)*s,240+(r+11)*c,240+(r+11)*s,3.4);
        }
      });
    },
    ruler:function(svg){
      var g=el('g',{},svg);
      for(var i=0;i<60;i++){ var x=36+i*8; if(i%5===0) var h=el('g',{'class':'wk-lay',style:'transition-delay:'+(55-i)*10+'ms'},g); tick(h,x,30,x,i%5?72:92,3); }
    },
    sheet:function(svg){
      var g=el('g',{},svg);
      for(var i=0;i<10;i++) el('rect',{x:(i?30:18)+i*48,y:30,width:i==9?64:i?48:60,height:306,fill:'#fff','class':'wk-lay',style:'transition-delay:'+(9-i)*48+'ms'},g),
        el('rect',{x:30+i*48,y:30,width:48,height:306,fill:'url(#wk-cell)','class':'wk-lay',style:'transition-delay:'+(9-i)*48+'ms'},g);
    },
    dots:function(svg){
      var ring={}, hr=el('g',{},svg);
      for(var r=0;r<13;r++) for(var c=0;c<16;c++){
        var k=Math.round(Math.hypot(c-7.5,r)); if(!ring[k]) ring[k]=el('g',{'class':'wk-ha',style:'transition-delay:'+k*36+'ms'},svg);
        el('circle',{cx:45+c*30,cy:45+r*30,r:7.5,'class':'wk-hr'},hr);
        el('circle',{cx:45+c*30,cy:45+r*30,r:7.5},ring[k]);
      }
    }
  };
  root.classList.add('wk-js');
  var pics=[].slice.call(root.querySelectorAll('[data-wk-pic]'));
  pics.forEach(function(p){ p.querySelectorAll('.wk-end-dot').forEach(function(t){ t.classList.add('wk-late'); }); build[p.dataset.wkPic](p.querySelector('svg')); });

  // the line: a window that opens downward (transform only), with the amber dot at its edge
  var lines=[].map.call(document.querySelectorAll('[data-wk-line]'),function(l){
    var d=l.dataset.wkLine.split(' '); l.classList.add('wk-run');
    return {el:l,clip:l.querySelector('.wk-clip'),svg:l.querySelector('svg'),dot:l.querySelector('.wk-dot'),pic:pics[+d[0]],a:+d[1],b:+d[2],p:-1};
  });
  var phone=matchMedia('(max-width:820px)');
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
      l.dot.style.opacity=p>0&&p<1?1:0; l.el.classList.toggle('wk-there',p>=1);
      if(p>=1&&l.pic) l.pic.classList.add('wk-on');
    });
  }
  function ask(){ if(!queued){ queued=true; requestAnimationFrame(draw); } }
  addEventListener('scroll',ask,{passive:true}); addEventListener('resize',function(){ force=true; ask(); });
  calm.addEventListener('change',ask);
  draw();
})();
