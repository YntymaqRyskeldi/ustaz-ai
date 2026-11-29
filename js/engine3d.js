/* ===== Mini3D — сыртқы кітапханасыз шағын 3D қозғалтқыш (Canvas 2D) ===== */
(function(){
const V={
  add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s], dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  len:a=>Math.hypot(a[0],a[1],a[2]), norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]}
};
function rotate(p,r){
  let [x,y,z]=p; if(!r) return p;
  if(r[2]){const c=Math.cos(r[2]),s=Math.sin(r[2]);[x,y]=[x*c-y*s,x*s+y*c]}
  if(r[0]){const c=Math.cos(r[0]),s=Math.sin(r[0]);[y,z]=[y*c-z*s,y*s+z*c]}
  if(r[1]){const c=Math.cos(r[1]),s=Math.sin(r[1]);[x,z]=[x*c+z*s,-x*s+z*c]}
  return [x,y,z];
}
function hexRgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return [(n>>16)&255,(n>>8)&255,n&255]}
const rgba=(c,k,a)=>`rgba(${Math.min(255,c[0]*k)|0},${Math.min(255,c[1]*k)|0},${Math.min(255,c[2]*k)|0},${a==null?1:a})`;

/* Геометрия */
const G={
  box(w,h,d){const x=w/2,y=h/2,z=d/2;return{v:[[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]],
    f:[[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[1,2,6,5],[0,4,7,3]]}},
  sphere(r,seg=16,ring=10){const v=[],f=[];
    for(let i=0;i<=ring;i++){const th=Math.PI*i/ring;for(let j=0;j<seg;j++){const ph=2*Math.PI*j/seg;v.push([r*Math.sin(th)*Math.cos(ph),r*Math.cos(th),r*Math.sin(th)*Math.sin(ph)])}}
    for(let i=0;i<ring;i++)for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg,c=(i+1)*seg+(j+1)%seg,d=(i+1)*seg+j;f.push([a,b,c,d])}
    return{v,f}},
  cylinder(r,h,seg=20,rTop){rTop=rTop==null?r:rTop;const v=[],f=[];
    for(let j=0;j<seg;j++){const a=2*Math.PI*j/seg;v.push([r*Math.cos(a),-h/2,r*Math.sin(a)]);v.push([rTop*Math.cos(a),h/2,rTop*Math.sin(a)])}
    for(let j=0;j<seg;j++){const a=2*j,b=2*((j+1)%seg);f.push(rTop>0?[a,b,b+1,a+1]:[a,b,a+1])}
    const bot=[],top=[];for(let j=seg-1;j>=0;j--)bot.push(2*j);for(let j=0;j<seg;j++)top.push(2*j+1);
    f.push(bot);if(rTop>0)f.push(top);return{v,f}},
  pyramid(w,h,n=4){const v=[],f=[];for(let j=0;j<n;j++){const a=2*Math.PI*j/n+Math.PI/4;v.push([w/Math.SQRT2*Math.cos(a),-h/2,w/Math.SQRT2*Math.sin(a)])}
    v.push([0,h/2,0]);for(let j=0;j<n;j++)f.push([j,(j+1)%n,n]);const b=[];for(let j=n-1;j>=0;j--)b.push(j);f.push(b);return{v,f}},
};

