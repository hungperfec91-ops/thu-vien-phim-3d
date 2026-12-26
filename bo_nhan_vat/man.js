import {T,M,G,box,sph,cap,cyl,tex,add,cl,lerp,sm} from './kit.js';
const gs=(x,s)=>Math.exp(-x*x/(2*s*s)), cache={}, memo=(k,f)=>cache[k]||(cache[k]=f());
const shade=(c,f)=>'#'+new T.Color(c).lerp(new T.Color(f<0?'#000':'#fff'),Math.abs(f)).getHexString();
const sd=m=>{m.castShadow=m.receiveShadow=true;return m};
// khối bo tròn từ các vòng [y,rx,rz,dz]
function loft(R,seg=28,ex=2,front){const P=[],I=[],U=[],n=R.length;
 for(let i=0;i<n;i++)for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2,c=Math.sin(a),s=Math.cos(a),p=2/ex,[y,rx,rz,dz=0,dx=0]=R[i];const x=Math.sign(c)*Math.abs(c)**p*rx+dx,z=Math.sign(s)*Math.abs(s)**p*rz+dz;P.push(x,y,z);
  if(front){const v=(y-front[0])/(front[1]-front[0]);U.push(s>-.05?cl(x/front[2]*.25+.25,.01,.49):cl(.75-x/front[2]*.25,.51,.99),v)}else U.push(j/seg,i/(n-1))}
 for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;R[n-1][0]>R[0][0]?I.push(a,a+1,b,b,a+1,b+1):I.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 const N=g.attributes.normal;for(let i=0;i<n;i++){const a=i*(seg+1),b=a+seg;const v=new T.Vector3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}return g}
// hình đầu: toạ độ theo hướng nhìn, mặt quay về +z
function headP(nx,ny,nz,f){let x=nx*.079,y=ny*.122,z=nz*.1;const d=Math.max(0,-ny),F=cl(nz*1.6);
 x*=1-(f?.42:.34)*d**1.7;if(nz>0)z*=1-.13*d*d;else z*=1-.42*d**1.4;if(ny>0){x*=1+.05*ny*(1-ny);z*=1+.04*ny}
 x*=1+(f?.05:.15)*gs(ny+.74,.17)*F-(f?.0:.02)*gs(ny+.3,.2);x*=1-.04*gs(y-.012,.016)*F;
 z+=F*((f?.004:.007)*gs(y-.036,.009)*gs(x,.036)-.0115*gs(y-.013,.011)*(gs(x-.031,.013)+gs(x+.031,.013))+.0045*gs(y+.018,.016)*(gs(x-.043,.014)+gs(x+.043,.014)));
 const nb=cl((.026-y)/.052);if(y<.032&&y>-.05)z+=F*gs(x,lerp(.0062,.0095,nb))*lerp(.006,f?.019:.0225,nb**1.3)*(y<-.026?cl((y+.041)/.013):1);
 z+=F*(.004*gs(y+.022,.006)*(gs(x-.0115,.005)+gs(x+.0115,.005))+(f?.0058:.004)*gs(y+.0525,.0042)*gs(x,.013)+(f?.0066:.005)*gs(y+.0625,.0046)*gs(x,.0125)-.004*gs(y+.0575,.0022)*gs(x,.018)-.003*gs(y+.077,.005)*gs(x,.014)+(f?.005:.008)*gs(y+.096,.012)*gs(x,.018));
 return[x,y,z]}
