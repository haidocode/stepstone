/* Stones: SVG pebbles for the path, the 3D hero stone, and the stone cursor. */
(function(){
'use strict';
const rnd=seed=>{let s=(seed*9301+49297)%233280||1;return()=>(s=s*16807%2147483647)/2147483647};

/* ---------- SVG pebble ---------- */
let uid=0;
window.pebble=function(seed,polished,current){
  const r=rnd(seed*7+3),n=9,cx=60,cy=48,pts=[];
  const rx=44+r()*6,ry=31+r()*6,rot=(r()-.5)*.5;
  for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2+(r()-.5)*.35;
    let k=polished?.9+r()*.12:.76+r()*.3;
    if(!polished&&(i===2||i===6))k+=.12;
    const x=Math.cos(a)*rx*k,y=Math.sin(a)*ry*k;
    pts.push([cx+x*Math.cos(rot)-y*Math.sin(rot),cy+x*Math.sin(rot)+y*Math.cos(rot)]);
  }
  const id='pg'+(++uid),f=v=>v.toFixed(1);
  let body;
  if(polished){
    let d='';
    for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];d+=(i?'':'M'+f((pts[n-1][0]+p[0])/2)+' '+f((pts[n-1][1]+p[1])/2))+' Q'+f(p[0])+' '+f(p[1])+' '+f(m[0])+' '+f(m[1])}
    body=`<path d="${d}Z" fill="var(--peb-done)"/><path d="${d}Z" fill="url(#${id})"/><ellipse cx="${cx-12}" cy="${cy-12}" rx="15" ry="6" fill="#fff" opacity=".45" transform="rotate(-14 ${cx-12} ${cy-12})"/>`;
  }else{
    const c=[cx-6+r()*6,cy-8+r()*6];
    body=`<polygon points="${pts.map(p=>f(p[0])+','+f(p[1])).join(' ')}" fill="var(--peb-rough)"/>`;
    for(let i=0;i<n;i++){
      const p=pts[i],q=pts[(i+1)%n],mx=(p[0]+q[0])/2-c[0],my=(p[1]+q[1])/2-c[1];
      const lit=-(mx*.7+my*.72)/Math.hypot(mx,my);
      body+=`<polygon points="${f(c[0])},${f(c[1])} ${f(p[0])},${f(p[1])} ${f(q[0])},${f(q[1])}" fill="${lit>0?'#fff':'#000'}" opacity="${(Math.abs(lit)*(lit>0?.28:.22)).toFixed(2)}"/>`;
    }
  }
  const ring=current?`<ellipse class="ring" cx="${cx}" cy="${cy}" rx="${rx+9}" ry="${ry+9}" fill="none" stroke="var(--sky-ink)" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round"/>`:'';
  return `<svg class="peb" viewBox="0 0 120 100" aria-hidden="true"><defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient></defs><ellipse class="sh" cx="${cx+3}" cy="${cy+ry+7}" rx="${rx*.8}" ry="5" fill="#000" opacity=".14"/>${ring}<g>${body}</g></svg>`;
};

/* ---------- 3D hero stone ---------- */
const Stone={el:null,ready:false,polish:0};
window.Stone=Stone;
function hash(x,y,z){let h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return h-Math.floor(h)}
function vnoise(x,y,z){
  const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi;
  const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf);
  const l=(a,b,t)=>a+(b-a)*t;
  return l(l(l(hash(xi,yi,zi),hash(xi+1,yi,zi),u),l(hash(xi,yi+1,zi),hash(xi+1,yi+1,zi),u),v),
           l(l(hash(xi,yi,zi+1),hash(xi+1,yi,zi+1),u),l(hash(xi,yi+1,zi+1),hash(xi+1,yi+1,zi+1),u),v),w);
}
function fbm(x,y,z){let a=0,amp=.5,f=1;for(let i=0;i<4;i++){a+=amp*(vnoise(x*f,y*f,z*f)*2-1);f*=2.03;amp*=.5}return a}

