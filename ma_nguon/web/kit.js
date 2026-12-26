import * as T from './node_modules/three/build/three.module.js';
export {T};
export const V=(x,y,z)=>new T.Vector3(x,y,z), cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,u)=>a+(b-a)*u, sm=u=>{u=cl(u);return u*u*(3-2*u)};
let seed=7; export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}; export const reseed=n=>{seed=n};
const mc={};
export const M=(c,o={})=>{const k=c+JSON.stringify(o);return mc[k]||(mc[k]=new T.MeshStandardMaterial({color:c,roughness:.85,...o}))};
export const G=(c,i=1)=>M('#000',{emissive:c,emissiveIntensity:i});
export const add=(p,m,x=0,y=0,z=0)=>{m.position.set(x,y,z);p.add(m);return m};
const sh=m=>{m.castShadow=m.receiveShadow=true;return m};
export const box=(p,w,h,d,m,x,y,z)=>add(p,sh(new T.Mesh(new T.BoxGeometry(w,h,d),m)),x,y,z);
export const cyl=(p,r1,r2,h,m,x,y,z,n=14)=>add(p,sh(new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),m)),x,y,z);
export const sph=(p,r,m,x,y,z,n=14)=>add(p,sh(new T.Mesh(new T.SphereGeometry(r,n,Math.max(8,n*.7|0)),m)),x,y,z);
export const cap=(p,r,l,m,x,y,z)=>add(p,sh(new T.Mesh(new T.CapsuleGeometry(r,l,4,10),m)),x,y,z);
export function tex(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;t.g=g;t.c=c;return t}
export const noiseTex=(base,amp,rx,ry,n=9000)=>tex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){const v=rnd()>.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${rnd()*amp})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}},rx,ry);
export const plankTex=(a,b,rx,ry)=>tex(256,256,(g,w,h)=>{for(let i=0;i<8;i++){for(let j=0;j<2;j++){g.fillStyle=rnd()>.5?a:b;g.fillRect(i*32,j*128+(i%2)*64-64,31,127);g.fillRect(i*32,j*128+(i%2)*64+64,31,127)}}for(let i=0;i<900;i++){g.fillStyle=`rgba(0,0,0,${rnd()*.12})`;g.fillRect(rnd()*w,rnd()*h,1,8+rnd()*26)}},rx,ry);
export const sidingTex=(c,rx,ry)=>tex(64,256,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let i=0;i<16;i++){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,i*16,w,2);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(0,i*16+2,w,3)}},rx,ry);
export const brickTex=(rx,ry)=>tex(256,256,(g,w,h)=>{g.fillStyle='#8d8078';g.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let c=-1;c<8;c++){const s=60+rnd()*30|0;g.fillStyle=`rgb(${s+72},${s+8},${s-8})`;g.fillRect(c*32+(r%2)*16+1,r*16+1,30,14)}},rx,ry);
export function person(o={}){ // faceless mannequin
 const g=new T.Group(),sk=M(o.skin||'#c9a58c'),top=M(o.top||'#55617a'),bot=M(o.bot||'#2b2f3a'),h=new T.Group();g.head=h;h.position.y=1.5;g.add(h);
 const all=o.glow?G(o.glow,o.gi||1.1):null;const a=x=>all||x;
 sph(h,.115,a(o.mask?M('#0b0b0d'):sk),0,.1,0,18).scale.set(.9,1.18,1);
 if(o.mask){box(h,.17,.045,.04,sk,0,.125,.1);box(h,.055,.014,.02,M('#120c08'),-.04,.143,.122);box(h,.055,.014,.02,M('#120c08'),.04,.143,.122)}
 if(o.hair&&!all){const m=M(o.hair);sph(h,.125,m,0,.13,-.022,16).scale.set(.98,1.08,1);if(o.long){cap(h,.085,.2,m,0,-.03,-.075).scale.set(1.25,1,.6)}}
 if(o.hood)sph(h,.145,M('#0b0b0d'),0,.11,-.035,16).scale.set(1,1.15,1);
 cyl(g,.045,.055,.12,a(sk),0,1.47,0,10);
 const t=cap(g,.155,.32,a(top),0,1.16,0);t.scale.set(1.12,1,.72);g.torso=t;
 const hp=cap(g,.14,.06,a(bot),0,.9,0);hp.scale.set(1.08,1,.8);
 const limb=(x,y,l1,l2,r,m1,m2)=>{const u=new T.Group();u.position.set(x,y,0);g.add(u);cap(u,r,l1-r,a(m1),0,-l1/2,0);const k=new T.Group();k.position.y=-l1;u.add(k);cap(k,r*.86,l2-r,a(m2),0,-l2/2,0);u.k=k;return u};
 g.al=limb(-.215,1.36,.29,.27,.05,top,top);g.ar=limb(.215,1.36,.29,.27,.05,top,top);
 for(const k of[g.al,g.ar])sph(k.k,.047,a(o.glove?M('#0a0a0a'):sk),0,-.3,0,10);
 g.ll=limb(-.095,.88,.43,.41,.072,bot,bot);g.lr=limb(.095,.88,.43,.41,.072,bot,bot);
 for(const k of[g.ll,g.lr])box(k.k,.1,.07,.25,a(M('#17181c')),0,-.42,.05);
 g.scale.setScalar(o.s||1);return g}
