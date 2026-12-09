/* Stones: real scanned rocks (Poly Haven, CC0).
   - pebble(): pre-rendered stone photos for the path (rough / polished)
   - Stone: the 3D granite on the home page; it gets polished as lessons are done
   - the stone cursor (mouse only) */
(function(){
'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- stone images ---------- */
window.pebble=function(seed,polished,current){
  const n=((seed*5)%8+8)%8,flip=Math.floor(seed/3)%2?-1:1,rot=((seed*37)%11)-5;
  const v=polished?'p':current?'':'f';
  return `<span class="peb${polished?' done':''}${current?' cur':''}" aria-hidden="true" style="--rot:${rot}deg;--flip:${flip}"><i class="sh"></i><img src="assets/stones/s${n}${v}.webp" alt="" decoding="async" loading="lazy" draggable="false" width="130" height="90"></span>`;
};

/* ---------- 3D hero stone ---------- */
const Stone={el:null,ready:false,polish:0,pTarget:0};
window.Stone=Stone;
let model=null,loading=false;

function init(){
  const T=window.THREE;if(!T||!T.GLTFLoader)return false;
  let renderer;
  const lite=!!(window.Motion&&Motion.lite);
  try{renderer=new T.WebGLRenderer({antialias:!lite,alpha:true,powerPreference:'default'})}catch(e){return false}
  if(!renderer.getContext())return false;
  let dpr=Math.min(lite?1.5:2,window.devicePixelRatio||1);
  renderer.setPixelRatio(dpr);
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  renderer.physicallyCorrectLights=true;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.05,60);cam.position.set(0,.1,5.6);cam.lookAt(0,0,0);
  if(T.RoomEnvironment){const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;pm.dispose()}
  const key=new T.DirectionalLight(0xfffaf2,2.6);key.position.set(-2.5,3,2);scene.add(key);
  const rim=new T.DirectionalLight(0xdce8f2,1.4);rim.position.set(3,1,-2);scene.add(rim);
  const pivot=new T.Group();scene.add(pivot);
  Object.assign(Stone,{T,renderer,scene,cam,pivot,ready:true});
  const c=renderer.domElement;c.setAttribute('aria-label','Tu piedra en 3D. Arrástrala para girarla.');c.setAttribute('role','img');

  /* motion state */
  const st={vy:0,vx:0,drag:null,tx:0,ty:0,last:performance.now(),run:false,
    drop:reduce?0:1.9,dropV:0,spin:0,t:0,scroll:0,squash:0,ema:16,n:0,top:0,h:1,skip:false,odd:0};
  Stone.st=st;
  c.addEventListener('pointerdown',e=>{st.drag={x:e.clientX,y:e.clientY,moved:0};c.setPointerCapture(e.pointerId)});
  c.addEventListener('pointermove',e=>{
    const b=c.getBoundingClientRect();st.tx=((e.clientY-b.top)/b.height-.5);st.ty=((e.clientX-b.left)/b.width-.5);
    if(st.drag){const dx=e.clientX-st.drag.x,dy=e.clientY-st.drag.y;st.vy=dx*.9;st.vx=dy*.6;pivot.rotation.y+=dx*.011;pivot.rotation.x+=dy*.007;st.drag.moved+=Math.abs(dx)+Math.abs(dy);st.drag.x=e.clientX;st.drag.y=e.clientY}
  });
  const up=()=>{if(st.drag&&st.drag.moved<6){st.spin+=6;st.squash=1}st.drag=null};
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.addEventListener('pointerleave',()=>{st.tx=0;st.ty=0});

  function frame(t){
    if(!st.run)return;
    const raw=t-st.last,dt=Math.min(.05,raw/1000);
    // adaptive resolution: if frames are slow, render fewer pixels (looks the same at this size)
    st.ema+=(raw-st.ema)*.05;st.n++;
    if(st.n>90&&st.ema>24&&dpr>1){dpr=Math.max(1,dpr-.35);renderer.setPixelRatio(dpr);Stone.size();st.n=0}
    else if(st.n>90&&st.ema>30&&dpr<=1)st.skip=true;
    if(st.skip&&(st.odd^=1)){requestAnimationFrame(frame);return}
    st.last=t;st.t+=dt;
    // heavy drop with a small bounce on landing (damped spring)
    if(st.drop!==0||st.dropV!==0){const k=60,d=9;st.dropV+=(-k*st.drop-d*st.dropV)*dt;st.drop+=st.dropV*dt;if(Math.abs(st.drop)<.0005&&Math.abs(st.dropV)<.005){st.drop=0;st.dropV=0}}
    st.vy*=Math.pow(.05,dt);st.vx*=Math.pow(.05,dt);st.spin*=Math.pow(.12,dt);st.squash*=Math.pow(.02,dt);
    if(!st.drag){pivot.rotation.y+=((reduce?0:.14)+st.vy*.012+st.spin)*dt;pivot.rotation.x+=st.vx*.008*dt}
    // pointer tilt + scroll-linked roll
    st.scroll=Math.max(0,Math.min(1,(scrollY-st.top)/st.h));
    const ax=.18+st.tx*.45+st.scroll*.9,az=-st.ty*.18;
    pivot.rotation.x+=(ax-pivot.rotation.x)*Math.min(1,dt*2.4);
    pivot.rotation.z+=(az-pivot.rotation.z)*Math.min(1,dt*2.4);
    const bob=reduce?0:Math.sin(st.t*1.1)*.045;
    pivot.position.y=st.drop+bob-st.scroll*.35;
    const sq=1+Math.sin(st.t*28)*.025*st.squash;pivot.scale.set(1/sq,sq,1/sq);
    if(Math.abs(Stone.pTarget-Stone.polish)>.001){Stone.polish+=(Stone.pTarget-Stone.polish)*Math.min(1,dt*1.6);applyPolish(Stone.polish)}
    if(Stone.el)Stone.el.style.setProperty('--lift',Math.max(0,pivot.position.y+.05).toFixed(3));
    renderer.render(scene,cam);requestAnimationFrame(frame);
  }
  Stone.start=()=>{if(st.run||!model)return;st.run=true;st.last=performance.now();requestAnimationFrame(frame)};
  Stone.stop=()=>{st.run=false};
  Stone.replay=()=>{if(reduce)return;st.drop=1.9;st.dropV=0};
  Stone.size=()=>{const p=c.parentElement;if(!p)return;const w=p.clientWidth,h=p.clientHeight;if(!w||!h)return;
    const r=p.getBoundingClientRect();st.top=r.top+scrollY;st.h=Math.max(1,r.height);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(model)renderer.render(scene,cam)};
  Stone.ro=new ResizeObserver(()=>Stone.size());
  Stone.io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&!document.hidden?Stone.start():Stone.stop()));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)Stone.stop();else if(Stone.el&&document.contains(Stone.el))Stone.start()});
  return true;
}
function applyPolish(p){
  const m=Stone.mat;if(!m)return;
  m.roughness=1-p*.6;m.clearcoat=p*.9;m.clearcoatRoughness=.12;
  m.normalScale.setScalar(1-p*.6);m.envMapIntensity=.55+p*.55;m.color.setScalar(1-p*.1);
}
function fallback(stage,p){if(!stage.querySelector('.stone-fallback'))stage.insertAdjacentHTML('afterbegin','<div class="stone-fallback">'+pebble(0,p>.5,false)+'</div>');stage.classList.add('loaded')}
function loadModel(){
  if(loading)return;loading=true;
  const T=Stone.T;
  const ok=g=>{
    let mesh;g.scene.traverse(o=>{if(o.isMesh)mesh=o});
    const geo=mesh.geometry;geo.center();geo.computeBoundingSphere();const s=1/geo.boundingSphere.radius;geo.scale(s,s,s);
    const sm=mesh.material;
    Stone.mat=new T.MeshPhysicalMaterial({map:sm.map,normalMap:sm.normalMap,roughnessMap:sm.roughnessMap,metalness:0,roughness:1});
    model=new T.Mesh(geo,Stone.mat);Stone.pivot.add(model);
    applyPolish(Stone.polish);
    if(Stone.el&&document.contains(Stone.el)){Stone.size();Stone.el.classList.add('loaded');Stone.start()}
  },fail=()=>{if(Stone.el)fallback(Stone.el,Stone.polish)};
  const L=new T.GLTFLoader();
  // offline copy (file://): the model is embedded as base64 because browsers block fetch() there
  if(window.ROCK_GLB_B64){try{const bin=atob(window.ROCK_GLB_B64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);L.parse(u.buffer,'',ok,fail)}catch(e){fail()}}
  else L.load('assets/rock/rock.gltf',ok,undefined,fail);
}
Stone.setPolish=function(p,instant){
  p=Math.max(0,Math.min(1,p));Stone.pTarget=p;
  if(instant||!model){Stone.polish=p;applyPolish(p)}
};
Stone.attach=function(stage,p,first){
  Stone.el=stage;
  if(!Stone.ready&&!init()){fallback(stage,p);return}
  Stone.setPolish(p,!model);
  stage.prepend(Stone.renderer.domElement);
  if(model){stage.classList.add('loaded');if(first)Stone.replay()}
  else loadModel();
  Stone.ro.disconnect();Stone.ro.observe(stage);Stone.io.disconnect();Stone.io.observe(stage);Stone.size();
};

