// Gắn chuyển động thu sẵn (kho_3d/chuyen_dong) lên nhân vật person() của bo_nhan_vat/man.js.
//   import {napCD,dienCD,boCD} from './chuyen_dong.js';
//   const di=await napCD('khop/Lucy_Die05_Root.json');      // nạp một lần
//   dienCD(g,di,t);                                          // mỗi khung hình, t tính bằng giây từ đầu động tác
//   dienCD(g,di,t,{lap:1,taiCho:1,tocDo:.8});                // lặp vòng, đứng tại chỗ, chạy chậm 0,8 lần
//   dienCD(g,b,t,{tu:a,tuT:ta,tron:.4});                     // chuyển mượt từ động tác a (đang ở giây ta) sang b trong 0,4 giây
//   boCD(g);                                                 // trả về dáng thường, sau đó dùng lại pose() như cũ
// g.position và g.rotation.y vẫn là chỗ đứng và hướng quay mặt, như khi dùng pose().
import {T} from './kit.js';
const V=()=>new T.Vector3(),Q=()=>new T.Quaternion();
export async function napCD(u){const c=typeof u=='string'?await(await fetch(u)).json():u;c.ix=Object.fromEntries(c.diem.map((k,i)=>[k,i]));return c}
// vị trí các khớp (mét) tại giây t
function lay(c,t,o){const n=c.khung.length,P=c.diem.map(V);if(n<2){c.diem.forEach((_,i)=>P[i].fromArray(c.khung[0],i*3).multiplyScalar(.001));}
 else{let x=Math.max(0,t)*c.fps*(o.tocDo||1),dv=0;if(o.lap){dv=Math.floor(x/(n-1));x-=dv*(n-1)}x=Math.min(x,n-1);const i=Math.min(Math.floor(x),n-2),f=x-i,a=c.khung[i],b=c.khung[i+1],e=c.khung[n-1],s=c.khung[0],dx=o.taiCho?0:dv*(e[0]-s[0]),dz=o.taiCho?0:dv*(e[2]-s[2]);
  for(let k=0;k<P.length;k++)P[k].set((a[k*3]*(1-f)+b[k*3]*f+dx)/1000,(a[k*3+1]*(1-f)+b[k*3+1]*f)/1000,(a[k*3+2]*(1-f)+b[k*3+2]*f+dz)/1000)}
 if(c.toc&&!o.taiCho){const T_=Math.max(0,t)*(o.tocDo||1);for(const p of P){p.x+=c.toc[0]*T_;p.z+=c.toc[1]*T_}}
 if(o.taiCho){const h=P[c.ix.pelvis].clone();for(const p of P){p.x-=h.x;p.z-=h.z}}return P}
export function ganCD(g){if(g.than)return g;const b=new T.Group();for(const c of[...g.children])b.add(c);g.add(b);g.than=b;
 for(const n of['ll','lr']){const k=g[n].k,a=new T.Group();a.position.y=-.4;for(const m of k.children.slice(1)){m.position.y+=.4;a.add(m)}k.add(a);k.co=a}
 for(const n of['al','ar'])g[n].k.co=g[n].k.children.find(c=>c.isGroup);return g}
