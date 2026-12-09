/* Motion: page transitions, scroll reveals, the stone trail, smooth scroll,
   magnetic buttons, stone-chip bursts, cloud parallax. One easing family:
   heavy things land (spring), light things glide (expo-out). */
(function(){
'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
// weak device: few cores / little memory / data saver. Same look, cheaper paths.
const nav=navigator,lite=(nav.hardwareConcurrency||8)<=4||(nav.deviceMemory||8)<=3||!!(nav.connection&&nav.connection.saveData);
if(lite)document.documentElement.classList.add('lite');
const M={reduce,lite};window.Motion=M;

/* ---------- smooth scroll (desktop mouse only) ---------- */
function initLenis(){
  if(reduce||!fine||!window.Lenis||M.lenis)return;
  M.lenis=new Lenis({duration:1.05,easing:t=>1-Math.pow(1-t,4),smoothWheel:true});
  const raf=t=>{M.lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf);
}
window.__lenisLoaded=initLenis;
M.top=()=>{if(M.lenis)M.lenis.scrollTo(0,{immediate:true,force:true});window.scrollTo(0,0)};
M.scrollTo=el=>{if(M.lenis)M.lenis.scrollTo(el,{offset:-90,duration:1.2});else el.scrollIntoView({behavior:reduce?'auto':'smooth'})};

/* ---------- page transition: old page lifts away while the new one settles ---------- */
M.leave=function(main){
  if(reduce||!main.firstElementChild)return;
  const r=main.getBoundingClientRect();
  if(r.bottom<0||r.top>innerHeight)return;
  const g=main.cloneNode(true);
  g.removeAttribute('id');g.className='pg-ghost';g.setAttribute('aria-hidden','true');g.inert=true;
  $$('[id],canvas,iframe',g).forEach(e=>{if(e.tagName==='CANVAS'||e.tagName==='IFRAME')e.remove();else e.removeAttribute('id')});
  Object.assign(g.style,{top:r.top+'px',left:r.left+'px',width:r.width+'px'});
  document.body.appendChild(g);
  g.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-18px) scale(.985)'}],{duration:200,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).finished.then(()=>g.remove(),()=>g.remove());
};

/* ---------- reveals ---------- */
const AUTO=[
 ['up','.path-head>*,.unit-info,.exam-band,.theory section>h2,.theory .block,.theory section>p,.videos .video,.faq details,.lesson-end,.lesson-top>*:not(h1),.page-head p,.panel,.gloss>div,.filters,.vt,.foot .wrap,.kpi,.hero .lead,.hero .sub,.hero .cta,.result>*:not(h1),.two>div>.faq,.next-link'],
 ['step','.step'],
 ['h','h1,.path-head h2,.page h2']
];
function split(h){
  if(h.dataset.split||h.children.length)return;h.dataset.split=1;
  const words=h.textContent.trim().split(/\s+/);
  h.setAttribute('aria-label',h.textContent.trim());
  h.innerHTML=words.map((w,i)=>`<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ');
}
let io=null;
function reveal(el,i){
  el.style.setProperty('--d',Math.min(i,7)*70+'ms');
  el.classList.add('in');
  if(el.classList.contains('unit-info')){const t=el.parentElement.querySelector('.trail');t&&t.classList.add('in')}
  $$('[data-count]',el).forEach(count);
}
M.enter=function(root){
  AUTO.forEach(([k,sel])=>$$(sel,root).forEach(el=>{if(el.dataset.rv)return;el.dataset.rv=k;if(k==='h')split(el)}));
  // children inside blocks cascade on their own
  $$('.exs,.tbl tbody,.dialog,.bars,.steps-list,.opts,.faq',root).forEach(p=>[...p.children].forEach((c,i)=>c.style.setProperty('--i',i)));
  const els=$$('[data-rv]:not(.in)',root);
  if(reduce){els.forEach(e=>{e.classList.add('in');$$('[data-count]',e).forEach(count)});return}
  if(!io)io=new IntersectionObserver(es=>{
    const vis=es.filter(e=>e.isIntersecting).map(e=>e.target).sort((a,b)=>a.compareDocumentPosition(b)&4?-1:1);
    vis.forEach((el,i)=>{io.unobserve(el);reveal(el,i)});
  },{rootMargin:'0px 0px -8% 0px',threshold:.01});
  els.forEach(e=>io.observe(e));
  trails(root);
};

/* ---------- count up ---------- */
function count(el){
  if(el.dataset.done)return;el.dataset.done=1;
  const to=+el.dataset.count,suf=el.dataset.suf||'';
  if(reduce||!to){el.textContent=to+suf;return}
  const t0=performance.now(),dur=1100+Math.min(to,100)*6;
  (function tick(t){const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,4);el.textContent=Math.round(to*e)+suf;if(k<1)requestAnimationFrame(tick)})(t0);
}

/* ---------- the trail between stones ---------- */
function trails(root){
  const lists=$$('.stones',root);if(!lists.length)return;
  const draw=()=>lists.forEach(ol=>{
    if(!document.contains(ol))return;
    const pts=$$('.peb',ol).map(p=>{const s=p.closest('.step');const x=parseFloat(getComputedStyle(s).getPropertyValue('--x'))||0;
      return [s.offsetLeft+p.offsetLeft+x+p.offsetWidth/2, s.offsetTop+p.offsetTop+p.offsetHeight*.62]});
    if(pts.length<2)return;
    let d=`M${pts[0][0]} ${pts[0][1]}`;
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],my=(a[1]+b[1])/2;d+=` C${a[0]} ${my} ${b[0]} ${my} ${b[0]} ${b[1]}`}
    let svg=$('.trail',ol);
    const w=ol.offsetWidth,h=ol.offsetHeight,id='tm'+Math.random().toString(36).slice(2,7);
    const inn=(svg&&svg.classList.contains('in'))||!!ol.closest('.unit')?.querySelector('.unit-info.in');
    if(svg)svg.remove();
    ol.insertAdjacentHTML('afterbegin',`<svg class="trail${inn?' in':''}" aria-hidden="true" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><mask id="${id}"><path d="${d}" pathLength="1" class="mk"/></mask></defs><path d="${d}" class="dots" mask="url(#${id})"/></svg>`);
  });
  requestAnimationFrame(draw);
  clearTimeout(M._tr);
  M._trOnResize=()=>{clearTimeout(M._tr);M._tr=setTimeout(draw,160)};
}
addEventListener('resize',()=>M._trOnResize&&M._trOnResize());

/* ---------- stone chips: small fragments that fly out and fall ---------- */
const greys=['#5d6061','#7a7d7c','#939694','#a9aca9','#4a4d4f'];
M.chips=function(x,y,n,scale,spread){
  if(reduce)return;scale=scale||1;spread=spread||1;
  for(let i=0;i<n;i++){
    const s=document.createElement('i');s.className='chip-frag';
    const sz=(3+Math.random()*6)*scale;
    const pts=Array.from({length:5},(_,k)=>{const a=k/5*Math.PI*2+Math.random()*.6,r=35+Math.random()*15;return `${50+Math.cos(a)*r}% ${50+Math.sin(a)*r}%`}).join(',');
    Object.assign(s.style,{left:x+'px',top:y+'px',width:sz+'px',height:sz*(.7+Math.random()*.5)+'px',background:greys[i%greys.length],clipPath:`polygon(${pts})`});
    document.body.appendChild(s);
    const a=-Math.PI/2+(Math.random()-.5)*Math.PI*1.3,v=(28+Math.random()*46)*spread*scale,dx=Math.cos(a)*v,dy=Math.sin(a)*v,r=(Math.random()-.5)*540;
    s.animate([{transform:'translate(-50%,-50%) rotate(0)',opacity:1},{transform:`translate(calc(-50% + ${dx*.7}px),calc(-50% + ${dy}px)) rotate(${r*.5}deg)`,opacity:1,offset:.45},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy+60*spread}px)) rotate(${r}deg)`,opacity:0}],
      {duration:620+Math.random()*380,easing:'cubic-bezier(.25,.6,.45,1)'}).finished.then(()=>s.remove(),()=>s.remove());
  }
};
M.burstFrom=function(el,n,spread){if(!el)return;const r=el.getBoundingClientRect();M.chips(r.left+r.width/2,r.top+r.height/2,n,1.3,spread||2)};