export function pose(g,k,p=0){const s=Math.sin(p);const z=(l,a,b)=>{l.rotation.x=a;l.k.rotation.x=b};
 g.al.rotation.z=-.07;g.ar.rotation.z=.07;g.head.rotation.x=0;
 if(k=='walk'){z(g.ll,s*.5,Math.max(0,-Math.cos(p))*.7);z(g.lr,-s*.5,Math.max(0,Math.cos(p))*.7);z(g.al,-s*.4,-.25);z(g.ar,s*.4,-.25);g.position.y=(g.by||0)+Math.abs(Math.cos(p))*.03}
 else if(k=='phone'){z(g.ll,0,0);z(g.lr,0,0);z(g.al,0,-.1);z(g.ar,-.65,-1.55);g.head.rotation.x=.42}
 else if(k=='sit'){z(g.ll,-1.5,1.5);z(g.lr,-1.5,1.5);z(g.al,-.5,-.8);z(g.ar,-.5,-.8);g.head.rotation.x=.12+.03*s}
 else if(k=='stand'){z(g.ll,0,0);z(g.lr,0,0);z(g.al,.03*s,-.12);z(g.ar,-.03*s,-.12);g.head.rotation.y=.18*Math.sin(p*.7)}
 else if(k=='hold'){z(g.ll,0,0);z(g.lr,0,0);z(g.al,-.75,-.8);z(g.ar,-.75,-.8);g.head.rotation.x=.3}
 else if(k=='talk'){z(g.ll,0,0);z(g.lr,0,0);z(g.al,-.2,-.9);z(g.ar,-.35-.15*s,-1.2-.25*s);g.head.rotation.y=.15*s}}
export function car(o={}){const g=new T.Group(),paint=M(o.c||'#e9ebee',{roughness:.28,metalness:.35}),gl=M('#0a0e14',{roughness:.08,metalness:.6});
 const ex=(pts,w,m,b)=>{const s=new T.Shape();s.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)pts[i].length==4?s.quadraticCurveTo(...pts[i]):s.lineTo(...pts[i]);const e=new T.ExtrudeGeometry(s,{depth:w-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:8});e.translate(0,0,-(w-2*b)/2);const k=sh(new T.Mesh(e,m));g.add(k);return k};
 ex([[-2.2,.32],[-2.22,.75],[-2.12,.93],[-1.55,.98],[1.0,.96],[2.0,.8,2.17,.62],[2.2,.32]],1.78,paint,.08);
 ex([[-1.62,.95],[-1.0,1.36,-.75,1.38],[.1,1.4],[.35,1.38,1.12,.95]],1.5,gl,.08);
 ex([[-1.05,1.36],[-.75,1.42],[.05,1.43],[.3,1.36]],1.42,paint,.05);
 for(const z of[-.8,.8]){box(g,.07,.46,.04,paint,-.3,1.16,z*.99).rotation.x=z*.1}
 for(const x of[-1.35,1.38])for(const z of[-.86,.86]){const w=cyl(g,.33,.33,.2,M('#0c0c0e'),x,.33,z,20);w.rotation.x=Math.PI/2;const r=cyl(g,.2,.2,.21,M('#9aa0a8',{metalness:.7,roughness:.35}),x,.33,z,10);r.rotation.x=Math.PI/2}
 const on=o.off?.05:1;for(const z of[-.62,.62]){box(g,.06,.13,.36,G('#fff2d0',3.4*on),2.2,.66,z);box(g,.06,.12,.36,G('#ff1a12',1.8*on),-2.24,.8,z)}
 box(g,.05,.14,.42,M('#d8d8d8'),2.27,.42,0);
 if(!o.off&&o.beam!==0){const l=new T.SpotLight('#ffeccb',90,26,.5,.7,1.6);l.position.set(2.2,.75,0);l.target.position.set(12,-.6,0);g.add(l,l.target);g.beam=l}
 if(o.police){box(g,1.7,.3,1.83,M('#11131a',{roughness:.3}),-.2,.72,0);const a=box(g,.24,.13,.6,G('#ff2020',3),-.35,1.52,-.35),b=box(g,.24,.13,.6,G('#2550ff',3),-.35,1.52,.35);const L1=add(g,new T.PointLight('#ff2020',0,22,1.6),-.35,2.1,-.6),L2=add(g,new T.PointLight('#2a58ff',0,22,1.6),-.35,2.1,.6);
  g.blink=t=>{const p=Math.floor(t*3.2+(o.ph||0))%2;a.material=p?G('#ff2020',5):G('#ff2020',.15);b.material=p?G('#2550ff',.15):G('#2550ff',5);L1.intensity=p?15:0;L2.intensity=p?0:22}}
 return g}