function buildGeometry(p){
  const T=window.THREE,g=new T.IcosahedronGeometry(1,7),pos=g.attributes.position,r=rnd(11);
  const planes=[];for(let i=0;i<13;i++){const a=r()*Math.PI*2,b=Math.acos(r()*2-1);planes.push([Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a),.6+r()*.2])}
  const amp=.09*(1-p)+.04,cut=1-p*.8,cols=[];
  for(let i=0;i<pos.count;i++){
    let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const k=1+amp*fbm(x*1.3+3,y*1.3,z*1.3)+.018*fbm(x*6,y*6,z*6)*(1-p);
    x*=k*1.18;y*=k*.84;z*=k*.98;
    for(const n of planes){const d=x*n[0]+y*n[1]+z*n[2];if(d>n[3]){const e=(d-n[3])*cut;x-=n[0]*e;y-=n[1]*e;z-=n[2]*e}}
    pos.setXYZ(i,x,y,z);
    const s=.36+.06*p+.045*fbm(x*6,y*6,z*6)+.03*(vnoise(x*48,y*48,z*48)-.5);
    cols.push(s,s*1.005,s*.99);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
  // merge duplicated vertices so smooth normals work when polished
  const map=new Map(),idx=[],np=[],nc=[];
  for(let i=0;i<pos.count;i++){
    const key=Math.round(pos.getX(i)*1e4)+'_'+Math.round(pos.getY(i)*1e4)+'_'+Math.round(pos.getZ(i)*1e4);
    let j=map.get(key);
    if(j===undefined){j=np.length/3;map.set(key,j);np.push(pos.getX(i),pos.getY(i),pos.getZ(i));nc.push(cols[i*3],cols[i*3+1],cols[i*3+2])}
    idx.push(j);
  }
  const m=new T.BufferGeometry();
  m.setAttribute('position',new T.Float32BufferAttribute(np,3));
  m.setAttribute('color',new T.Float32BufferAttribute(nc,3));
  m.setIndex(idx);m.computeVertexNormals();g.dispose();
  return m;
}

function init(){
  const T=window.THREE;if(!T)return false;
  let renderer;
  try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})}catch(e){return false}
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,50);cam.position.set(0,.15,5.4);
  scene.add(new T.HemisphereLight(0xf2f4f3,0x3e403f,.75));
  const key=new T.DirectionalLight(0xffffff,1.4);key.position.set(-2.4,3,2.6);scene.add(key);
  const rim=new T.DirectionalLight(0xbcd8ea,.55);rim.position.set(3,-.6,-1.5);scene.add(rim);
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0,flatShading:true});
  const mesh=new T.Mesh(buildGeometry(0),mat);mesh.rotation.set(.35,.6,-.12);scene.add(mesh);
  Object.assign(Stone,{renderer,scene,cam,mesh,mat,ready:true});
  const c=renderer.domElement;c.setAttribute('aria-label','Tu piedra en 3D. Arrástrala para girarla.');c.setAttribute('role','img');
  let vel=0,drag=null,tx=0,ty=0,last=performance.now(),run=false,scale=1,target=1;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  c.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};c.setPointerCapture(e.pointerId)});
  c.addEventListener('pointermove',e=>{
    const b=c.getBoundingClientRect();tx=((e.clientY-b.top)/b.height-.5)*.5;ty=((e.clientX-b.left)/b.width-.5)*.6;
    if(drag){vel=(e.clientX-drag.x)*.012;mesh.rotation.y+=(e.clientX-drag.x)*.01;mesh.rotation.x+=(e.clientY-drag.y)*.006;drag={x:e.clientX,y:e.clientY}}
  });
  const up=()=>{drag=null};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.addEventListener('pointerleave',()=>{tx=0;ty=0});
  function frame(t){
    if(!run)return;
    const dt=Math.min(.05,(t-last)/1000);last=t;
    vel*=Math.pow(.04,dt);
    if(!drag)mesh.rotation.y+=(reduce?0:.16+vel)*dt;
    mesh.rotation.x+=((.35+tx)-mesh.rotation.x)*Math.min(1,dt*2.2);
    mesh.rotation.z+=((-.12+ty*.3)-mesh.rotation.z)*Math.min(1,dt*2.2);
    scale+=(target-scale)*Math.min(1,dt*5);if(Math.abs(target-scale)<.002)target=1;
    mesh.scale.setScalar(scale);
    renderer.render(scene,cam);requestAnimationFrame(frame);
  }
  Stone.start=()=>{if(run)return;run=true;last=performance.now();requestAnimationFrame(frame)};
  Stone.stop=()=>{run=false};
  Stone.pulse=()=>{target=1.08};
  Stone.size=()=>{const p=c.parentElement;if(!p)return;const w=p.clientWidth,h=p.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();renderer.render(scene,cam)};
  Stone.ro=new ResizeObserver(()=>Stone.size());
  Stone.io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&!document.hidden?Stone.start():Stone.stop()));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)Stone.stop();else if(Stone.el&&document.contains(Stone.el))Stone.start()});
  return true;
}
Stone.setPolish=function(p){
  p=Math.max(0,Math.min(1,p));Stone.polish=p;
  if(!Stone.ready)return;
  const old=Stone.mesh.geometry;Stone.mesh.geometry=buildGeometry(p);old.dispose();
  Stone.mat.roughness=.92-.5*p;Stone.mat.flatShading=p<.6;Stone.mat.needsUpdate=true;
};
Stone.attach=function(stage,p){
  Stone.el=stage;
  if(!Stone.ready&&!init()){stage.insertAdjacentHTML('afterbegin','<div class="stone-fallback">'+pebble(5,p>.5,false)+'</div>');return}
  if(Math.abs(Stone.polish-p)>.001||!Stone.built){Stone.setPolish(p);Stone.built=true}
  const c=Stone.renderer.domElement;stage.prepend(c);
  Stone.ro.disconnect();Stone.ro.observe(stage);Stone.io.disconnect();Stone.io.observe(stage);Stone.size();
};