/* ---------- magnetic buttons (mouse) ---------- */
if(fine&&!reduce){
  let cur=null;
  addEventListener('pointermove',e=>{
    const b=e.target.closest&&e.target.closest('.btn.primary,.btn.soft,.big-play,.nav a');
    if(cur&&cur!==b){cur.style.translate='';cur=null}
    if(!b)return;cur=b;
    const r=b.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
    b.style.translate=`${(dx*.14).toFixed(1)}px ${(dy*.22).toFixed(1)}px`;
  },{passive:true});
}

/* ---------- nav indicator ---------- */
M.nav=function(){
  const nav=$('.nav'),ind=$('.nav-ind');if(!nav||!ind)return;
  const a=$('a[aria-current=page]',nav);
  if(!a){ind.style.opacity=0;return}
  const first=!ind.dataset.on;ind.dataset.on=1;
  if(first)ind.style.transition='none';
  ind.style.width=a.offsetWidth+'px';ind.style.transform=`translateX(${a.offsetLeft}px)`;ind.style.opacity=1;
  if(first){void ind.offsetWidth;ind.style.transition=''}
};
addEventListener('resize',()=>M.nav());

/* ---------- scroll-linked: progress line + clouds ---------- */
let ticking=false;
function onScroll(){
  if(ticking)return;ticking=true;
  requestAnimationFrame(()=>{ticking=false;
    const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
    if(!reduce){if(!M.cl)M.cl=$$('.skybg .cl');if(M.cl[0])M.cl[0].style.transform=`translate3d(0,${(-y*.05).toFixed(1)}px,0)`;if(M.cl[1])M.cl[1].style.transform=`translate3d(0,${(-y*.11).toFixed(1)}px,0) scale(-1.2,1.2)`}
    const p=$('.sprog');if(p)p.style.transform=`scaleX(${h>40?Math.min(1,y/h):0})`;
    const bar=$('.bar');if(bar)bar.classList.toggle('scrolled',y>8);
  });
}
addEventListener('scroll',onScroll,{passive:true});
M.onScroll=onScroll;

/* ---------- press feedback for touch: tiny squash on stones ---------- */
document.addEventListener('pointerdown',e=>{
  const p=e.target.closest&&e.target.closest('.step a');
  if(p&&!reduce){const s=$('.peb',p);s&&s.animate([{scale:'1'},{scale:'.92 .86'},{scale:'1.04 1.02'},{scale:'1'}],{duration:420,easing:'cubic-bezier(.3,.7,.4,1)'})}
},{passive:true});

if(document.readyState!=='loading')initLenis();else document.addEventListener('DOMContentLoaded',initLenis);
})();