export function tree(p,x,y,z,s=1,pine=1,c){const g=new T.Group();if(pine){cyl(g,.1,.16,1,M('#3a2b20'),0,.5,0,7);for(let i=0;i<4;i++)cyl(g,.02,1.35-i*.28,1.5,M(c||'#1f3a2c'),0,1.5+i*.85,0,9)}else{cyl(g,.1,.2,2,M('#43332a'),0,1,0,7);for(let i=0;i<5;i++)sph(g,.85+rnd()*.35,M(c||'#6d4a22'),(rnd()-.5)*1.4,2.5+rnd()*1.1,(rnd()-.5)*1.4,9)}g.scale.setScalar(s);return add(p,g,x,y,z)}
export function lamp(p,x,y,z,on=1,rot=0){const g=new T.Group();cyl(g,.05,.08,5,M('#23262b',{metalness:.6}),0,2.5,0,8);box(g,.08,.08,1.3,M('#23262b'),0,5,.55);box(g,.26,.1,.5,G('#ffb765',on*4),0,4.93,1.1);g.rotation.y=rot;add(p,g,x,y,z);if(on){const l=new T.PointLight('#ffab58',on*46,17,1.7);l.position.set(0,4.6,1.1);g.add(l)}return g}
export function bed(p,x,y,z,c='#5b6b86',r=0,w=1.4){const g=new T.Group();box(g,w,.3,2,M('#4b382c'),0,.17,0);box(g,w-.06,.2,1.94,M('#d9d6cf'),0,.4,0);box(g,w,.14,1.35,M(c),0,.5,.33);box(g,w*.4,.13,.36,M('#efece6'),-w*.24,.56,-.72);box(g,w*.4,.13,.36,M('#efece6'),w*.24,.56,-.72);box(g,w,.75,.08,M('#4b382c'),0,.45,-1);g.rotation.y=r;return add(p,g,x,y,z)}
export const plane=(p,w,h,m,x,y,z,rx=-Math.PI/2)=>{const k=new T.Mesh(new T.PlaneGeometry(w,h),m);k.rotation.x=rx;k.receiveShadow=true;return add(p,k,x,y,z)};
export function txt(p,s,h,x,y,z,o={}){const f=`${o.w||600} 60px ${o.f||'BV'}, BVv, sans-serif`;const t=tex(8,8,()=>{});const g=t.g;g.font=f;const w=g.measureText(s).width+24;t.c.width=w;t.c.height=84;g.font=f;if(o.bg){g.fillStyle=o.bg;g.fillRect(0,0,w,84)}g.fillStyle=o.c||'#fff';g.textBaseline='middle';g.fillText(s,12,45);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.minFilter=T.LinearFilter;const m=new T.Mesh(new T.PlaneGeometry(h*w/84,h),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,side:o.ds?2:0}));if(o.flat)m.rotation.x=-Math.PI/2;return add(p,m,x,y,z)}
export function light(s,{sky='#8fa6d8',gr='#1a1410',h=.5,key='#fff',ki=2,kp=[6,10,6],kt=[0,0,0],sz=10,fog,fn=10,ff=60,bg='#07090d',map=1024}={}){s.background=new T.Color(bg);if(fog)s.fog=new T.Fog(fog,fn,ff);s.add(new T.HemisphereLight(sky,gr,h));const d=new T.DirectionalLight(key,ki);d.position.set(...kp);d.target.position.set(...kt);d.castShadow=true;d.shadow.mapSize.set(map,map);const c=d.shadow.camera;c.left=c.bottom=-sz;c.right=c.top=sz;c.near=.5;c.far=60;d.shadow.bias=-.0006;d.shadow.normalBias=.03;s.add(d,d.target);s.key=d;return d}