export function boCD(g){if(!g.than)return;g.than.position.set(0,0,0);g.than.quaternion.identity();g.head.rotation.set(0,0,0);for(const n of['al','ar','ll','lr']){g[n].rotation.set(0,0,0);g[n].k.rotation.set(0,0,0);g[n].k.co?.rotation.set(0,0,0)}}
// hệ trục có -Y theo d, +Z gần f nhất
const m4=new T.Matrix4();const truc=(d,f)=>{const y=d.clone().negate().normalize(),z=f.clone().addScaledVector(y,-f.dot(y));if(z.lengthSq()<1e-6)z.set(.01,0,1).addScaledVector(y,-y.z);z.normalize();const x=y.clone().cross(z);return Q().setFromRotationMatrix(m4.makeBasis(x,y,z))};
const DAT=[['ball_l',.025],['ball_r',.025],['foot_l',.05],['foot_r',.05],['calf_l',.05],['calf_r',.05],['pelvis',.1],['neck_01',.07],['head',.08],['hand_l',.03],['hand_r',.03],['lowerarm_l',.04],['lowerarm_r',.04],['upperarm_l',.07],['upperarm_r',.07]];
export function tuThe(g,c,t,o={}){ganCD(g);const P=lay(c,t,o),p=k=>P[c.ix[k]],di=(a,b)=>p(b).clone().sub(p(a)),K=.95,R={};
 // thân: trục dọc hông-cổ, trục ngang trung bình vai và hông
 const up=di('pelvis','neck_01').normalize(),lt=di('upperarm_r','upperarm_l').normalize().add(di('thigh_r','thigh_l').normalize());lt.addScaledVector(up,-lt.dot(up)).normalize();const fw=lt.clone().cross(up);
 const qb=Q().setFromRotationMatrix(m4.makeBasis(lt,up,fw)),ib=qb.clone().invert();R.b=qb;
 // người nguồn: +X là bên trái; nhóm 'ar','lr' của person() nằm phía +X
 for(const[s,A,L]of[['_l','ar','lr'],['_r','al','ll']]){
  const u=di('upperarm'+s,'lowerarm'+s).normalize(),v=di('lowerarm'+s,'hand'+s).normalize(),h=di('hand'+s,'middle_01'+s).normalize();
  const f=v.clone().addScaledVector(u,-v.dot(u)).addScaledVector(fw,.12);const q1=truc(u,f),x=V().set(1,0,0).applyQuaternion(q1),z2=x.clone().cross(v.clone().negate()),q2=truc(v,z2),q3=truc(h,z2);
  R[A]=[ib.clone().multiply(q1),q1.clone().invert().multiply(q2),q2.clone().invert().multiply(q3)];
  const a=di('thigh'+s,'calf'+s).normalize(),b=di('calf'+s,'foot'+s).normalize(),e=di('foot'+s,'ball'+s).normalize();
  const kf=b.clone().addScaledVector(a,-b.dot(a)).negate().addScaledVector(e,.25);const l1=truc(a,kf),x1=V().set(1,0,0).applyQuaternion(l1),l2=truc(b,x1.clone().cross(b.clone().negate()));
  // bàn chân: nguồn có cổ chân cao hơn mũi chân 11 cm khi đứng phẳng (dốc khoảng 0,62 rad)
  const ex=x1.clone().addScaledVector(e,-x1.dot(e)).normalize(),ez=e.clone().applyAxisAngle(ex,-.62),l3=Q().setFromRotationMatrix(m4.makeBasis(ex,ez.clone().cross(ex),ez));
  R[L]=[ib.clone().multiply(l1),l1.clone().invert().multiply(l2),l2.clone().invert().multiply(l3)]}
 const hf=di('head','HF').normalize(),hu=di('head','HU').normalize();R.h=ib.clone().multiply(Q().setFromRotationMatrix(m4.makeBasis(hu.clone().cross(hf),hu,hf)));
 R.p=p('pelvis').clone().multiplyScalar(K);let y=9;for(const[k,r]of DAT)y=Math.min(y,p(k).y-r);R.c=(y>.05?y-.05:y<-.12?y+.12:0)*K;return R}
const DO=[['ll',-.09],['lr',-.09]];
function datLen(g,R){const s=g.than;s.quaternion.copy(R.b);const hip=V().set(0,.9,0).applyQuaternion(R.b);s.position.copy(R.p).sub(hip);g.head.quaternion.copy(R.h);
 for(const n of['al','ar','ll','lr']){const l=g[n];l.quaternion.copy(R[n][0]);l.k.quaternion.copy(R[n][1]);l.k.co?.quaternion.copy(R[n][2])}
 // đặt đúng độ cao: điểm thấp nhất của nhân vật chạm sàn như người thật
 const w=(o,x,y,z)=>V().set(x,y,z).applyQuaternion(o.quaternion).add(o.position);let lo=9;const chk=(v,r)=>{lo=Math.min(lo,w(s,v.x,v.y,v.z).y-r)};
 for(const n of['ll','lr']){const l=g[n],kn=k=>w(l,...w(l.k,...k).toArray());chk(kn([0,0,0]),.05);for(const z of[-.055,.04,.165])chk(w(l,...w(l.k,...w(l.k.co,0,-.062,z).toArray()).toArray()),0)}
 for(const n of['al','ar']){const l=g[n];chk(w(l,0,-.29,0),.04);chk(w(l,...w(l.k,0,-.33,0).toArray()),.03);chk(l.position,.055)}
 chk(w(g.head,0,.09,0),.11);for(const y of[.85,1.1,1.3])for(const z of[-.1,.1])chk(V().set(0,y,z),.0);
 s.position.y+=R.c-lo}
export function dienCD(g,c,t,o={}){const R=tuThe(g,c,t,o);if(o.tu&&t<(o.tron||.3)){const A=tuThe(g,o.tu,(o.tuT||0)+t,o.tuO||{}),u=t/(o.tron||.3),f=u*u*(3-2*u);R.b=A.b.slerp(R.b,f);R.h=A.h.slerp(R.h,f);R.p=A.p.lerp(R.p,f);R.c=A.c*(1-f)+R.c*f;for(const n of['al','ar','ll','lr'])R[n]=R[n].map((q,i)=>A[n][i].slerp(q,f))}datLen(g,R);return g}
// Cảnh hai người khớp nhau (cap.json): đặt người bị đánh gB đúng chỗ so với người ra đòn gA, rồi cho cả hai chạy cùng t.
export function xepCap(gA,gB,cap){const a=gA.rotation.y,k=.95*gA.scale.x,x=cap.x*k,z=cap.z*k;gB.position.set(gA.position.x+x*Math.cos(a)+z*Math.sin(a),gA.position.y,gA.position.z-x*Math.sin(a)+z*Math.cos(a));gB.rotation.y=a+cap.quay*Math.PI/180}