/* ---------- stone cursor: a real slate shard, tip = hotspot ---------- */
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  const el=document.createElement('div');el.id='cursor';el.className='hide';
  el.innerHTML='<img src="assets/cursor.png" alt="" draggable="false">';
  document.addEventListener('DOMContentLoaded',()=>{document.body.appendChild(el);document.documentElement.classList.add('stone-cursor')});
  let x=-100,y=-100,px=-100,rot=0,raf=0;
  const tick=()=>{raf=0;const vx=x-px;px=x;
    rot+=((reduce?0:Math.max(-22,Math.min(22,vx*1.8)))-rot)*.16;
    el.style.transform=`translate3d(${x}px,${y}px,0) rotate(${rot.toFixed(2)}deg)`;
    if(Math.abs(rot)>.05)raf=requestAnimationFrame(tick)};
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;x=e.clientX;y=e.clientY;
    const t=e.target,txt=t.closest&&t.closest('input,textarea,iframe,[contenteditable]');
    el.classList.toggle('hide',!!txt);
    el.classList.toggle('hover',!!(t.closest&&t.closest('a,button,summary,label,select,[role=button],canvas,.mt,.tok')));
    if(!raf)raf=requestAnimationFrame(tick)},{passive:true});
  addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;el.classList.add('down');
    if(!reduce&&window.Motion)Motion.chips(e.clientX,e.clientY,5,.55)});
  addEventListener('pointerup',()=>el.classList.remove('down'));
  document.addEventListener('mouseleave',()=>el.classList.add('hide'));
  addEventListener('blur',()=>el.classList.add('hide'));
}
})();
