import {T,M,G,box,sph,cap,cyl} from './kit.js';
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