function headGeo(f,hair,lo){const W=lo?56:104,H=lo?44:92,P=[],U=[],I=[];
 for(let i=0;i<=H;i++)for(let j=0;j<=W;j++){const u=j/W*2-1,a=Math.PI*(u*.62+.38*u*u*u),b=i/H*Math.PI,nx=Math.sin(a)*Math.sin(b),ny=Math.cos(b),nz=Math.cos(a)*Math.sin(b);let[x,y,z]=headP(nx,ny,nz,f);
  if(hair){const ax=Math.abs(x),L=hair==2,fr=cl((nz+.12)/.5),th=Math.atan2(x,y+.055);let line=lerp(L?-.2:-.07,.066-.55*Math.max(0,ax-.036)+.0022*Math.sin(x*60+1)+.0016*Math.sin(x*190),fr);if(!L){line=lerp(line,.022,cl(1-Math.abs(nz-.0)/.2)*cl(ax/.05));if(nz>.12&&nz<.34&&ax>.05)line=lerp(line,-.012,1-Math.abs(nz-.23)/.11)}
   const k=sm((y-line)/.014+.3),st=.0007*Math.sin(th*46)+.0006*Math.sin(th*97+z*30),top=cl((y-.03)/.07),vol=(L?.012:.0065)+(L?.012:.0095)*top+(L?0:.0055*top*cl(nz*1.3)*(1+.5*Math.sin(th*1.6+.7)))+st,o=lerp(-.008,vol,k);x+=nx*o;z+=nz*o;y+=ny*o;
   if(L&&ny<.15&&nz<.42){const q=cl((.15-ny)/1.0);y-=q*.125;const e=sm((.42-nz)/.35);x=lerp(x,Math.sin(a)*(.093+.012*q),e*q*.95+.0*e);z=lerp(z,Math.cos(a)*.085-.022,e*q*.95)}}
  P.push(x,y,z);hair?U.push(Math.atan2(x,y+.055)/6.2832+.5,z*2.2):U.push(cl(x/.2+.5),cl((y+.14)/.28))}
 for(let i=0;i<H;i++)for(let j=0;j<W;j++){const a=i*(W+1)+j,b=a+W+1;I.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
const X=x=>(x/.2+.5)*1024,Y=y=>(1-(y+.14)/.28)*1024;
function faceTex(sk,f,hair,old,mask){return tex(1024,1024,(g)=>{const el=(x,y,rx,ry,c,b=0)=>{g.save();g.filter=b?`blur(${b}px)`:'none';g.fillStyle=c;g.beginPath();g.ellipse(X(x),Y(y),rx*5120,ry*3657,0,0,7);g.fill();g.restore()};
 g.fillStyle=sk;g.fillRect(0,0,1024,1024);for(const s of[-1,1]){el(s*.045,-.022,.017,.015,f?'rgba(214,92,84,.17)':'rgba(190,84,66,.1)',26);el(s*.031,.013,.018,.011,'rgba(92,48,38,.3)',14)}
 el(0,-.03,.012,.009,'rgba(200,90,70,.16)',14);if(!f&&!old){el(0,-.082,.05,.033,'rgba(60,48,46,.2)',30);el(0,-.045,.02,.004,'rgba(60,48,46,.16)',10)}
 const hc=old?'#b9b4ac':shade(hair||'#2b1d14',-.25);g.strokeStyle=hc;g.lineCap='round';
 for(const s of[-1,1])for(let i=0;i<34;i++){const u=i/33,x=s*lerp(.013,.05,u),y=.0325+(f?.0055:.0032)*Math.sin(u*2.5)-.0035*u;g.globalAlpha=.75;g.lineWidth=(f?4.5:8)*(1-.6*u);g.beginPath();g.moveTo(X(x),Y(y-.0022));g.lineTo(X(x+s*.004),Y(y+(f?.0014:.003)));g.stroke()}g.globalAlpha=1;
 const lip=f?'#a8433f':shade('#a8655a',old?.08:-.02);g.save();g.filter='blur(2.5px)';g.fillStyle=lip;g.beginPath();g.moveTo(X(-.0225),Y(-.0575));g.quadraticCurveTo(X(-.01),Y(-.0495),X(-.004),Y(-.0492));g.lineTo(X(0),Y(-.0508));g.lineTo(X(.004),Y(-.0492));g.quadraticCurveTo(X(.01),Y(-.0495),X(.0225),Y(-.0575));g.quadraticCurveTo(X(0),Y(-.0745),X(-.0225),Y(-.0575));g.fill();g.restore();
 g.strokeStyle='rgba(60,20,18,.75)';g.lineWidth=4;g.beginPath();g.moveTo(X(-.0225),Y(-.0572));g.quadraticCurveTo(X(0),Y(-.0592),X(.0225),Y(-.0572));g.stroke();
 for(const s of[-1,1])el(s*.0065,-.0385,.0034,.0018,'rgba(50,20,16,.75)',3);
 if(old){g.strokeStyle='rgba(95,55,42,.4)';g.lineWidth=4;g.filter='blur(2px)';for(const y of[.053,.062,.071]){g.beginPath();g.moveTo(X(-.034),Y(y));g.quadraticCurveTo(X(0),Y(y+.005),X(.034),Y(y));g.stroke()}for(const s of[-1,1]){g.beginPath();g.moveTo(X(s*.015),Y(-.03));g.quadraticCurveTo(X(s*.03),Y(-.045),X(s*.03),Y(-.064));g.stroke();for(const q of[-.004,0,.004]){g.beginPath();g.moveTo(X(s*.049),Y(.011+q*.6));g.lineTo(X(s*.06),Y(.011+q*2.2));g.stroke()}g.beginPath();g.moveTo(X(s*.02),Y(-.003));g.quadraticCurveTo(X(s*.032),Y(-.009),X(s*.045),Y(-.002));g.stroke()}g.filter='none'}
 if(mask){const c=document.createElement('canvas');c.width=c.height=1024;const q=c.getContext('2d');q.fillStyle='#17171b';q.fillRect(0,0,1024,1024);q.strokeStyle='rgba(255,255,255,.05)';q.lineWidth=3;for(let i=0;i<1024;i+=10){q.beginPath();q.moveTo(i,0);q.lineTo(i,1024);q.stroke()}q.globalCompositeOperation='destination-out';for(const[x,y,a,b]of[[-.031,.013,.0205,.0125],[.031,.013,.0205,.0125],[0,-.0575,.024,.0105]]){q.beginPath();q.ellipse(X(x),Y(y),a*5120,b*3657,0,0,7);q.fill()}g.drawImage(c,0,0)}})}
// mặt trước áo (nửa trái ảnh) và lưng (nửa phải)
function topTex(fit,c,f){return tex(1024,768,(g,W,H)=>{const x=v=>256+v*256/.2,y=v=>(1-(v-.78)/.7)*H,ln=(p,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();p.forEach((q,i)=>i?g.lineTo(x(q[0]),y(q[1])):g.moveTo(x(q[0]),y(q[1])));g.stroke()},po=(p,col)=>{g.fillStyle=col;g.beginPath();p.forEach((q,i)=>i?g.lineTo(x(q[0]),y(q[1])):g.moveTo(x(q[0]),y(q[1])));g.closePath();g.fill()},dot=(a,b,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x(a),y(b),r,0,7);g.fill()};
 g.fillStyle=c;g.fillRect(0,0,W,H);for(let i=0;i<W;i+=4){g.fillStyle=`rgba(${i%8?'0,0,0':'255,255,255'},.035)`;g.fillRect(i,0,2,H)}for(let i=0;i<H;i+=4){g.fillStyle=`rgba(0,0,0,${i%8?.03:0})`;g.fillRect(0,i,W,2)}
 const dk=shade(c,-.4),lt=shade(c,.03);g.filter='blur(7px)';for(const s of[-1,1]){ln([[s*.15,1.27],[s*.07,1.2],[s*.03,1.12]],'rgba(0,0,0,.14)',12);ln([[s*.13,1.04],[s*.06,.99],[s*.02,1.0]],'rgba(0,0,0,.16)',12);ln([[s*.14,.98],[s*.07,.94]],'rgba(0,0,0,.14)',10)}g.filter='none';
 if(fit=='suit'){po([[-.075,1.47],[.075,1.47],[.006,1.1],[-.006,1.1]],'#e9e6df');po([[-.013,1.44],[.013,1.44],[.009,1.41],[.017,1.17],[0,1.12],[-.017,1.17],[-.009,1.41]],f?'#e9e6df':'#6e2323');for(const s of[-1,1]){po([[s*.06,1.48],[s*.1,1.4],[s*.078,1.36],[s*.095,1.345],[s*.004,1.09],[s*.002,1.12]],lt);ln([[s*.1,1.4],[s*.078,1.36],[s*.095,1.345],[s*.004,1.09]],dk,3);ln([[s*.075,.97],[s*.135,.98]],dk,5)}ln([[0,1.1],[.004,.95],[.02,.8]],dk,4);dot(-.008,1.06,6,'#15120f');dot(-.006,.97,6,'#15120f');po([[.075,1.275],[.12,1.285],[.12,1.297],[.075,1.287]],'#e9e6df')}
 else if(fit=='police'){po([[-.013,1.45],[.013,1.45],[.009,1.42],[.016,1.17],[0,1.13],[-.016,1.17],[-.009,1.42]],'#0b0d14');for(const s of[-1,1]){po([[s*.045,1.2],[s*.12,1.2],[s*.12,1.285],[s*.045,1.285]],shade(c,.012));ln([[s*.045,1.2],[s*.12,1.2],[s*.12,1.285],[s*.045,1.285],[s*.045,1.2]],dk,3);ln([[s*.045,1.262],[s*.082,1.25],[s*.12,1.262]],dk,3);dot(s*.082,1.258,4,'#c9a552')}ln([[0,1.12],[0,.8]],dk,3);const a=x(.082),b=y(1.325);g.fillStyle='#d9b04a';g.beginPath();for(let i=0;i<14;i++){const r=i%2?12:21,t=i*Math.PI/7;g.lineTo(a+r*Math.sin(t),b-r*Math.cos(t))}g.fill();g.fillStyle='#8a6a20';g.beginPath();g.arc(a,b,7,0,7);g.fill();g.fillStyle='#d9b04a';g.fillRect(x(-.115),y(1.306),66,9)}
 else if(fit=='dark'){ln([[0,1.46],[0,.8]],'#5a5d66',4);for(const s of[-1,1])ln([[s*.07,.95],[s*.12,1.02]],'#000',5)}
 else if(fit=='suitw'||fit=='blouse'){const sk='#d8ab8f';po([[-.05,1.48],[.05,1.48],[.026,1.375],[0,1.345],[-.026,1.375]],f||sk);ln([[-.052,1.48],[-.027,1.375],[0,1.343],[.027,1.375],[.052,1.48]],dk,5);for(const s of[-1,1]){g.filter='blur(9px)';ln([[s*.025,1.2],[s*.07,1.18],[s*.115,1.21]],'rgba(0,0,0,.2)',14);g.filter='none'}}
 else if(fit=='lab'){po([[-.05,1.48],[.05,1.48],[0,1.28]],'#5f7f95');for(const s of[-1,1]){po([[s*.05,1.48],[s*.085,1.38],[s*.004,1.2],[0,1.28]],shade(c,-.06));ln([[s*.05,.98],[s*.12,.98]],'#9aa4ad',4)}ln([[0,1.2],[0,.8]],'#9aa4ad',4);for(const v of[1.13,1.03,.93])dot(.009,v,6,'#8b949c')}
 else{po([[-.03,1.48],[.03,1.48],[0,1.4]],f||'#d8ab8f');ln([[.0,1.4],[0,.8]],dk,3);ln([[.02,1.4],[.02,.8]],'rgba(0,0,0,.18)',2);for(let v=1.37;v>.86;v-=.085)dot(.01,v,5,shade(c,.55));po([[.05,1.21],[.115,1.21],[.115,1.29],[.05,1.29]],shade(c,.04));ln([[.05,1.29],[.05,1.21],[.115,1.21],[.115,1.29],[.05,1.29]],dk,2.5)}})}
const STR=()=>memo('str',()=>tex(1024,64,(g,W,H)=>{g.fillStyle='#d8d8d8';g.fillRect(0,0,W,H);for(let i=0;i<1500;i++){const v=Math.random()>.5?255:20;g.fillStyle=`rgba(${v},${v},${v},${Math.random()*.3})`;g.fillRect(Math.random()*W,0,.6+Math.random()*1.6,H)}}));
const SUIT='#4a4238 #6b6048 #161a22 #8a8f98 #2a2f3a #3a3a44 #2a3440 #5a5448 #4a4a55 #5a3a3a #3a4a5a #5a5545 #0c0c10'.split(' ');
export function person(o={}){const g=new T.Group(),h=new T.Group(),f=o.fem??!!o.long,sk=o.skin||(f?'#e0b496':'#d2a383'),tc=o.top||'#55617a',bc=o.bot||(f?'#353a4c':'#2b2f3a'),gl=o.glow?G(o.glow,o.gi||1.1):null,a=x=>gl||x,lo=!!o.glow||o.lo;
 const old=o.old??(!!o.hair&&(()=>{const c=new T.Color(o.hair).getHSL({});return c.s<.2&&c.l>.38})());
 const fit=o.fit||(o.mask?'dark':tc=='#1d2740'?'police':o.glove&&/^#e/.test(tc)?'lab':SUIT.includes(tc)&&!f?'suit':f?'blouse':'shirt');
 const skM=M(sk,{roughness:.62}),topP=M(tc,{roughness:.9}),bot=M(bc,{roughness:.92}),slv=topP;
 g.head=h;h.position.y=1.5;g.add(h);const H=new T.Group();H.position.y=.088;h.add(H);if(!o.child)H.scale.setScalar(f?.95:1);else H.scale.setScalar(1.16);
 const mk=o.mask?1:0,hk=o.hair||'#2b1d14';
 add(H,sd(new T.Mesh(memo('H'+f+lo,()=>headGeo(f,0,lo)),a(gl?0:memo('F'+[sk,f,hk,old,mk],()=>new T.MeshStandardMaterial({map:faceTex(sk,f,hk,old,mk),roughness:mk?.95:.58}))))));
 if(!gl){const ir=memo('eye'+(o.eye||''),()=>new T.MeshStandardMaterial({roughness:.12,map:tex(256,128,(q,W,Hh)=>{q.fillStyle='#efeae4';q.fillRect(0,0,W,Hh);const e=(r,c)=>{q.fillStyle=c;q.beginPath();q.ellipse(64,64,r,r*1.0,0,0,7);q.fill()};e(25,'#24160f');e(22,o.eye||'#6b4526');e(11,'#070504');q.fillStyle='#fff';q.beginPath();q.arc(70,56,4,0,7);q.fill()})})),lid=M(mk?sk:shade(sk,-.3),{roughness:.7});
  for(const s of[-1,1]){const E=new T.Group();E.position.set(s*.0305,.0125,.0735);H.add(E);add(E,new T.Mesh(memo('eg',()=>new T.SphereGeometry(.0128,24,16)),ir));const l=add(E,new T.Mesh(memo('lg'+f+old,()=>new T.SphereGeometry(.0139,22,10,0,Math.PI*2,0,old?1.27:f?1.13:1.22)),lid));l.rotation.x=.16;const d=add(E,new T.Mesh(memo('ld',()=>new T.SphereGeometry(.0136,22,8,0,Math.PI*2,1.9,1.18)),lid));d.rotation.x=-.06;
   const w=add(E,new T.Mesh(memo('lash'+f,()=>new T.TorusGeometry(.0137,f?.0011:.0007,5,18,2.5)),M('#1a100c')),0,.0052,.0004);w.rotation.set(-1.45,0,.32);
   if(!mk&&!(f&&o.long)){const e=sph(H,.02,skM,s*.077,-.002,-.006,14);e.scale.set(.34,1.12,.72);e.rotation.y=s*.35}}}
 if(!mk&&o.hair)add(H,sd(new T.Mesh(memo('hair'+(o.long?2:1)+f+lo,()=>headGeo(f,o.long?2:1,lo)),a(gl?0:memo('hm'+hk,()=>new T.MeshStandardMaterial({color:hk,roughness:.55,side:2,map:STR()}))))));
 if(o.stache&&!gl)for(const s of[-1,1]){const m=cap(H,.0052,.017,M(shade(hk,-.1)),s*.0115,-.045,.0985);m.rotation.set(.1,s*.35,1.25*s)}
 if(o.hood){const m=sph(H,.128,a(M('#101014')),0,.006,-.03,26);m.scale.set(.86,1.13,.98)}
 add(g,sd(new T.Mesh(memo('neck'+f,()=>loft([[1.38,.07,.06,-.012],[1.43,f?.046:.056,f?.048:.056,-.012],[1.49,f?.042:.053,f?.046:.055,-.006],[1.55,f?.045:.056,.056,0]],20)),a(mk?M('#17171b'):skM))));
 const sh=f?.9:1,wa=f?.80:1,R=[[.80,.158*(f?1.04:1),.118],[.83,.162*(f?1.04:1),.122],[.93,.156,.118],[1.03,.149*wa,.108*(f?.88:1)],[1.12,.157*(f?.87:1),.113,.004],[1.21,.171*sh,.123*(f?1.04:1),f?.014:.006],[1.29,.182*sh,.118,.002],[1.35,.182*sh,.102,-.006],[1.385,.163*sh,.088,-.011],[1.412,.122*sh,.075,-.014],[1.436,f?.07:.084,f?.06:.069,-.013],[1.452,f?.05:.061,f?.052:.06,-.011]];
 const t=add(g,sd(new T.Mesh(memo('T'+f,()=>loft(R,40,2.35,[.78,1.48,.2])),a(gl?0:memo('C'+[fit,tc,f&&sk],()=>new T.MeshStandardMaterial({map:topTex(fit,tc,f&&sk),roughness:.88}))))));g.torso=t;
 if(!gl&&(!f||fit=='police')&&fit!='dark'&&fit!='lab'){const cM=fit=='suit'?M('#e9e6df'):M(shade(tc,.02),{side:2});const c=add(g,new T.Mesh(memo('col',()=>loft([[1.425,.071,.071,-.012],[1.462,.063,.066,-.012],[1.468,.06,.063,-.012],[1.44,.058,.06,-.012]],24)),cM));for(const s of[-1,1]){const q=new T.Shape();q.moveTo(0,0);q.lineTo(s*.042,.012);q.lineTo(s*.036,-.044);q.lineTo(s*.004,-.01);const m=add(g,new T.Mesh(new T.ShapeGeometry(q),M(cM.color?'#'+cM.color.getHexString():'#fff',{side:2})),s*.004,1.461,.0615);m.rotation.set(-.36,s*.5,0)}}
 if(fit=='dark'&&!gl)add(g,new T.Mesh(memo('hc',()=>loft([[1.4,.09,.082,-.012],[1.47,.075,.078,-.012],[1.485,.068,.07,-.012],[1.45,.066,.066,-.012]],24)),topP));
 add(g,sd(new T.Mesh(memo('hip'+f,()=>loft([[.775,.05,.06],[.79,.11,.075],[.82,.15,.088],[.87,.16*(f?1.03:1),.106],[.95,.15,.112]],30,2.2)),a(bot))));
 if(!gl&&tc!='#c2662c'&&(fit=='shirt'||fit=='police')){add(g,sd(new T.Mesh(memo('belt',()=>loft([[.905,.158,.12],[.908,.163,.125],[.943,.161,.124],[.946,.155,.118]],32,2.3)),M('#15110e',{roughness:.45}))));box(g,.036,.03,.008,M('#c9a552',{metalness:.7,roughness:.3}),0,.925,.127);if(fit=='police'){const lk=M('#121014',{roughness:.42});box(g,.034,.13,.075,lk,.172,.865,0);box(g,.02,.05,.034,M('#2a2622',{roughness:.6}),.176,.955,-.006).rotation.x=.25;for(const x of[-.075,-.112])box(g,.03,.052,.026,lk,x,.922,x<-.1?.104:.122).rotation.y=x*3;cyl(g,.017,.017,.2,M('#1a1a1f',{roughness:.4}),-.172,.86,.02,12);const hc=add(g,new T.Mesh(new T.TorusGeometry(.024,.0042,8,20),M('#c4c9d0',{metalness:.9,roughness:.2})),.09,.905,.122);hc.rotation.y=.4;
   box(g,.034,.05,.02,M('#17171c',{roughness:.5}),-.118,1.352,.07).rotation.set(-.35,-.3,0);cyl(g,.004,.004,.05,M('#17171c'),-.129,1.395,.05,8);box(g,.022,.003,.004,M('#8a8f98'),-.118,1.36,.082);box(g,.022,.003,.004,M('#8a8f98'),-.118,1.353,.0845)}
  t.geometry=memo('Tt'+f,()=>loft(R.filter(r=>r[0]>.9),40,2.35,[.78,1.48,.2]))}
 if(o.cap&&!gl){const c=M(o.capc||shade(tc,-.2),{roughness:.8}),vz=M('#0b0b0e',{roughness:.18}),gd=M('#d9b04a',{metalness:.75,roughness:.28}),K=new T.Group();K.position.set(0,.052,-.006);K.rotation.x=-.07;H.add(K);
  add(K,sd(new T.Mesh(memo('cap',()=>loft([[0,.0895,.112],[.034,.0905,.113],[.046,.103,.126],[.07,.128,.15,.002],[.079,.125,.147,.003],[.088,.1,.122,.006],[.093,.05,.065,.01],[.094,.002,.002,.012]],44)),c)));
  add(K,new T.Mesh(memo('band',()=>loft([[.002,.0915,.114],[.03,.0925,.115]],44)),M('#08080b',{roughness:.5,side:2})));add(K,new T.Mesh(memo('strap',()=>loft([[.004,.0935,.1165],[.012,.094,.117]],44)),gd));
  const vG=memo('visor',()=>{const P=[],I=[],n=30,m=8;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=lerp(-1.12,1.12,i/n),r=j/m*Math.pow(Math.cos(a*.98),.7),x=Math.sin(a),z=Math.cos(a);P.push(x*(.09+.012*r),.006-.03*r*r-.006*r,z*.113+.062*r)}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;I.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g});const vm=add(K,sd(new T.Mesh(vG,M('#0b0b0e',{roughness:.18,side:2}))));
  const st=new T.Shape();for(let i=0;i<14;i++){const r=i%2?.0115:.019,t=i*Math.PI/7;i?st.lineTo(r*Math.sin(t),r*Math.cos(t)):st.moveTo(0,r)}const b=add(K,new T.Mesh(new T.ExtrudeGeometry(st,{depth:.004,bevelEnabled:true,bevelSize:.0015,bevelThickness:.0015}),gd),0,.052,.13);b.rotation.x=.42;sph(K,.0065,M('#1f3c78',{roughness:.2}),0,.052,.137,12)}
 if(o.bun&&!gl){const m=memo('hm'+hk,()=>new T.MeshStandardMaterial({color:hk,roughness:.55,side:2,map:STR()}));sph(H,.036,m,0,-.03,-.108,18).scale.set(1.1,1,.85)}
 const shortS=o.short&&!gl;
 const limb=(x,y,l1,l2,m1,m2,A,B,k1)=>{const u=new T.Group();u.position.set(x,y,0);g.add(u);add(u,sd(new T.Mesh(memo(k1+'a',()=>loft(A,20)),a(m1))));const k=new T.Group();k.position.y=-l1;u.add(k);add(k,sd(new T.Mesh(memo(k1+'b',()=>loft(B,20)),a(m2))));u.k=k;return u};
 const q=f?.84:1,mA=side=>[[.05,.006,.006,0,-.045*side],[.046,.03*q,.034*q,0,-.036*side],[.03,.045*q,.05*q,0,-.018*side],[0,.052*q,.057*q,0,-.004*side],[-.07,.05*q,.054*q],[-.2,.043*q,.046*q],[-.29,.041*q,.044*q],[-.325,.028*q,.03*q],[-.335,.004,.004]];const Bz=[[.036,.004,.004],[.027,.028*q,.03*q],[0,.0405*q,.0435*q],[-.06,.0415*q,.0445*q],[-.17,.036*q,.038*q],[-.245,.033*q,.035*q],[-.25,.026*q,.028*q]];
 for(const[n,s]of[['al',-1],['ar',1]]){const L=g[n]=limb(s*(f?.168:.188),1.345,.29,.27,slv,shortS?skM:slv,mA(s),Bz,'arm'+f+s);
  if(fit=='police'&&!gl){const pt=sph(L,.03,M('#c9a552',{roughness:.7}),s*(.05*q),-.045,0,20);pt.scale.set(.16,1.2,.95);const p2=sph(L,.025,M('#16264e',{roughness:.7}),s*(.0525*q),-.045,0,20);p2.scale.set(.16,1.2,.95);0}
  if(fit=='suit'&&!gl)cyl(L.k,.031,.031,.02,M('#e9e6df'),0,-.255,0,16);
  const hm=a(o.glove?M(fit=='lab'?'#7fa8d8':'#101013',{roughness:.6}):skM),hd=new T.Group();hd.position.y=-.262;L.k.add(hd);hd.scale.setScalar(f?.88:1);
  cyl(hd,.022,.021,.04,hm,0,0,0,12).scale.set(.8,1,1.1);const p=sph(hd,.036,hm,0,-.045,0,16);p.scale.set(.44,1.15,1);
  for(let i=0;i<4;i++){const z=-.024+i*.0162,l=[.03,.038,.041,.036][i],F=new T.Group();F.position.set(0,-.077+Math.abs(i-1.7)*.003,z);F.rotation.z=s*-.22;hd.add(F);cap(F,.0078,l*.62,hm,0,-l*.42,0);const j=new T.Group();j.position.y=-l*.86;j.rotation.z=s*-.42;F.add(j);cap(j,.0071,l*.5,hm,0,-l*.34,0)}
  const th=cap(hd,.0092,.034,hm,s*-.011,-.047,.036);th.rotation.set(-.62,0,s*-.25)}
 const C=[[.05,.05,.06],[.02,.078,.095],[-.05,.082,.096],[-.12,.08,.09],[-.2,.073,.08],[-.36,.057,.061],[-.43,.053,.056,.002],[-.465,.034,.038],[-.475,.004,.004]],D=[[.045,.004,.004],[.035,.034,.036],[0,.053,.056,.002],[-.08,.055,.061,-.005],[-.2,.05,.054,-.005],[-.34,.047,.052],[-.392,.05,.058,.004],[-.396,.04,.046]];
 for(const[n,s]of[['ll',-1],['lr',1]]){const L=g[n]=limb(s*.083,.88,.43,.41,bot,bot,C,D,'leg');const sM=a(M(f&&fit!='police'?'#3a2320':'#15110f',{roughness:.35})),so=a(M('#0c0a09'));
  add(L.k,sd(new T.Mesh(memo('shoe',()=>loft([[-.447,.04,.114,.055],[-.43,.042,.117,.056],[-.412,.041,.112,.052],[-.392,.038,.09,.037],[-.372,.036,.064,.018],[-.35,.034,.045,.004],[-.33,.03,.036,0]],28,2.2)),sM)));add(L.k,sd(new T.Mesh(memo('sole',()=>loft([[-.462,.0,.0,.055],[-.461,.041,.117,.055],[-.446,.043,.12,.055],[-.445,.0,.0,.055]],28,2.2)),so)))}
 g.scale.setScalar(o.s||1);return g}

export const KHO={ // bộ nhân vật dùng chung
 canh_sat_nam:{fit:'police',top:'#24345c',bot:'#1c2540',hair:'#2b1d14',cap:1,eye:'#5a3d22'},
 canh_sat_nu:{fit:'police',fem:true,top:'#24345c',bot:'#1c2540',hair:'#4a2a18',cap:1,bun:1,eye:'#3f6a4a'},
 canh_sat_ria:{fit:'police',top:'#24345c',bot:'#1c2540',hair:'#5a3820',stache:1,eye:'#4a6a88',skin:'#dcae90'},
 canh_sat_gia:{fit:'police',top:'#24345c',bot:'#1c2540',hair:'#a8a29a',old:true,cap:1,eye:'#51708a'},
 tham_tu:{fit:'suit',top:'#4a4238',bot:'#2b2a2e',hair:'#2b1d14',eye:'#5a3d22'},
 tham_tu_gia:{fit:'suit',top:'#6b6048',bot:'#3a362e',hair:'#a8a8a8',old:true,eye:'#51708a'},
 ke_bit_mat:{top:'#0c0c0f',bot:'#0a0a0c',mask:1,hood:1,glove:1},
 phu_nu:{fit:'blouse',top:'#b98a9a',bot:'#4a4452',hair:'#8a5a34',long:1,eye:'#3f6a4a'},
 dan_ong:{fit:'shirt',top:'#6f8fb8',bot:'#3d4656',hair:'#5a3b22',eye:'#4a6a88'},
 ong_lao:{fit:'shirt',top:'#8c8a80',bot:'#4a4640',hair:'#e0e0e0',old:true,eye:'#6a7a86'},
 phap_y:{fit:'lab',top:'#e8edf2',bot:'#e8edf2',hair:'#2b1d14',glove:1},
 luat_su:{fit:'suit',top:'#2a3440',bot:'#1d242e',hair:'#6b4a2a'},
 nu_luat_su:{fit:'suitw',fem:true,top:'#2a2f3a',bot:'#22262f',hair:'#4a3020',bun:1},
 tham_phan:{fit:'dark',top:'#0c0c10',bot:'#0c0c10',hair:'#9a9a9a',old:true},
 tu_nhan:{fit:'shirt',top:'#c2662c',bot:'#c2662c',hair:'#d8d8d8',old:true},
 em_be:{fit:'shirt',child:true,top:'#c98a3a',hair:'#5a3a20',s:.72}};
