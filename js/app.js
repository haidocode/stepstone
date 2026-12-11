(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const strip=s=>String(s).replace(/<[^>]+>/g,'');
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const main=$('#main');

/* ---------- icons ---------- */
const I={
 path:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3.5 19.5c0-1.6 1.6-2.6 3.6-2.6s3.4 1 3.4 2.4-1.5 2.2-3.5 2.2-3.5-.6-3.5-2z"/><path d="M9.5 11.8c0-1.4 1.5-2.3 3.3-2.3s3.2.9 3.2 2.2-1.4 2-3.2 2-3.3-.6-3.3-1.9z"/><path d="M14.5 4.6c0-1.2 1.3-2 2.9-2s2.9.8 2.9 1.9-1.2 1.8-2.9 1.8-2.9-.5-2.9-1.7z"/></svg>',
 verbs:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5h6.5M4 12h6.5M4 18.5h6.5M14 5.5h6M14 12h6M14 18.5h6"/></svg>',
 exam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5.5"/><path d="M8.6 13.4 7 21l5-2.6 5 2.6-1.6-7.6"/><path d="m10 9 1.4 1.4L14.2 7.6"/></svg>',
 help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9.2"/><path d="M9.4 9.3a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.3-2.6 3.9M12 17.3v.2"/></svg>',
 spk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10-6.8a1 1 0 0 0 0-1.6l-10-6.8C8.9 3.9 8 4.4 8 5.2z"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>',
 close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 ok:'<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="17" cy="17" r="15" stroke-width="2" opacity=".4"/><path d="m10.5 17.5 4.5 4.5 9-10"/></svg>',
 no:'<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="17" cy="17" r="15" stroke-width="2" opacity=".4"/><path d="M12 12l10 10M22 12 12 22"/></svg>',
 streak:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9 15 2 2 4-4"/></svg>',
 clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5.5 12.5 4 4 9-9.5"/></svg>',
 copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
 slow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16c0-4 3.5-7.5 8-7.5s7.5 3 7.5 6.5H3z"/><path d="M18.5 15H21M6 16v2.5M15 16v2.5"/></svg>',
 c:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>',
 w:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
 t:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h8M8 4v2c0 4-2 7-4.5 8.5M6 10c1 2 3 3.5 5.5 4"/><path d="m12.5 20 3.5-9 3.5 9M13.8 17h4.4"/></svg>',
 o:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="5" width="7" height="5" rx="1.6"/><rect x="13.5" y="5" width="7" height="5" rx="1.6"/><rect x="3.5" y="14" width="17" height="5" rx="1.6"/></svg>',
 m:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6" cy="7" r="2.5"/><circle cx="18" cy="17" r="2.5"/><circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="7" r="2.5"/><path d="M8.5 7.5 15.5 16M8.5 16.5l7-9"/></svg>',
 l:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.5" height="6" rx="1.8"/><rect x="16.5" y="14" width="4.5" height="6" rx="1.8"/></svg>'
};
const KIND={c:'Elige la respuesta correcta',w:'Escribe la palabra que falta',t:'Traduce al inglés',o:'Ordena la frase',m:'Une cada palabra con su pareja',l:'Escucha y escribe'};

/* ---------- data ---------- */
const LESSONS=[];
COURSE.forEach((u,ui)=>u.lessons.forEach(l=>{l.unit=u;l.ui=ui;l.n=LESSONS.length+1;LESSONS.push(l)}));
const byId=id=>LESSONS.find(l=>l.id===id);

/* ---------- storage ---------- */
const KEY='stepstone-v1';
let S={done:{},days:[],exam:0,name:''};
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const today=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function streak(){
  const set=new Set(S.days);let d=new Date(),n=0;
  if(!set.has(today(d)))d.setDate(d.getDate()-1);
  while(set.has(today(d))){n++;d.setDate(d.getDate()-1)}
  return n;
}
const doneCount=()=>LESSONS.filter(l=>S.done[l.id]).length;
const polish=()=>LESSONS.reduce((a,l)=>a+(S.done[l.id]?S.done[l.id].best:0),0)/LESSONS.length;
const nextLesson=()=>LESSONS.find(l=>!S.done[l.id])||null;

/* ---------- answer checking ---------- */
function norm(s){
  s=String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()
   .replace(/[’‘´`]/g,"'").replace(/e-mail/g,'email').replace(/a\.m\./g,'am').replace(/p\.m\./g,'pm').replace(/€/g,' euros ')
   .replace(/[.,!?¿¡;:"()]/g,' ').replace(/-/g,' ');
  s=' '+s.replace(/\s+/g,' ').trim()+' ';
  s=s.replace(/ won't /g,' will not ').replace(/ can't /g,' cannot ').replace(/ can not /g,' cannot ').replace(/n't /g,' not ')
   .replace(/'m /g,' am ').replace(/'re /g,' are ').replace(/'ll /g,' will ').replace(/'ve /g,' have ').replace(/'d /g,' would ')
   .replace(/ (it|he|she|that|what|there|here|who|where|how|this)'s /g,' $1 is ').replace(/ gonna /g,' going to ');
  return s.replace(/\s+/g,' ').trim();
}
const alnum=s=>String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');

/* ---------- speech ---------- */
let voice=null;
function pickVoice(){try{const v=speechSynthesis.getVoices();voice=v.find(x=>/en-GB/i.test(x.lang)&&/Google|Natural|Serena|Kate|Daniel|Libby|Sonia|Martha/i.test(x.name))||v.find(x=>/en-GB/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))||null}catch(e){}}
if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
function say(text,rate,btn){
  if(!('speechSynthesis' in window)){toast('Tu navegador no tiene voz. Prueba con Chrome o Safari.');return}
  try{
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(strip(text));u.lang='en-GB';if(voice)u.voice=voice;u.rate=rate||.92;
    if(btn){$$('.playing').forEach(b=>b.classList.remove('playing'));btn.classList.add('playing');u.onend=u.onerror=()=>btn.classList.remove('playing')}
    speechSynthesis.speak(u);
  }catch(e){}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)say(b.dataset.say,+b.dataset.rate||0,b)});

function toast(t){const el=document.createElement('div');el.className='toast';el.setAttribute('role','status');el.textContent=t;document.body.appendChild(el);setTimeout(()=>el.remove(),2700)}

/* ---------- chrome ---------- */
function chrome(view){
  $$('[data-nav]').forEach(a=>{if(a.dataset.nav===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  const s=streak(),hot=S.days.includes(today());
  window.Motion&&Motion.nav();
  $('#stats').innerHTML=`<span class="pill${hot?' hot':''}" title="Días seguidos practicando">${I.streak}${s}<span class="sr"> días seguidos</span></span><span class="pill" title="Lecciones completadas">${doneCount()}/${LESSONS.length}<span class="sr"> lecciones</span></span>`;
}
const MO=window.Motion||{leave(){},enter(){},top(){scrollTo(0,0)},chips(){},burstFrom(){}};
function show(html,view,focus){
  MO.leave(main);
  document.body.classList.toggle('focus',!!focus);
  if(window.Stone&&Stone.stop&&view!=='home')Stone.stop();
  main.innerHTML=html;main.classList.remove('enter');void main.offsetWidth;main.classList.add('enter');
  chrome(view);MO.top();MO.enter(main);
}
const footer=()=>`<footer class="foot"><div class="wrap"><span>Stepstone. Inglés desde cero para 1º de Gestión Administrativa.</span><span>Los vídeos son de sus autores en YouTube.</span></div></footer>`;

/* ---------- home ---------- */
function home(){
  const nx=nextLesson(),dc=doneCount(),p=polish(),first=!home.seen;home.seen=true;
  const cta=nx?(dc?`Continuar con «${nx.t}»`:'Empezar la lección 1'):'Repasar desde el principio';
  const ctaHref='#l-'+(nx||LESSONS[0]).id;
  let h=`<section class="hero${first?' hero-in':''}"><div class="wrap">
  <div>
    <p class="lead">Inglés para 1º de Gestión Administrativa</p>
    <h1>Inglés desde cero, piedra a piedra.</h1>
    <p class="sub">${LESSONS.length} lecciones cortas: la teoría explicada en español, ejemplos en inglés que puedes escuchar y práctica en la que escribes de verdad. Cada lección pule un poco tu piedra.</p>
    <div class="cta"><a class="btn primary" href="${ctaHref}">${esc(cta)}</a><a class="btn ghost" href="#ayuda">Cómo funciona</a></div>
    <div class="kpis">
      <div class="kpi"><b data-count="${streak()}">0</b><span>${streak()===1?'día seguido':'días seguidos'}</span></div>
      <div class="kpi"><b><span data-count="${dc}">0</span><small style="font-size:.55em;color:var(--ink2)">/${LESSONS.length}</small></b><span>lecciones hechas</span></div>
      <div class="kpi"><b data-count="${Math.round(p*100)}" data-suf=" %">0 %</b><span>piedra pulida</span></div>
    </div>
  </div>
  <div class="stone-stage" id="stage"><span class="stone-wait" aria-hidden="true">${pebble(0,false,false)}</span><p class="stone-cap">Tu piedra está pulida al <b>${Math.round(p*100)} %</b>. Arrástrala para girarla.</p></div>
  </div></section>
  <section class="path" id="camino"><div class="wrap">
  <div class="path-head"><h2>El camino</h2><p>Seis unidades, de las letras a tus primeras llamadas en inglés. Sigue el orden o salta a la lección que necesites.</p></div>`;
  COURSE.forEach((u,ui)=>{
    const ls=u.lessons,d=ls.filter(l=>S.done[l.id]).length;
    h+=`<div class="unit"><div class="unit-info"><p class="unit-no">Unidad ${ui+1}</p><h3>${u.t}</h3><p>${u.d}</p><div class="unit-bar"><i style="--v:${d/ls.length}"></i></div><p class="unit-count">${d} de ${ls.length} lecciones</p></div><ol class="stones">`;
    ls.forEach((l,i)=>{
      const dn=S.done[l.id],cur=nx===l;
      const meta=dn?`<span class="tag sage">${I.check.replace('viewBox','width="16" height="16" viewBox')} ${Math.round(dn.best*100)} %</span>`:cur?'<span class="tag sky">Siguiente</span>':`<span class="min">${l.min} min</span>`;
      h+=`<li class="step" style="--x:${(Math.sin((l.n)*1.25)*34).toFixed(0)}px"><a href="#l-${l.id}">${pebble(l.n,!!dn,cur)}<span><span class="tt">${l.t}</span><br><span class="es">${l.es}</span></span><span class="meta">${meta}</span></a></li>`;
    });
    h+='</ol></div>';
  });
  h+=`<div class="exam-band">${pebble(99,S.exam>=.7,false)}<div><h3>Examen final</h3><p>Treinta preguntas de todo el curso. Con un 70 % consigues tu diploma de Stepstone.</p></div><a class="btn primary" href="#examen">${S.exam>=.7?'Ver mi diploma':'Ir al examen'}</a></div></div></section>`+footer();
  show(h,'home');
  mountStone(p,first);
}
function mountStone(p,first){
  const stage=$('#stage');if(!stage)return;
  if(window.THREE&&THREE.GLTFLoader&&window.Stone)Stone.attach(stage,p,first);
  else{window.__threeLoaded=()=>{const s=$('#stage');if(s)Stone.attach(s,polish(),true)};
    setTimeout(()=>{const s=$('#stage');if(s&&!window.THREE&&!s.querySelector('.stone-fallback')){s.insertAdjacentHTML('afterbegin','<div class="stone-fallback">'+pebble(0,p>.5,false)+'</div>');s.classList.add('loaded')}},6000)}
}

/* ---------- lesson ---------- */
const spk=(t,es)=>`<button class="spk" data-say="${esc(strip(t))}" aria-label="Escuchar en inglés">${I.spk}</button>`;
function block(b){
  if(b.p)return `<p>${b.p}</p>`;
  if(b.key)return `<div class="note key block">${b.key}</div>`;
  if(b.tip)return `<div class="note tip block">${b.tip}</div>`;
  if(b.note)return `<p class="small-note">${b.note}</p>`;
  if(b.table)return `<div class="tbl block"><table>${b.head?'<thead><tr>'+b.head.map(x=>`<th scope="col">${x}</th>`).join('')+'</tr></thead>':''}<tbody>${b.table.map(r=>'<tr>'+r.map(c=>`<td>${c}</td>`).join('')+'</tr>').join('')}</tbody></table></div>`;
  if(b.ex)return `<ul class="exs block">${b.ex.map(x=>`<li>${spk(x[2]||x[0])}<div><div class="en">${x[0]}</div><div class="es">${x[1]}</div></div></li>`).join('')}</ul>`;
  if(b.bars)return `<div class="bars block">${b.bars.map(x=>`<div class="row"><div class="w"><b>${x[0]}</b><span>${x[1]}</span></div><div class="track"><i style="width:${Math.max(x[2],2)}%"></i></div><div class="pc">${x[2]} %</div></div>`).join('')}</div>`;
  if(b.dialog){const a=b.dialog[0][0];return `<div class="dialog block">${b.dialog.map(x=>`<div class="line-d ${x[0]===a?'a':'b'}"><span class="who" aria-hidden="true">${x[0]}</span><div class="bubble"><div><div class="en" style="font-weight:600">${x[1]}</div><div class="es" style="color:var(--ink2);font-size:15px">${x[2]}</div></div>${spk(x[3]||x[1])}</div></div>`).join('')}</div>`}
  if(b.mail){const [s,...body]=b.mail;return `<div class="mail block"><div class="subj"><span>${esc(s)}</span><button class="btn ghost" data-copy style="min-height:40px;padding:0 12px;font-size:15px">${I.copy} Copiar</button></div><div class="body">${body.map(x=>`<p>${esc(x)}</p>`).join('')}</div></div>`}
  return '';
}
function lesson(id){
  const l=byId(id);if(!l)return home();
  const dn=S.done[l.id],nxt=LESSONS[l.n];
  let h=`<div class="narrow lesson-top">
   <a class="crumb" href="#inicio">${I.back} El camino</a>
   <p class="unitname">Unidad ${l.ui+1}: ${l.unit.t}</p>
   <h1>${l.t}</h1><p class="es">${l.es}</p>
   <div class="tags"><span class="tag stone">Lección ${l.n} de ${LESSONS.length}</span><span class="tag stone">${I.clock.replace('viewBox','width="16" height="16" viewBox')} ${l.min} min</span><span class="tag stone">${l.ex.length} ejercicios</span>${dn?`<span class="tag sage">Completada: ${Math.round(dn.best*100)} %</span>`:''}</div>
   <p class="intro">${l.intro}</p>
   <nav class="seg" aria-label="Partes de la lección"><a href="#l-${l.id}" aria-current="page">Teoría</a><a href="#p-${l.id}">Práctica</a></nav>
  </div>
  <article class="narrow theory">
   <section><h2>Cómo funciona</h2>${l.theory.map(block).join('')}</section>
   <section><h2>Vídeo de apoyo</h2><p style="color:var(--ink2);margin-bottom:16px">La misma idea explicada por otro profesor. ${l.video.length>1?'Elige el que prefieras.':''}</p><div class="videos">${l.video.map(v=>`<div class="video"><button class="yt" data-yt="${v[0]}" aria-label="Reproducir vídeo: ${esc(v[1])}"><img src="https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg" alt="" loading="lazy"><span class="play"><span>${I.play}</span></span></button><div class="cap"><b>${esc(v[1])}</b><span>${esc(v[2])}</span></div></div>`).join('')}</div></section>
   <section><h2>Dudas frecuentes</h2><div class="faq">${l.faq.map(f=>`<details><summary>${f[0]}</summary><div class="ans">${f[1]}</div></details>`).join('')}</div></section>
   <div class="lesson-end"><div><h3>¿Lista la teoría?</h3><p>${l.ex.length} ejercicios. Los fallos se repiten al final.</p></div><a class="btn primary" href="#p-${l.id}">Empezar la práctica</a></div>
   ${nxt?`<p class="next-link" style="margin:-40px 0 70px;text-align:center"><a class="btn ghost" href="#l-${nxt.id}">Siguiente lección: ${nxt.t}</a></p>`:''}
  </article>`+footer();
  show(h,'home');
}
document.addEventListener('click',e=>{
  const y=e.target.closest('[data-yt]');
  if(y&&location.protocol==='file:'){window.open('https://www.youtube.com/watch?v='+y.dataset.yt,'_blank','noopener');return}
  if(y){y.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${y.dataset.yt}?autoplay=1&rel=0&hl=es" title="Vídeo de YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;y.removeAttribute('data-yt');y.style.cursor='auto';return}
  const c=e.target.closest('[data-copy]');
  if(c){const t=[...c.closest('.mail').querySelectorAll('.subj span,.body p')].map(x=>x.textContent).join('\n\n');navigator.clipboard?.writeText(t).then(()=>toast('Correo copiado'),()=>toast('No se pudo copiar'))}
});

/* ---------- practice engine ---------- */
let P=null;
function startSession(cfg){
  P={cfg,queue:cfg.items.map(it=>({it,first:true})),pos:0,total:cfg.items.length,correct:0,wrongs:[],reviewed:cfg.review===false,state:null};
  show(`<section class="practice" aria-label="Práctica">
   <div class="p-top"><a class="icon-btn" href="${cfg.back}" aria-label="Salir de la práctica">${I.close}</a><div class="p-track" role="progressbar" aria-label="Progreso" aria-valuemin="0" aria-valuemax="${P.total}"><i style="transform:scaleX(0)"></i></div><span class="p-count"></span></div>
   <div class="p-stage"><div class="card" id="card"></div></div>
   <div class="p-actions"><div class="in"><span class="kbd">Pulsa Enter para comprobar</span><button class="btn primary" id="check" disabled>Comprobar</button></div></div>
  </section>`,cfg.view||'home',true);
  $('#check').onclick=check;
  render();
}
function progress(){
  const done=Math.min(P.pos,P.total);
  const tr=$('.p-track i');tr.style.transform=`scaleX(${done/P.total})`;if(done){tr.classList.remove('glint');void tr.offsetWidth;tr.classList.add('glint')}
  $('.p-track').setAttribute('aria-valuenow',done);
  $('.p-count').textContent=P.pos<P.total?`${P.pos+1}/${P.total}`:'Repaso';
}
const ready=v=>{$('#check').disabled=!v};
function fill(q,ans){return q.replace(/\s*\([^)]*\)/g,'').replace('___',`<b>${ans}</b>`)}
function render(){
  const card=$('#card'),cur=P.queue[P.pos],it=cur.it;
  P.state={};ready(false);progress();
  const head=`<p class="kind">${I[it.k]}${KIND[it.k]}${cur.first?'':'<span class="review">Repaso</span>'}</p>`;
  const qhtml=q=>q.replace(/___/g,'<span class="blank"></span>').replace(/\(([^)]+)\)/g,'<span class="hint">($1)</span>');
  let h='';
  if(it.k==='c'){
    P.state.opts=shuffle(it.o.map((t,i)=>({t,i})));
    h=`<p class="q">${qhtml(it.q)}</p><div class="opts" role="group" aria-label="Opciones">${P.state.opts.map((o,j)=>`<button class="opt" data-j="${j}" aria-pressed="false" style="--i:${j}"><span class="k">${j+1}</span><span>${o.t}</span></button>`).join('')}</div>`;
  }else if(it.k==='w'){
    const [a,b]=it.q.split('___');
    h=`<p class="q">${qhtml(a)}<input class="inl" id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Escribe la palabra que falta">${qhtml(b||'')}</p>`;
  }else if(it.k==='t'){
    h=`<p class="q es">${it.q}</p><textarea class="field" id="ans" rows="2" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="Escribe en inglés…" aria-label="Tu traducción al inglés"></textarea>`;
  }else if(it.k==='o'){
    const w=it.a.split(' ');let p=shuffle(w.map((_,i)=>i));if(w.length>1&&p.every((v,i)=>v===i))p.reverse();
    P.state={w,pool:p,line:[]};
    h=`<p class="q es">Forma la frase en inglés${/\?$/.test(it.a)?' (es una pregunta)':''}</p><div class="answer-line" id="line" aria-label="Tu frase"></div><div class="pool" id="pool" aria-label="Palabras disponibles"></div>`;
  }else if(it.k==='m'){
    P.state={L:shuffle(it.p.map((x,i)=>({t:x[0],i}))),R:shuffle(it.p.map((x,i)=>({t:x[1],i}))),sel:null,left:it.p.length,miss:0};
    h=`<p class="q es">Toca una palabra de cada columna</p><div class="match"><div class="col">${P.state.L.map(x=>`<button class="mt" data-side="L" data-i="${x.i}" aria-pressed="false" style="--i:${x.i}">${x.t}</button>`).join('')}</div><div class="col">${P.state.R.map(x=>`<button class="mt" data-side="R" data-i="${x.i}" aria-pressed="false">${x.t}</button>`).join('')}</div></div>`;
  }else if(it.k==='l'){
    h=`<div class="listen"><button class="big-play" data-say="${esc(it.a)}" aria-label="Escuchar">${I.spk}</button><button class="btn soft" data-say="${esc(it.a)}" data-rate=".6">${I.slow} Más despacio</button></div><input class="field" id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${it.sp?'Escribe las letras o números':'Escribe lo que oyes'}" aria-label="Lo que oyes">`;
  }
  card.className='card';void card.offsetWidth;card.innerHTML=head+h;
  const ans=$('#ans');
  if(ans){ans.addEventListener('input',()=>ready(ans.value.trim().length>0));if(matchMedia('(pointer:fine)').matches)setTimeout(()=>ans.focus({preventScroll:true}),60)}
  if(it.k==='c')card.onclick=e=>{const b=e.target.closest('.opt');if(!b||P.answered)return;pickOpt(+b.dataset.j)};
  if(it.k==='o'){drawOrder();card.onclick=e=>{const b=e.target.closest('.tok');if(!b||P.answered)return;const j=+b.dataset.w,s=P.state;s.moved=j;if(b.dataset.from==='pool'){s.pool=s.pool.filter(v=>v!==j);s.line.push(j)}else{s.line=s.line.filter(v=>v!==j);s.pool.push(j)}drawOrder()}}
  if(it.k==='m'){$('#check').disabled=true;card.onclick=matchClick}
  if(it.k==='l')setTimeout(()=>say(it.a,0,$('.big-play')),350);
  P.answered=false;
}
function pickOpt(j){$$('.opt').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===j)));P.state.sel=j;ready(true)}
function drawOrder(){
  const s=P.state;
  const mv=s.moved;s.moved=null;
  $('#line').innerHTML=s.line.map(j=>`<button class="tok${j===mv?' moved':''}" data-w="${j}" data-from="line">${esc(s.w[j])}</button>`).join('');
  $('#pool').innerHTML=s.pool.map(j=>`<button class="tok${j===mv?' moved':''}" data-w="${j}" data-from="pool">${esc(s.w[j])}</button>`).join('');
  if(!s.drawn){s.drawn=1;$('#pool').classList.add('fresh')}else $('#pool').classList.remove('fresh');
  ready(s.line.length>0);
}
function matchClick(e){
  const b=e.target.closest('.mt');if(!b||P.answered)return;const s=P.state;
  if(s.sel&&s.sel.dataset.side===b.dataset.side){s.sel.setAttribute('aria-pressed','false');}
  if(!s.sel||s.sel.dataset.side===b.dataset.side){s.sel=b;b.setAttribute('aria-pressed','true');return}
  const a=s.sel;s.sel=null;a.setAttribute('aria-pressed','false');
  if(a.dataset.i===b.dataset.i){[a,b].forEach(x=>x.classList.add('done'));if(--s.left===0)setTimeout(()=>finishCheck(s.miss<=1,null,`Has unido las ${P.queue[P.pos].it.p.length} parejas${s.miss?` con ${s.miss} ${s.miss===1?'fallo':'fallos'}`:' sin fallos'}.`),350)}
  else{s.miss++;[a,b].forEach(x=>{x.classList.remove('miss');void x.offsetWidth;x.classList.add('miss');setTimeout(()=>x.classList.remove('miss'),420)})}
}
function check(){
  if(P.answered||$('#check').disabled)return;
  const it=P.queue[P.pos].it;let ok=false,sol='',yours='',speak='';
  if(it.k==='c'){
    const o=P.state.opts[P.state.sel];ok=o.i===it.a;
    $$('.opt').forEach((b,k)=>{const oo=P.state.opts[k];if(oo.i===it.a)b.classList.add('right');else if(k===P.state.sel)b.classList.add('wrong')});
    if(it.q.includes('___')){sol=fill(it.q,it.o[it.a]);speak=sol}else sol=it.o[it.a];
  }else if(it.k==='w'||it.k==='t'||it.k==='l'){
    const el=$('#ans'),v=el.value;yours=v;
    const all=it.k==='l'?[it.a,...it.alt]:it.a;
    ok=it.k==='l'&&it.sp?all.some(x=>alnum(x)===alnum(v)):all.some(x=>norm(x)===norm(v));
    el.classList.add(ok?'right':'wrong');el.readOnly=true;
    sol=it.k==='w'?fill(it.q,it.a[0]):it.k==='t'?it.a[0]+(/^(how|what|where|when|who|why|is|are|do|does|did|can|could|would|will|have|has|may)\b/i.test(it.a[0])?'?':'.'):it.a;
    speak=sol;
  }else if(it.k==='o'){
    const s=P.state,v=s.line.map(j=>s.w[j]).join(' ');yours=v;
    ok=[it.a,...it.alt].some(x=>norm(x)===norm(v));
    $('#line').classList.add(ok?'right':'wrong');sol=it.a;speak=sol;
  }
  finishCheck(ok,sol,it.e,yours,speak);
}
function finishCheck(ok,sol,why,yours,speak){
  P.answered=true;const cur=P.queue[P.pos];
  if(cur.first){if(ok)P.correct++;else P.wrongs.push(cur)}
  $('#check').disabled=true;
  const praise=['¡Correcto!','¡Muy bien!','¡Perfecto!','¡Eso es!'][Math.floor(Math.random()*4)];
  const showSol=sol&&!ok;
  const sh=document.createElement('div');sh.className='sheet '+(ok?'ok':'no');sh.setAttribute('role','alert');
  sh.innerHTML=`<div class="in"><h3>${ok?I.ok:I.no}${ok?praise:'No es correcto'}</h3>
   ${showSol?`<div class="sol"><span>Respuesta correcta: ${sol}</span>${speak?spk(speak):''}</div>`:''}
   ${!ok&&yours?`<div class="yours">Tu respuesta: ${esc(yours)}</div>`:''}
   ${ok&&speak?`<div class="sol" style="font-weight:500"><span>${sol}</span>${spk(speak)}</div>`:''}
   ${why?`<div class="why">${sol===null?'':'<b>Por qué</b>: '}${why}</div>`:''}
   <div class="row"><button class="btn ${ok?'ok':'no'}" id="cont">Continuar</button></div></div>`;
  document.body.appendChild(sh);
  if(ok)setTimeout(()=>MO.burstFrom(sh.querySelector('h3 svg'),10,1.6),160);
  else{const c=$('#card');c&&c.animate([{transform:'translateX(0)'},{transform:'translateX(-10px)'},{transform:'translateX(8px)'},{transform:'translateX(-4px)'},{transform:'translateX(0)'}],{duration:380,easing:'ease-in-out'})}
  setTimeout(()=>$('#cont')?.focus({preventScroll:true}),80);
  $('#cont').onclick=advance;
}
function advance(){
  const sh=$('.sheet');if(!sh)return;sh.classList.add('out');setTimeout(()=>sh.remove(),200);
  const card=$('#card');card.classList.add('out');
  setTimeout(()=>{
    P.pos++;
    if(P.pos>=P.queue.length){
      if(P.wrongs.length&&!P.reviewed){P.reviewed=true;P.queue.push(...P.wrongs.map(w=>({it:w.it,first:false})));P.wrongs=[];toast('Repasamos los fallos')}
      else return finish();
    }
    render();
  },170);
}
document.addEventListener('keydown',e=>{
  if(!P||!$('.practice'))return;
  if(e.key==='Enter'){
    if($('#cont')){e.preventDefault();advance();return}
    if(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT'||e.target===document.body||e.target.closest('.practice')){
      if(e.target.classList&&e.target.classList.contains('tok'))return;
      e.preventDefault();check();
    }
  }
  const it=P.queue[P.pos]&&P.queue[P.pos].it;
  if(it&&it.k==='c'&&!P.answered&&/^[1-4]$/.test(e.key)&&e.target.tagName!=='INPUT'){const j=+e.key-1;if(j<it.o.length)pickOpt(j)}
});
function markDay(){const t=today(),had=S.days.includes(t);if(!had){S.days.push(t);S.days=S.days.slice(-400)}return !had}
function finish(){
  const sc=P.correct/P.total,cfg=P.cfg,pct=Math.round(sc*100);
  const newDay=markDay();
  let prev=0;
  if(cfg.lesson){prev=S.done[cfg.lesson]?S.done[cfg.lesson].best:0;if(sc>=prev)S.done[cfg.lesson]={best:sc,at:today()}}
  if(cfg.exam)S.exam=Math.max(S.exam||0,sc);
  save();
  if(newDay&&streak()>1)toast(`Racha de ${streak()} días`);
  const title=sc>=.9?'Piedra pulida':sc>=.7?'¡Bien hecho!':sc>=.5?'Vas por buen camino':'Sigue practicando';
  const msg=sc>=.9?'Casi todo perfecto. Esta lección ya forma parte de tu camino.':sc>=.7?'Dominas lo importante. Repite la práctica otro día para fijarlo.':sc>=.5?'Repasa la teoría y vuelve a intentarlo: la segunda vez sale mucho mejor.':'Normal al principio. Lee la teoría con calma, mira el vídeo y repite la práctica.';
  let acts='';
  if(cfg.lesson){const l=byId(cfg.lesson),nx=LESSONS[l.n];acts=`${nx?`<a class="btn primary" href="#l-${nx.id}">Siguiente lección</a>`:'<a class="btn primary" href="#examen">Ir al examen final</a>'}<button class="btn soft" data-again>Repetir la práctica</button><a class="btn ghost" href="#l-${l.id}">Volver a la teoría</a>`}
  else if(cfg.exam)acts=sc>=.7?'<a class="btn primary" href="#examen">Conseguir mi diploma</a>':'<button class="btn primary" data-again>Repetir el examen</button><a class="btn ghost" href="#inicio">Repasar lecciones</a>';
  else acts='<button class="btn primary" data-again>Otra ronda</button><a class="btn ghost" href="#verbos">Volver a Verbos</a>';
  const seed=cfg.lesson?byId(cfg.lesson).n:7;
  MO.leave(main);MO.top();
  main.innerHTML=`<section class="result enter" aria-live="polite"><div class="res-stone${sc>=.7?' shine':''}">${pebble(seed,sc>=.7,false)}</div>
   <h1>${cfg.exam&&sc>=.7?'¡Aprobado!':title}</h1><p class="score" data-to="${pct}">0 %</p><p>${P.correct} de ${P.total} a la primera. ${cfg.exam?(sc>=.7?'Ya puedes descargar tu diploma.':'Necesitas un 70 % para el diploma.'):msg}</p><div class="acts">${acts}</div></section>`;
  const el=$('.score'),t0=performance.now()+350;(function tick(t){const k=Math.max(0,Math.min(1,(t-t0)/1100)),e=1-Math.pow(1-k,4);el.textContent=Math.round(pct*e)+' %';if(k<1)requestAnimationFrame(tick)})(performance.now());
  MO.enter(main);
  if(sc>=.7)setTimeout(()=>MO.burstFrom($('.res-stone'),sc>=.9?26:14,2.6),620);
  main.querySelector('[data-again]')?.addEventListener('click',()=>route());
  P=null;chrome(cfg.view||'home');
}

