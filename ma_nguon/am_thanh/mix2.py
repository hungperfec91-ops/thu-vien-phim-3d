src=open('/tmp/claude-0/s/457076336505/scratchpad/mix.py').read()
a=src.index("vo=np.zeros");b=src.index("def lp(");c=src.index("def ring()");d0=src.index("S0={")
code=src[:a]+src[b:d0]
exec(code)   # nhạc nền + hàm tổng hợp
import re
S3=open(B+'web/shots.js',encoding='utf8').read()
OPT={int(m[1]):m[2] for m in re.finditer(r"^\[(\d+),(.*)\],?$",S3,re.M)}
def load(n,hp=70,rms=.1):
    w,_=sf.read(B+f'snd/raw/{n}.wav',dtype='float32');w=w if w.ndim==1 else w.mean(1);w=w-lp(w,hp)
    act=np.abs(w)>.08*np.abs(w).max();r=np.sqrt((w[act]**2).mean());w=np.clip(w*rms/r,-.6,.6);w[:300]*=np.linspace(0,1,300);w[-600:]*=np.linspace(1,0,600);return w
R={}
def g(n,**k):
    if n not in R:R[n]=load(n,**k)
    return R[n]
def onset(w,th=.25):
    i=int(np.argmax(np.abs(w)>th*np.abs(w).max()));return w[max(0,i-400):]