class Mini3D{
  constructor(canvas,opt={}){
    this.c=canvas;this.ctx=canvas.getContext('2d');this.objs=[];this.mode=opt.mode||'orbit';
    this.target=opt.target||[0,0,0];this.dist=opt.dist||10;this.yaw=opt.yaw||0.6;this.pitch=opt.pitch??0.35;
    this.minDist=opt.minDist||2;this.maxDist=opt.maxDist||60;
    this.pos=opt.pos||[0,1.6,8];this.bounds=opt.bounds||null;this.speed=opt.speed||4;
    this.fov=opt.fov||1.1;this.light=V.norm(opt.light||[0.4,0.8,0.5]);this.ambient=opt.ambient??0.35;
    this.autoRotate=opt.autoRotate||0;this.onPick=opt.onPick||null;this.onUpdate=opt.onUpdate||null;this.onFrame=opt.onFrame||null;
    this.keys={};this.time=0;this.running=true;this.drawn=[];this.bg=opt.bg||null;this.stars=opt.stars?this._stars(opt.stars):null;
    this._bind();this._resize();
    this._ro=new ResizeObserver(()=>this._resize());this._ro.observe(canvas);
    let last=performance.now();
    const loop=(now)=>{if(!this.running)return;const dt=Math.min(.05,(now-last)/1000);last=now;this.time+=dt;this._step(dt);this.render();this._raf=requestAnimationFrame(loop)};
    this._raf=requestAnimationFrame(loop);
  }
  destroy(){this.running=false;cancelAnimationFrame(this._raf);this._ro.disconnect();window.removeEventListener('keydown',this._kd);window.removeEventListener('keyup',this._ku)}
  add(o){o.pos=o.pos||[0,0,0];o.scale=o.scale||1;if(o.color)o._c=hexRgb(o.color);this.objs.push(o);return o}
  mesh(geo,o){return this.add(Object.assign({type:'mesh',v:geo.v,f:geo.f},o))}
  dot(o){return this.add(Object.assign({type:'dot'},o))}
  line(o){return this.add(Object.assign({type:'line'},o))}
  label(o){return this.add(Object.assign({type:'label'},o))}
  clear(){this.objs=[]}
  _stars(n){const s=[];for(let i=0;i<n;i++){const v=V.norm([Math.random()*2-1,Math.random()*2-1,Math.random()*2-1]);s.push({v,b:Math.random()})}return s}
  _resize(){const r=this.c.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);this.c.width=Math.max(1,r.width*d);this.c.height=Math.max(1,r.height*d);this.W=this.c.width;this.H=this.c.height;this.dpr=d}
  _bind(){
    const c=this.c;const ptrs=new Map();let lastPinch=0,moved=0,down=null;
    c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);moved=0;down=[e.clientX,e.clientY]});
    c.addEventListener('pointermove',e=>{
      if(!ptrs.has(e.pointerId))return;const p=ptrs.get(e.pointerId);const dx=e.clientX-p[0],dy=e.clientY-p[1];ptrs.set(e.pointerId,[e.clientX,e.clientY]);
      if(ptrs.size===2){const a=[...ptrs.values()];const d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(lastPinch)this.zoom((lastPinch-d)*0.02);lastPinch=d;moved+=10;return}
      moved+=Math.abs(dx)+Math.abs(dy);
      if(this.mode==='orbit'){this.yaw-=dx*0.008;this.pitch=Math.max(-1.45,Math.min(1.45,this.pitch+dy*0.008))}
      else{this.yaw+=dx*0.005;this.pitch=Math.max(-1.2,Math.min(1.2,this.pitch-dy*0.005))}
    });
    const up=e=>{ptrs.delete(e.pointerId);lastPinch=0;if(moved<6&&down){const r=c.getBoundingClientRect();this._pick((e.clientX-r.left)*this.dpr,(e.clientY-r.top)*this.dpr)}down=null};
    c.addEventListener('pointerup',up);c.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);lastPinch=0});
    c.addEventListener('wheel',e=>{e.preventDefault();this.zoom(e.deltaY*0.01)},{passive:false});
    this._kd=e=>{if(/input|textarea|select/i.test(document.activeElement.tagName))return;this.keys[e.key.toLowerCase()]=true;if(this.mode==='fps'&&/arrow/i.test(e.key))e.preventDefault()};
    this._ku=e=>{this.keys[e.key.toLowerCase()]=false};
    window.addEventListener('keydown',this._kd);window.addEventListener('keyup',this._ku);
  }
  zoom(d){if(this.mode==='orbit')this.dist=Math.max(this.minDist,Math.min(this.maxDist,this.dist*(1+d*0.1)));else this.moveBy(-d*0.5,0)}
  moveBy(fw,st){
    const f=[Math.sin(this.yaw),0,-Math.cos(this.yaw)],r=[Math.cos(this.yaw),0,Math.sin(this.yaw)];
    let p=V.add(this.pos,V.add(V.mul(f,fw),V.mul(r,st)));
    if(this.bounds){const b=this.bounds;p[0]=Math.max(b[0],Math.min(b[1],p[0]));p[2]=Math.max(b[2],Math.min(b[3],p[2]))}
    this.pos=p;
  }
  _step(dt){
    if(this.mode==='fps'){const k=this.keys,s=this.speed*dt;let fw=0,st=0;
      if(k['w']||k['ц']||k['arrowup']||this.hold==='f')fw+=s;if(k['s']||k['ы']||k['arrowdown']||this.hold==='b')fw-=s;
      if(k['a']||k['ф']||this.hold==='l')st-=s;if(k['d']||k['в']||this.hold==='r')st+=s;
      if(k['arrowleft']||this.hold==='tl')this.yaw-=1.6*dt;if(k['arrowright']||this.hold==='tr')this.yaw+=1.6*dt;
      if(fw||st)this.moveBy(fw,st);
    } else if(this.autoRotate) this.yaw+=this.autoRotate*dt;
    for(const o of this.objs) if(o.update) o.update(o,this.time,dt);
    if(this.onUpdate)this.onUpdate(this.time,dt);
  }
  _cam(){
    let cp,f;
    if(this.mode==='orbit'){cp=V.add(this.target,[this.dist*Math.cos(this.pitch)*Math.sin(this.yaw),this.dist*Math.sin(this.pitch),this.dist*Math.cos(this.pitch)*Math.cos(this.yaw)]);f=V.norm(V.sub(this.target,cp))}
    else{cp=this.pos;f=[Math.sin(this.yaw)*Math.cos(this.pitch),Math.sin(this.pitch),-Math.cos(this.yaw)*Math.cos(this.pitch)]}
    const r=V.norm(V.cross(f,[0,1,0])),u=V.cross(r,f);this.cam={cp,f,r,u};
  }
  toCam(p){const d=V.sub(p,this.cam.cp);return[V.dot(d,this.cam.r),V.dot(d,this.cam.u),V.dot(d,this.cam.f)]}
  proj(c){const k=this.focal/c[2];return[this.W/2+c[0]*k,this.H/2-c[1]*k]}
  world(o,v){return V.add(V.mul(rotate(v,o.rot),o.scale),o.pos)}
  render(){
    const ctx=this.ctx,W=this.W,H=this.H;this._cam();this.focal=(H/2)/Math.tan(this.fov/2);const near=0.05;
    ctx.clearRect(0,0,W,H);
    if(this.bg){ctx.fillStyle=this.bg;ctx.fillRect(0,0,W,H)}
    if(this.stars){for(const s of this.stars){const c=[V.dot(s.v,this.cam.r),V.dot(s.v,this.cam.u),V.dot(s.v,this.cam.f)];if(c[2]<=0.05)continue;const p=this.proj(c);ctx.fillStyle=`rgba(255,255,255,${.3+.7*s.b})`;ctx.fillRect(p[0],p[1],this.dpr*(s.b>.9?2:1),this.dpr*(s.b>.9?2:1))}}
    const items=[];
    for(const o of this.objs){
      if(o.hidden)continue;
      if(o.type==='mesh'){
        const wv=o.v.map(v=>this.world(o,v)),cv=wv.map(p=>this.toCam(p));
        for(const face of o.f){
          let poly=face.map(i=>cv[i]);
          const a=wv[face[0]],b=wv[face[1]],c=wv[face[2]];let n=V.norm(V.cross(V.sub(b,a),V.sub(c,a)));
          const toC=V.sub(this.cam.cp,a);let facing=V.dot(n,toC);
          if(facing<0){if(!o.double)continue;n=V.mul(n,-1)}
          if(poly.some(p=>p[2]<near)){poly=clipNear(poly,near);if(poly.length<3)continue}
          const z=poly.reduce((s,p)=>s+p[2],0)/poly.length;
          const lum=this.ambient+(1-this.ambient)*Math.max(0,V.dot(n,this.light));
          items.push({z,kind:'poly',pts:poly.map(p=>this.proj(p)),fill:rgba(o._c,lum*(o.emissive?1.3:1),o.alpha),o,stroke:o.edge});
        }
      } else if(o.type==='dot'){
        const w=this.world(o,[0,0,0]),c=this.toCam(w);if(c[2]<near)continue;
        const p=this.proj(c),r=o.r*this.focal/Math.sqrt(Math.max(c[2]*c[2]-o.r*o.r,1e-4));if(r<0.3)continue;
        items.push({z:c[2]-(o.r||0)*0.5+(o.zBias||0),kind:'dot',p,r,o});
      } else if(o.type==='line'){
        const pts=o.pts.map(v=>this.world(o,v));const n=pts.length;const segs=o.closed?n:n-1;
        for(let i=0;i<segs;i++){
          const A=pts[i],B=pts[(i+1)%n];
          if(o.sphere){const m=V.mul(V.add(A,B),.5);const nn=V.sub(m,o.sphere);if(V.dot(nn,V.sub(this.cam.cp,m))<0)continue}
          let a=this.toCam(A),b=this.toCam(B);if(a[2]<near&&b[2]<near)continue;
          if(a[2]<near){const t=(near-a[2])/(b[2]-a[2]);a=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,near]}
          if(b[2]<near){const t=(near-b[2])/(a[2]-b[2]);b=[b[0]+(a[0]-b[0])*t,b[1]+(a[1]-b[1])*t,near]}
          items.push({z:(a[2]+b[2])/2+(o.zBias||0),kind:'seg',a:this.proj(a),b:this.proj(b),o});
        }
      } else if(o.type==='label'){
        const w=this.world(o,[0,0,0]),c=this.toCam(w);if(c[2]<near||(o.maxDist&&c[2]>o.maxDist))continue;
        items.push({z:o.onTop?-1:c[2]-0.01,kind:'label',p:this.proj(c),o,dz:c[2]});
      }
    }
    items.sort((a,b)=>b.z-a.z);this.drawn=items;
    ctx.lineJoin='round';
    for(const it of items){
      const o=it.o;
      if(it.kind==='poly'){ctx.beginPath();it.pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=it.fill;ctx.fill();ctx.strokeStyle=it.stroke||it.fill;ctx.lineWidth=it.stroke?1.2*this.dpr:0.6;ctx.stroke()}
      else if(it.kind==='dot'){const[x,y]=it.p,r=it.r;
        if(o.glow){const g=ctx.createRadialGradient(x,y,0,x,y,r*o.glow);g.addColorStop(0,rgba(o._c,1.2,.55));g.addColorStop(1,rgba(o._c,1,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*o.glow,0,7);ctx.fill()}
        const g=ctx.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);g.addColorStop(0,rgba(o._c,1.6));g.addColorStop(.7,rgba(o._c,1));g.addColorStop(1,rgba(o._c,.55));
        ctx.fillStyle=o.flat?rgba(o._c,1):g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
        if(o.ring){ctx.strokeStyle=rgba(hexRgb(o.ring),1,.8);ctx.lineWidth=r*.18;ctx.beginPath();ctx.ellipse(x,y,r*1.8,r*.45,-.3,0,7);ctx.stroke()}}
      else if(it.kind==='seg'){ctx.strokeStyle=o.color||'#fff';ctx.globalAlpha=o.alpha==null?1:o.alpha;ctx.lineWidth=(o.width||1)*this.dpr;ctx.beginPath();ctx.moveTo(it.a[0],it.a[1]);ctx.lineTo(it.b[0],it.b[1]);ctx.stroke();ctx.globalAlpha=1}
      else if(it.kind==='label'){const fs=(o.size||12)*this.dpr;ctx.font=`600 ${fs}px Montserrat,system-ui,sans-serif`;const tw=ctx.measureText(o.text).width;const[x,y]=it.p;
        const px=6*this.dpr;ctx.fillStyle=o.bg||'rgba(10,12,40,.75)';roundRect(ctx,x-tw/2-px,y-fs-px*1.2,tw+px*2,fs+px*1.4,fs*.5);ctx.fill();
        ctx.fillStyle=o.color||'#fff';ctx.textAlign='center';ctx.fillText(o.text,x,y-px*.6);it.box=[x-tw/2-px,y-fs-px*1.2,tw+px*2,fs+px*1.4]}
    }
    if(this.onFrame)this.onFrame(ctx);
  }
  _pick(x,y){
    if(!this.onPick)return;
    for(let i=this.drawn.length-1;i>=0;i--){const it=this.drawn[i],o=it.o;if(!o.pick)continue;
      if(it.kind==='poly'&&inPoly(x,y,it.pts)){this.onPick(o.pick,o);return}
      if(it.kind==='dot'&&Math.hypot(x-it.p[0],y-it.p[1])<Math.max(it.r,8*this.dpr)){this.onPick(o.pick,o);return}
      if(it.kind==='label'&&it.box&&x>=it.box[0]&&x<=it.box[0]+it.box[2]&&y>=it.box[1]&&y<=it.box[1]+it.box[3]){this.onPick(o.pick,o);return}
    }
  }
}
function clipNear(poly,near){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];const ia=a[2]>=near,ib=b[2]>=near;
  if(ia)out.push(a);if(ia!==ib){const t=(near-a[2])/(b[2]-a[2]);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,near])}}return out}
function inPoly(x,y,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){if(((p[i][1]>y)!==(p[j][1]>y))&&(x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0]))c=!c}return c}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
window.Mini3D=Mini3D;window.G3=G;window.V3=V;
})();
