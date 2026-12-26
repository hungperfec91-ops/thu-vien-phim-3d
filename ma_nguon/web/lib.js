import {T,person,pose,car,tree,lamp,bed,light} from './kit.js';import {S,P} from './sets.js';import {GLTFExporter} from './node_modules/three/examples/jsm/exporters/GLTFExporter.js';
const {glow:_g,...E}=P.E;
const C={
nu_ao_hong_toc_vang:P.M,nu_toc_vang_2:P.K,nu_toc_den:P.X,nam_sinh_vien:E,nu_do_ngu_xanh:P.D,nu_o_nha:P.B,
nguoi_bi_an_ao_den:P.I,
canh_sat:{top:'#1d2740',bot:'#1a1f2e',hair:'#2b2019'},dac_vu_do_den:{top:'#161a22',bot:'#161a22',hair:'#111',glove:1},
dieu_tra_vien:{top:'#4a4238',hair:'#2b1d14'},ky_thuat_vien_giam_dinh:{top:'#eef2f5',bot:'#3a4450',hair:'#2b1d14',glove:1},
ky_thuat_vien_do_bao_ho:{top:'#e8edf2',bot:'#e8edf2',hair:'#222',glove:1},tham_phan:{top:'#0c0c10',bot:'#0c0c10',hair:'#9a9a9a'},
luat_su:{top:'#2a3440',hair:'#6b4a2a'},cong_to_vien:{top:'#2a2f3a',hair:'#4a3020'},bi_cao_do_cam:{top:'#c2662c',bot:'#c2662c',hair:'#1d1512'},
nguoi_giao_hang:{top:'#b8442c',hair:'#222'},dau_bep:{top:'#f0f0f0',hair:'#1c1410'},nghien_cuu_sinh:{top:'#2b3038',hair:'#1d1512'},
sinh_vien_nam:{top:'#5070a8',hair:'#6b4a2a'},sinh_vien_nu:{top:'#a85050',hair:'#c9a35c',long:1},bong_nguoi_phat_sang:{glow:'#7ec4ff',gi:.6}};
window.names=Object.keys(C);window.conf=C;
const N={dung:'stand',di:'walk',ngoi:'sit',noi_chuyen:'talk',goi_dien:'phone',cam_do:'hold'};
function clips(g){const nd=[['dau',g.head],['tay_trai',g.al],['cang_tay_trai',g.al.k],['tay_phai',g.ar],['cang_tay_phai',g.ar.k],['chan_trai',g.ll],['cang_chan_trai',g.ll.k],['chan_phai',g.lr],['cang_chan_phai',g.lr.k]];nd.forEach(([n,o])=>o.name=n);
 return Object.entries(N).map(([n,k])=>{const D=k=='walk'?1.1:4,F=24,t=[],q=nd.map(()=>[]);for(let i=0;i<=F;i++){t.push(D*i/F);g.head.rotation.set(0,0,0);pose(g,k,(k=='stand'?20*Math.PI/7*1:2*Math.PI)*i/F);nd.forEach(([,o],j)=>q[j].push(...o.quaternion.toArray()))}return new T.AnimationClip(n,D,nd.map(([m],j)=>new T.QuaternionKeyframeTrack(m+'.quaternion',t,q[j])))})}
const enc=b=>{const a=new Uint8Array(b);let s='';for(let k=0;k<a.length;k+=32768)s+=String.fromCharCode.apply(null,a.subarray(k,k+32768));return btoa(s)};
const ex=(o,a=[])=>new GLTFExporter().parseAsync(o,{binary:true,animations:a,onlyVisible:true}).then(enc);
window.glb=async n=>{const g=person(C[n]);g.name=n;const a=clips(g);pose(g,'stand',0);return ex(g,a)};
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(960,540);r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=true;document.body.append(r.domElement);
window.shot=n=>{const s=new T.Scene();light(s,{h:1.1,ki:2.6,bg:'#39424f',sz:4});['stand','walk','talk','sit'].forEach((k,i)=>{const g=person(C[n]);pose(g,k,1);g.position.x=(i-1.5)*1.05;if(k=='sit')g.position.y=-.4;g.rotation.y=i==1?1:.35;s.add(g)});const c=new T.PerspectiveCamera(30,16/9,.1,50);c.position.set(0,1.3,4.6);c.lookAt(0,.8,0);r.render(s,c);return r.domElement.toDataURL('image/png')};
const O={xe_hoi_trang:()=>car({beam:0}),xe_hoi_mau_toi:()=>car({c:'#4a2b2b',off:1}),xe_canh_sat:()=>car({police:1,c:'#f0f2f5',beam:0}),cay_thong:()=>{const g=new T.Group();tree(g,0,0,0);return g},cay_mua_thu:()=>{const g=new T.Group();tree(g,0,0,0,1,0);return g},den_duong:()=>{const g=new T.Group();lamp(g,0,0,0);return g},giuong_ngu:()=>{const g=new T.Group();bed(g,0,0,0);return g}};
window.onames=Object.keys(O);window.oglb=n=>{const g=O[n]();g.name=n;return ex(g)};
window.B={ngoai_can_nha:'ext',nha_cat_lop_3_tang:'cut',phong_ngu:'room',pho_dem_xe_do_an:'town',tiec_sinh_vien:'party',khuon_vien_truong:'campus',phong_giam_dinh:'lab',phong_xu_an:'court',ban_lam_viec:'office',nha_ngoai_o_tuyet:'pa',canh_dong_tulip:'tulip',nha_de_xe:'garage',bang_manh_moi:'board'};
window.sglb=async n=>{const s=S[B[n]]();try{s.up({who:'',cards:undefined},1,0,{L:()=>0,T:0,near:i=>i,screen(){},phone(){}})}catch(e){}s.updateMatrixWorld(true);const g=new T.Group();g.name=n;[...s.children].forEach(c=>g.add(c));return ex(g)};
window.ready=1;