/* ---------- verbs ---------- */
let vf={l:'',q:''};
function verbs(){
  let h=`<div class="wrap page"><div class="page-head"><div><h1>Verbos</h1><p>Forma base, pasado y participio de los ${VERBS.length} verbos más útiles. Los regulares solo añaden -ed; los irregulares se aprenden poco a poco, empezando por los fáciles.</p></div></div>
  <div class="two"><div>
   <div class="filters" role="group" aria-label="Filtrar verbos">
    <button class="chip" data-l="" aria-pressed="true">Todos</button>
    <button class="chip" data-l="r" aria-pressed="false"><span class="dot d-r"></span>Regulares</button>
    <button class="chip" data-l="f" aria-pressed="false"><span class="dot d-f"></span>Irregulares fáciles</button>
    <button class="chip" data-l="d" aria-pressed="false"><span class="dot d-d"></span>Irregulares difíciles</button>
    <input class="search" id="vq" type="search" placeholder="Buscar: buy, comprar…" aria-label="Buscar verbo" autocomplete="off">
   </div>
   <div class="vt"><table><thead><tr><th scope="col">Base</th><th scope="col">Pasado</th><th scope="col">Participio</th><th scope="col">Español</th><th scope="col"><span class="sr">Escuchar</span></th></tr></thead><tbody id="vbody"></tbody></table></div>
  </div>
  <aside class="panel" style="position:sticky;top:96px"><h2>Practica los verbos</h2><p>Diez preguntas con los verbos del filtro que tengas elegido: elegir el pasado, escribir el participio y unir parejas.</p>
   <ol class="steps-list"><li>Elige un grupo, por ejemplo «Irregulares fáciles».</li><li>Escucha cada verbo con el altavoz y repítelo en voz alta.</li><li>Practica hasta acertar el 90 %. Luego pasa al siguiente grupo.</li></ol>
   <a class="btn primary" href="#p-verbos">Practicar 10 verbos</a></aside></div></div>`+footer();
  show(h,'verbs');
  $$('[data-l]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.l===vf.l)));
  $('#vq').value=vf.q;drawVerbs();
  $('.filters').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;vf.l=b.dataset.l;$$('[data-l]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));drawVerbs()});
  $('#vq').addEventListener('input',e=>{vf.q=e.target.value.trim().toLowerCase();drawVerbs()});
}
const vlist=()=>VERBS.filter(v=>(!vf.l||v.l===vf.l)&&(!vf.q||(v.b+' '+v.p+' '+v.pp+' '+v.es).toLowerCase().includes(vf.q)));
function drawVerbs(){
  const L=vlist();
  $('#vbody').innerHTML=L.length?L.map(v=>`<tr><td><span class="dot d-${v.l}" style="margin-right:8px"></span>${v.b}</td><td>${v.p}</td><td>${v.pp}</td><td>${v.es}</td><td><button class="spk" data-say="${v.b}, ${v.p.replace('/',', ')}, ${v.pp}" aria-label="Escuchar ${v.b}">${I.spk}</button></td></tr>`).join(''):`<tr><td colspan="5" style="font-weight:400;color:var(--ink2)">Ningún verbo coincide con «${esc(vf.q)}». Prueba en inglés o en español, o elige «Todos».</td></tr>`;
}
function verbItems(){
  let pool=vlist();if(pool.length<6)pool=VERBS;
  const pick=shuffle(pool).slice(0,9),out=[];
  pick.forEach((v,i)=>{
    const p=v.p.split('/')[0];
    if(i<4){
      const o=[p];for(const c of [v.b+(v.b.endsWith('e')?'d':'ed'),v.pp,v.b,...shuffle(VERBS).map(w=>w.p.split('/')[0])]){if(o.length>=3)break;if(!o.includes(c))o.push(c)}
      out.push(C(`Pasado de «${v.b}» (${v.es})`,o,0,`${v.b}, ${v.p}, ${v.pp}. ${v.l==='r'?'Es regular: + ed.':'Es irregular.'}`));
    }else if(i<8)out.push(W(`${v.b} → ${v.p} → ___ (participio)`,[v.pp],`${v.b}, ${v.p}, <b>${v.pp}</b>.`));
  });
  const m=shuffle(pool.length>=4?pool:VERBS).slice(0,4);out.push(M(m.map(v=>[v.b,v.p.split('/')[0]])));
  return shuffle(out);
}

/* ---------- exam ---------- */
function examItems(){
  const out=[];COURSE.forEach(u=>{const all=u.lessons.flatMap(l=>l.ex.filter(x=>x.k==='c'||x.k==='w'));out.push(...shuffle(all).slice(0,5))});
  return shuffle(out);
}
function exam(){
  const passed=S.exam>=.7,dc=doneCount();
  let h=`<div class="wrap page"><div class="page-head"><div><h1>Examen final</h1><p>Treinta preguntas, cinco de cada unidad. Necesitas acertar el 70 % a la primera. Puedes repetirlo cuando quieras; se guarda tu mejor nota.</p></div></div>
  <div class="two"><div class="panel">
   <h2>${passed?'Examen aprobado':'Antes de empezar'}</h2>
   <p>${passed?`Tu mejor nota: <b>${Math.round(S.exam*100)} %</b>. Este es tu diploma. Si el nombre no está bien, corrígelo y pulsa «Actualizar diploma».`:`Has completado ${dc} de ${LESSONS.length} lecciones. ${dc<LESSONS.length*.6?'Te recomendamos terminar al menos las cuatro primeras unidades.':'Estás preparado para intentarlo.'}${S.exam?` Tu mejor nota hasta ahora: ${Math.round(S.exam*100)} %.`:''}`}</p>
   <div class="namebox"><label for="nm">Tu nombre completo</label><input class="field" id="nm" style="margin-top:0" maxlength="40" value="${esc(S.name||'')}" autocomplete="name" placeholder="Nombre y apellidos"><small>Así aparecerá en tu diploma.</small></div>
   ${passed?`<button class="btn primary" id="gen">Actualizar diploma</button><div class="diploma" id="dip"></div>`:''}
   <button class="btn ${passed?'soft':'primary'}" id="start">${passed?'Repetir el examen':'Empezar el examen'}</button>
  </div>
  <aside class="panel"><h2>Qué entra</h2><ol class="steps-list">${COURSE.map((u,i)=>`<li>Unidad ${i+1}: ${u.t}</li>`).join('')}</ol></aside></div></div>`+footer();
  show(h,'exam');
  $('#start').onclick=()=>{if(readName())location.hash='#p-examen'};
  $('#nm').onkeydown=e=>{if(e.key==='Enter')(passed?diploma():$('#start').click())};
  if(passed){$('#gen').onclick=diploma;if(S.name)diploma()}
}
function readName(){
  const el=$('#nm'),name=el.value.trim().replace(/\s+/g,' ');
  if(!name){el.classList.add('wrong');el.focus();toast('Escribe tu nombre');return ''}
  el.classList.remove('wrong');S.name=name;save();return name;
}
async function diploma(){
  const name=readName();if(!name)return;
  try{await Promise.all([document.fonts.load('120px "Young Serif"'),document.fonts.load('600 30px Onest'),document.fonts.load('400 30px Onest')])}catch(e){}
  const stone=await new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.onerror=()=>r(null);im.src=window.DIPLOMA_STONE||'assets/diploma-stone.webp'});
  const W=3508,H=2480,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),cx=W/2;
  const ink='#1f2123',ink2='#5a5e60',line='#cfd1cc',blue='#2b5d7e';
  // paper: cloud white with a faint grain
  g.fillStyle='#f6f6f3';g.fillRect(0,0,W,H);
  for(let i=0;i<9000;i++){g.fillStyle=`rgba(80,84,80,${Math.random()*.035})`;g.fillRect(Math.random()*W,Math.random()*H,2,2)}
  // frame
  g.strokeStyle=line;g.lineWidth=4;g.strokeRect(120,120,W-240,H-240);g.lineWidth=2;g.strokeStyle='#e2e3df';g.strokeRect(150,150,W-300,H-300);
  // stone
  if(stone){const sw=720,sh=sw*stone.height/stone.width,sy=300;
    g.fillStyle='rgba(30,32,30,.13)';g.beginPath();g.ellipse(cx+10,sy+sh-14,sw*.4,26,0,0,7);g.fill();
    g.drawImage(stone,cx-sw/2,sy,sw,sh)}
  g.textAlign='center';g.textBaseline='alphabetic';
  const sp=(txt,x,y,ls)=>{if('letterSpacing' in g){g.letterSpacing=ls+'px';g.fillText(txt,x,y);g.letterSpacing='0px'}else g.fillText(txt.split('').join(' '),x,y)};
  g.fillStyle=ink2;g.font='600 40px Onest, sans-serif';sp('STEPSTONE · INGLÉS DESDE CERO',cx,780,10);
  g.fillStyle=ink;g.font='150px "Young Serif", Georgia, serif';g.fillText('Diploma',cx,960);
  g.fillStyle=ink2;g.font='46px Onest, sans-serif';g.fillText('Se otorga a',cx,1110);
  let fs=180;const setF=()=>g.font=`${fs}px "Young Serif", Georgia, serif`;setF();while(g.measureText(name).width>W-700&&fs>70){fs-=6;setF()}
  g.fillStyle=ink;g.fillText(name,cx,1300);
  g.fillStyle=blue;g.fillRect(cx-110,1370,220,6);
  const pct=Math.round(S.exam*100);
  g.fillStyle=ink2;g.font='50px Onest, sans-serif';
  g.fillText(`por completar el curso de inglés A1–A2 para 1º de Gestión Administrativa,`,cx,1500);
  g.fillText(`${LESSONS.length} lecciones en seis unidades, y aprobar el examen final con un ${pct} % de aciertos.`,cx,1575);
  // units
  g.font='600 34px Onest, sans-serif';g.fillStyle='#7a7e7f';
  const us=COURSE.map(u=>u.t.toUpperCase()),gap=70;let tw=us.reduce((a,s)=>a+g.measureText(s).width,0)+gap*(us.length-1);
  let k=1;while(tw>W-500&&k>.6){k-=.05;g.font=`600 ${Math.round(34*k)}px Onest, sans-serif`;tw=us.reduce((a,s)=>a+g.measureText(s).width,0)+gap*(us.length-1)}
  let x=cx-tw/2;g.textAlign='left';us.forEach((s,i)=>{g.fillText(s,x,1740);x+=g.measureText(s).width;if(i<us.length-1){g.fillStyle=line;g.beginPath();g.arc(x+gap/2,1728,6,0,7);g.fill();g.fillStyle='#7a7e7f';x+=gap}});
  // footer: date · code · signature
  const now=new Date(),d=now.toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
  let hsh=0;for(const ch of name+pct+now.toDateString())hsh=(hsh*31+ch.charCodeAt(0))>>>0;
  const code=`SS-${now.getFullYear()}-${hsh.toString(36).toUpperCase().padStart(6,'0').slice(-6)}`;
  const fy=2110,col=[cx-1000,cx,cx+1000];
  g.strokeStyle=line;g.lineWidth=3;col.forEach(x=>{g.beginPath();g.moveTo(x-330,fy-90);g.lineTo(x+330,fy-90);g.stroke()});
  g.textAlign='center';g.fillStyle=ink;g.font='600 46px Onest, sans-serif';g.fillText(d,col[0],fy-20);
  g.font='600 46px Onest, sans-serif';g.fillText(code,col[1],fy-20);
  {const f1='64px "Young Serif", Georgia, serif',f2='600 40px Onest, sans-serif';g.font=f1;const w1=g.measureText('stepstone').width;g.font=f2;const w2=g.measureText('.byYS').width;
   let x0=col[2]-(w1+w2+6)/2;g.textAlign='left';g.font=f1;g.fillText('stepstone',x0,fy-26);g.fillStyle=ink2;g.font=f2;g.fillText('.byYS',x0+w1+6,fy-26);g.textAlign='center'}
  g.fillStyle='#8a8e8f';g.font='34px Onest, sans-serif';['Fecha','Número de diploma','Firma'].forEach((s,i)=>g.fillText(s,col[i],fy+40));
  let url;try{url=c.toDataURL('image/png')}catch(e){toast('No se pudo crear la imagen');return}
  $('#dip').innerHTML=`<img src="${url}" alt="Diploma de Stepstone a nombre de ${esc(name)}"><a class="btn primary" download="diploma-stepstone-${esc(name.replace(/\s+/g,'-').toLowerCase())}.png" href="${url}">Descargar diploma</a>`;
}