/* ---------- stone cursor ---------- */
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  const pts=[[2,2],[16,5],[27,13],[25,24],[14,29],[6,21],[4,11]],c=[14,15];
  const shades=['#b9bcb8','#a3a6a2','#7e817e','#666966','#737673','#8f928e','#c6c9c5'];
  let s='<svg viewBox="0 0 30 30" aria-hidden="true">';
  pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];s+=`<polygon points="${c} ${p} ${q}" fill="${shades[i]}"/>`});
  s+=`<polygon points="${pts.join(' ')}" fill="none" stroke="rgba(20,22,24,.55)" stroke-width="1.1" stroke-linejoin="round"/><polyline points="2,2 16,5 27,13" fill="none" stroke="rgba(255,255,255,.7)" stroke-width=".9"/></svg>`;
  const el=document.createElement('div');el.id='cursor';el.innerHTML=s;el.className='hide';
  document.addEventListener('DOMContentLoaded',()=>{document.body.appendChild(el);document.documentElement.classList.add('stone-cursor')});
  let x=-100,y=-100,px=-100,rot=0,raf=0;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tick=()=>{raf=0;const v=x-px;px=x;rot+=((reduce?0:Math.max(-18,Math.min(18,v*1.6)))-rot)*.18;el.style.transform=`translate(${x-2}px,${y-2}px) rotate(${rot.toFixed(2)}deg)`;if(Math.abs(rot)>.05)raf=requestAnimationFrame(tick)};
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;x=e.clientX;y=e.clientY;
    const t=e.target,txt=t.closest&&t.closest('input,textarea,iframe,[contenteditable]');
    el.classList.toggle('hide',!!txt);
    el.classList.toggle('hover',!!(t.closest&&t.closest('a,button,summary,label,select,[role=button],canvas')));
    if(!raf)raf=requestAnimationFrame(tick)},{passive:true});
  addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')el.classList.add('down')});
  addEventListener('pointerup',()=>el.classList.remove('down'));
  document.addEventListener('mouseleave',()=>el.classList.add('hide'));
  addEventListener('blur',()=>el.classList.add('hide'));
}
})();