def cut(w,a,b):
    y=w[int(a*SR):int(b*SR)].copy();n=min(900,len(y)//4);y[:n]*=np.linspace(0,1,n);y[-n:]*=np.linspace(1,0,n);return y
def lay(names,st,d,gain,width=.35,hp=70,fade=.5,low=None):
    """lớp nền liên tục, nối chồng, lệch trái/phải"""
    n=int(d*SR);out=np.zeros((n,2),np.float32);X=int(1.0*SR)
    for ch in(0,1):
        p=-int(rng.uniform(0,2)*SR)
        while p<n:
            w=g(names[rng.integers(len(names))],hp=hp).copy();w[:X]*=np.sin(np.linspace(0,np.pi/2,X));w[-X:]*=np.cos(np.linspace(0,np.pi/2,X))
            s=max(0,-p);e=min(len(w),n-p)
            if e>s:out[p+s:p+e,ch]+=w[s:e]
            p+=len(w)-X
    mid=out.mean(1,keepdims=True);out=mid*(1-width)+out*width
    if low:out=np.stack([lp(out[:,0],low),lp(out[:,1],low)],1)
    f=min(int(fade*SR),n//3);out[:f]*=np.linspace(0,1,f)[:,None];out[-f:]*=np.linspace(1,0,f)[:,None];put(fx,st,out,gain*(2.3 if gain<.2 else 1.25))
def pan(y,p):return np.stack([y*np.sqrt((1-p)/2),y*np.sqrt((1+p)/2)],1)*1.41
def hum(d,f=60,gn=1):
    n=int(d*SR);t=np.arange(n)/SR;y=np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2*f*t+1)+.2*np.sin(2*np.pi*4*f*t)+.5*noise(n,150,700);e=np.clip(np.minimum(t,d-t)*2,0,1);return y*e*gn
def club(d):
    n=int(d*SR);y=np.zeros(n,np.float32);k=int(.45*SR);t=np.arange(k)/SR;kick=np.sin(2*np.pi*(48*t+3*(1-np.exp(-t*25))))*np.exp(-t*9)
    for i,p in enumerate(np.arange(0,d-.5,.5)):
        a=int(p*SR);y[a:a+k]+=kick
        q=a+int(.25*SR);f=[55,55,65.4,49][(i//4)%4];z=np.tanh(2*np.sin(2*np.pi*f*t))*np.exp(-t*7)*.35;m_=min(k,n-q)
        if m_>0:y[q:q+m_]+=z[:m_]
    e=np.clip(np.minimum(np.arange(n),n-np.arange(n))/SR*2,0,1);return lp(y,240)*e
def whoosh(d=.9):
    n=int(d*SR);t=np.arange(n)/SR;return (noise(n,250,2200)*(t/d)**1.5+noise(n,120,700)*.6)*np.sin(np.pi*t/d)**1.6
def paper():
    n=int(.55*SR);t=np.arange(n)/SR;w=noise(n,1200,7500);e=np.exp(-((t-.12)/.05)**2)+.7*np.exp(-((t-.32)/.08)**2);j=np.repeat(rng.uniform(.3,1,n//300+1),300)[:n];return w*e*lp(j,120)
def shutter():
    n=int(.22*SR);t=np.arange(n)/SR;return noise(n,900,7000)*(np.exp(-t*90)+.8*np.where(t>.1,np.exp(-np.clip(t-.1,0,9)*80),0))
def beep(f=880,d=.12):
    n=int(d*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*f*t)*np.sin(np.pi*t/d)
L=lambda i:tl['st'][i]
W=['wind1','wind2'];Wd=['wind1','wind2','wind3'];BI=['bird2','bird3'];cnt={}
prev=None;log=[]
for i,(ln,sn,st,sx,ti) in enumerate(sh):
    ln=int(ln);en=sh[i+1][2] if i+1<len(sh) else tot;d=en-st;o=OPT.get(ln,'');day='day:1' in o
    if ti or i==0:put(fx,st+.25,boom(),.34)
    if i and sn!=prev and not ti:put(fx,st-.45,whoosh(),.035 if sn not in('doc','photo') else .02)
    prev=sn
    # ---- nền theo bối cảnh
    if sn=='ext':
        lay(Wd if day else W,st,d,.10 if day else .13)
        if day:lay(['crow1'],st,d,.05,low=3000)
        if 'cctv' in o:put(fx,st,hum(d,120),.006)
    elif sn=='campus':lay(BI,st,d,.13);lay(W,st,d,.05);lay(['pave1'],st,d,.05)
    elif sn=='tulip':lay(BI,st,d,.12 if ln<389 else .07);lay(W,st,d,.07)
    elif sn=='photo':lay(BI,st,d,.12);lay(W,st,d,.06);put(fx,st+.05,shutter(),.10)
    elif sn=='town':
        lay(W,st,d,.05);put(fx,st,club(d),.10 if ln<70 else .05)
        lay(['laugh1','laugh2'],st,d,.05,width=.8,low=1500);lay(['pave1','pave2'],st,d,.07,hp=110)
    elif sn=='party':put(fx,st,club(d),.30);lay(['laugh1','laugh2'],st,d,.07,width=.9,low=2200)
    elif sn=='room':put(fx,st,hum(d,55),.010);lay(['tick2'],st,d,.055,width=.1);lay(W,st,d,.03,low=500)
    elif sn=='cut':lay(W,st,d,.035,low=450);put(fx,st,hum(d,50),.008)
    elif sn=='lab':put(fx,st,hum(d,60),.018)
    elif sn=='office':put(fx,st,hum(d,60),.008);lay(['key1','key2'],st,d,.0 if 'nof:1' in o else .085,width=.2,hp=120);lay(['tick2'],st,d,.03,width=.1)
    elif sn=='board':put(fx,st,hum(d,50),.008);lay(['tick2'],st,d,.05,width=.1)
    elif sn=='court':put(fx,st,hum(d,55),.012);lay(W,st,d,.02,low=400)
    elif sn=='pa':lay(W,st,d,.15)
    elif sn=='garage':put(fx,st,hum(d,60),.016)
    elif sn=='social':lay(['click1','click2'],st,d,.13,width=.9,hp=300);lay(['key1','key2'],st,d,.12,width=.9,hp=150)
    elif sn=='map' or sn=='usa':lay(W,st,d,.05,low=700)
    elif sn=='doc':
        put(fx,st+.05,paper(),.24)
        for q in np.arange(.55,min(d-.3,2.0),.13):put(fx,st+q,pan(shutter()[:2500],.1),.035)
    # ---- điện thoại
    if sn=='phone':
        put(fx,st,hum(d,55),.006)
        if "ui:'dial'" in o:
            put(fx,st+.25,ring(),.06);put(fx,st+.25,buzz(),.035)
        if "ui:'calls'" in o:
            for q in range(8):
                if .4+q*.55<d:put(fx,st+.4+q*.55,beep(620,.09),.03)
        if "ui:'chat'" in o:
            t0=L(14) if ln<20 else st+.9;put(fx,max(st,t0-1.3),cut(g('key1'),.3,1.4),.10);put(fx,t0-.1,beep(1180,.1),.05);put(fx,t0+.02,beep(1560,.14),.05)
        if "ui:'chat2'" in o:
            for q in range(6):
                if .4+q*.8<d:put(fx,st+.4+q*.8,pan(beep(1180 if q%2 else 880,.11),.4*(-1)**q),.045)
        if "ui:'911'" in o:put(fx,st+.2,ring(),.055)
        if "ui:'sig'" in o:
            for q in range(4):put(fx,st+q*.9,beep(700-q*110,.12),.05)
        if "ui:'dead'" in o:put(fx,st+.2,beep(210,.5),.07)
        if "ui:'lock'" in o:put(fx,st+1.0,buzz(),.04)
    if "ui:'search'" in o:
        for q in np.arange(.2,d,.31):put(fx,st+q,beep(1400,.03),.02)
    if "ui:'none'" in o:put(fx,L(220),beep(240,.45),.10)
    if "ui:'father'" in o:
        put(fx,st+3,beep(880,.14),.06);put(fx,st+3.16,beep(1320,.3),.06)
    # ---- tiếng động khớp hành động
    if sx=='thud':
        for q in(.4,1.0,1.9,3.2):put(fx,st+q,thud(),.30)
        if d>5:put(fx,st+4.6,lp(g('wood2')[:int(3*SR)],420),.5)
    if sx=='door':
        k=cnt['door']=cnt.get('door',0)+1;w=g(['creak3','creak4','creak1','creak4'][(k-1)%4],hp=120)
        w=onset(w)[:int(1.9*SR)].copy();w[-9000:]*=np.linspace(1,0,9000);put(fx,st+.1,w,.42)
        if ln==171:put(fx,st+1.6,onset(g('dopen'))[:int(.6*SR)],.8)
    if sx=='steps':put(fx,st,pan(onset(g('wood1' if ln==167 else 'wood2'))[:int((d+.4)*SR)],-.3 if ln==167 else .3),1.0)
    if ln==162:put(fx,st+.2,onset(g('wood2'))[:int((d-.3)*SR)],.55)
    if ln in(169,306,307,312):
        w=np.concatenate([g('wood1'),g('wood2')]);put(fx,st+.3,w[:int(max(.5,d-.6)*SR)],.42)
    if ln==181:lay(['gravel'],st+.3,max(3,min(d-.6,6)),.35)
    if sx=='neigh':
        put(fx,L(159)+.3,thud(),.55);z=g('dog1',hp=150);y=g('dog2',hp=150)
        put(fx,L(160)-.1,pan(z,-.35),.34);put(fx,L(160)+2.4,pan(y[:int(1.6*SR)],-.2),.0)
    if sx=='dog':
        put(fx,L(316)+.8,pan(g('dog1',hp=150),.35),.34)
    if ln==134 or ln==135:pass
    if sx=='gavel':
        for q in(.35,.95,1.6):put(fx,st+q,thud(),.35);put(fx,st+q,noise(int(.09*SR),500,3500)*np.exp(-np.arange(int(.09*SR))/SR*55),.60)
    if sx=='car':
        w=g('eng2')[int(3.4*SR):];put(fx,st+.1,pan(w,.3),.55);put(fx,st+.4,carp(min(7,d)),.26)
    if ln in(193,16):lay(['pave1'],st+.4,min(d-.6,5),.10)
    if ln==302:put(fx,st+.3,g('pave1')[:int(3.6*SR)],.45)
    if ln in(17,197,210,279):
        w=np.concatenate([g('siren1',hp=200),g('siren2',hp=200)]);n=int(min(d+.8,8)*SR);w=lp(w[:n],1300)*np.linspace(1,.15,min(n,len(w)));put(fx,st+.1,pan(w,-.3),.30)
    if ln in(271,281):lay(['snow1','snow2'],st+.2,max(2.5,d-.4),.30)
    if ln in(66,68):lay(['pave1'],st+.2,d-.3,.16)
    if ln in(253,341):put(fx,st+.3,shutter(),.05)
    if 'arc:1' in o:put(fx,st+.3,whoosh(2.2),.05)
    if 'tow:' in o:
        for q in np.arange(.6,d-.3,2.2):put(fx,st+q,beep(960,.16),.03)
    if 'pings:1' in o:
        for q in range(23):put(fx,L(294)+q*3/23,beep(900+q*12,.05),.035)
for ln in(103,107,109,118,301,305):
    t=L(ln);put(fx,t-.4,carp(5),.17);w=lp(g('eng1'),900);n=len(w);put(fx,t-.3,w*np.exp(-((np.arange(n)/SR-2)/1.1)**2),.45)
for ln in(174,175,176,177,178,24,25,26):put(fx,L(ln)-.05,whoosh(.6),.03)
put(fx,L(123)-.1,boom(),.50);put(fx,L(329)-.1,boom(),.40);put(fx,L(18)-.1,boom(),.30);put(fx,L(163)-.1,boom(),.26);put(fx,L(326)-.1,boom(),.22)
for q,l in enumerate((391,392,393,394)):   # 4 tiếng chuông cho 4 cái tên
    n=int(4*SR);t=np.arange(n)/SR;f=[523.25,587.33,659.25,783.99][q];put(fx,L(l),sum(a*np.sin(2*np.pi*f*h*t)*np.exp(-t*(1+h*.6)) for h,a in((1,1),(2.0,.4),(3.01,.18)))*np.minimum(1,t*150),.085)
f=int(3.5*SR);e=int(tot*SR)
pm=float(np.abs(mus).max());pf=float(np.abs(fx).max());print('peak',pm,pf)
with sf.SoundFile(B+'mix2.wav','w',SR,2,'PCM_16') as O:
    C=SR*20
    for a in range(0,e,C):
        b=min(e,a+C);y=mus[a:b]*1.1+fx[a:b]*1.25;y=y*np.clip((e-np.arange(a,b))/f,0,1)[:,None];O.write(np.tanh(y*1.2)/1.2)
print('ok')
# đo: tiếng động so với nhạc (dải >150 Hz), theo từng cảnh
def rb(x,a,b):
    z=x[int(a*SR):int(b*SR)].mean(1);
    if len(z)<2000:return 0
    X=np.abs(rfft(z))**2;fr=rfftfreq(len(z),1/SR);return float(np.sqrt(X[fr>150].sum()*2)/len(z))
from collections import defaultdict
Z=defaultdict(list);rows=[]
for i,(ln,sn,st,sx,ti) in enumerate(sh):
    en=sh[i+1][2] if i+1<len(sh) else tot;r=20*np.log10((rb(fx,st,en)*1.25+1e-6)/(rb(mus,st,en)*1.1+1e-6));lv=20*np.log10(rb(fx,st,en)*1.25+1e-6);Z[sn].append((round(r),round(lv)));
    if sx or int(ln) in(17,197,210,279,302,181,271,281,169,306,307,312):rows.append((ln,sn,sx,round(r),round(lv)))
for k in Z:print(k,Z[k][:14])
print(rows)