/* ---------- help ---------- */
function help(){
  let h=`<div class="wrap page"><div class="page-head"><div><h1>Ayuda</h1><p>Cómo funciona Stepstone, cómo estudiar con él y las palabras de gramática que aparecen en las lecciones.</p></div></div>
  <div class="two"><div><div class="faq">${HELP.map((f,i)=>`<details${i<2?' open':''}><summary>${f[0]}</summary><div class="ans">${f[1]}</div></details>`).join('')}</div></div>
  <aside class="panel" style="position:sticky;top:96px"><h2>Un plan que funciona</h2><ol class="steps-list"><li>Lee la teoría y escucha cada ejemplo. Repítelo en voz alta.</li><li>Si algo no queda claro, mira el vídeo y las dudas frecuentes.</li><li>Haz la práctica. No mires la teoría mientras respondes.</li><li>Lee la explicación amarilla de cada fallo.</li><li>Al día siguiente, repite la práctica de ayer antes de empezar otra lección.</li></ol>
  <p style="margin-top:22px"><b>Colores</b>: el azul marca lo importante, el verde los aciertos, el rojo los fallos y el amarillo las explicaciones.</p>
  <button class="btn ghost" id="reset" style="margin-top:14px">Borrar mi progreso</button></aside></div>
  <h2 style="font-size:34px;margin:56px 0 18px">Glosario</h2><div class="gloss">${GLOSSARY.map(g=>`<div><b>${g[0]}</b><span>${g[1]}</span></div>`).join('')}</div></div>`+footer();
  show(h,'help');
  const r=$('#reset');let armed=false;
  r.onclick=()=>{if(!armed){armed=true;r.textContent='¿Seguro? Pulsa otra vez para borrar';r.classList.add('no');setTimeout(()=>{armed=false;r.textContent='Borrar mi progreso';r.classList.remove('no')},4000);return}
    S={done:{},days:[],exam:0,name:''};save();if(window.Stone&&Stone.ready)Stone.setPolish(0);toast('Progreso borrado');armed=false;r.textContent='Borrar mi progreso';r.classList.remove('no');chrome('help')};
}

/* ---------- router ---------- */
function route(){
  if(P&&!$('.practice'))P=null;
  $$('.sheet').forEach(s=>s.remove());
  try{speechSynthesis.cancel()}catch(e){}
  const h=decodeURIComponent(location.hash.slice(1))||'inicio';
  if(h==='verbos')return verbs();
  if(h==='examen')return exam();
  if(h==='ayuda')return help();
  if(h.startsWith('l-'))return lesson(h.slice(2));
  if(h==='p-verbos')return startSession({items:verbItems(),back:'#verbos',view:'verbs'});
  if(h==='p-examen'&&!S.name){location.replace('#examen');return}
  if(h==='p-examen')return startSession({items:examItems(),back:'#examen',view:'exam',exam:true,review:false});
  if(h.startsWith('p-')){const l=byId(h.slice(2));if(l)return startSession({items:l.ex,back:'#l-'+l.id,lesson:l.id});}
  home();
  if(h==='camino')setTimeout(()=>{const c=$('#camino');c&&(window.Motion?Motion.scrollTo(c):c.scrollIntoView({behavior:'smooth'}))},120);
}
addEventListener('hashchange',route);
route();
})();
