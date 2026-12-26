import numpy as np,json,soundfile as sf,os
from numpy.fft import rfft,irfft,rfftfreq
B='/tmp/claude-0/s/457076336505/scratchpad/';SR=44100
tl=json.load(open(B+'tl_final.json'));tot,sh=(lambda d:(d['tot'],d['sh']))(json.load(open(B+'web/shots.json')))
N=int(tl['total']*SR)+SR;rng=np.random.default_rng(3)
vo=np.zeros(N,np.float32)
for i,o in enumerate(tl['items']):
    if 't' in o:
        w,_=sf.read(B+f'vo/{i:03d}.wav',dtype='float32');w=w*(.11/max(1e-4,np.sqrt((w[np.abs(w)>.01]**2).mean())));w[:200]*=np.linspace(0,1,200);w[-600:]*=np.linspace(1,0,600);a=int(tl['st'][i]*SR);vo[a:a+len(w)]+=w
def lp(x,f,o=2):
    X=rfft(x);fr=rfftfreq(len(x),1/SR);return irfft(X/(1+(fr/f)**(2*o)),len(x)).astype(np.float32)
def noise(n,lo,hi):
    x=rng.standard_normal(n).astype(np.float32);y=lp(x,hi)-lp(x,lo);return y/np.abs(y).max()
def pad(freqs,d,att=2.5,br=1.0):
    n=int(d*SR);t=np.arange(n)/SR;y=np.zeros((n,2),np.float32)
    for f in freqs:
        for k,(h,a) in enumerate([(1,1),(2,.32*br),(3,.13*br),(4,.05*br)]):
            for c in(0,1):y[:,c]+=a*np.sin(2*np.pi*f*h*(1+(c-.5)*.0022)*t+k+c*1.3+f+.5*np.sin(2*np.pi*.11*t+f))/ (1+f/500)
    e=np.minimum(1,np.minimum(t/att,(d-t)/att));return y*np.clip(e,0,1)[:,None]/len(freqs)
mus=np.zeros((N,2),np.float32);fx=np.zeros((N,2),np.float32)
def put(b,t,y,g):
    a=int(t*SR)
    if a<0 or a>=N:return
    if y.ndim==1:y=np.stack([y,y],1)
    e=min(N,a+len(y));b[a:e]+=(y[:e-a]*g).astype(np.float32)
m=lambda n:440*2**((n-69)/12)
dark=[[33,45,52,60],[33,45,53,57],[31,43,50,58],[32,44,51,56]];tense=[[33,45,46,52],[33,40,45,51],[32,44,50,53]];warm=[[41,53,57,60,64],[36,48,55,60,64],[38,50,57,62,65],[34,46,53,58,62]]
end4=[tl['st'][i] for i in(366,384,389)]
t=0;k=0;parts=[(i,tl['st'][i]) for i,o in enumerate(tl['items']) if 'title' in o]
def mode(t):
    p=max(j for j,(i,s) in enumerate(parts) if s<=t+.01)+1
    if t>=end4[0]-6 and not(end4[1]-4<t<end4[2]-6):return 'w'
    return 't' if p in(4,5,10) else 'd'
while t<tl['total']:
    q=mode(t);ch={'w':warm,'t':tense,'d':dark}[q];d=13
    put(mus,t,pad([m(x+(0 if q!='w' else 0)) for x in ch[k%len(ch)]],d,3,.7 if q=='w' else 1),.16 if q=='w' else .13);
    if q=='w':
        for j in range(8):
            f=m(ch[k%4][1+(j*2)%4]+12);n=int(3*SR);tt=np.arange(n)/SR;put(mus,t+j*1.25,(np.sin(2*np.pi*f*tt)+.3*np.sin(4*np.pi*f*tt))*np.exp(-tt*1.9)*np.minimum(1,tt*200),.028)
    if q=='t':
        for j in range(10):
            n=int(.5*SR);tt=np.arange(n)/SR
            for o_,g in((0,.16),(.28,.1)):put(mus,t+j+o_,np.sin(2*np.pi*(46+30*np.exp(-tt*30))*tt)*np.exp(-tt*13),g)
    t+=10;k+=1
nz=noise(20*SR,120,520);nz[:SR]*=np.linspace(0,1,SR);nz[-SR:]*=np.linspace(1,0,SR)
for t in np.arange(0,tl['total'],19):put(mus,t,nz,.02)
def boom():
    n=int(3.2*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(34*t+30*(1-np.exp(-t*7))/7))*np.exp(-t*1.5)+.25*noise(n,60,900)*np.exp(-t*4)
def ring():
    n=int(1.4*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*440*t)+np.sin(2*np.pi*480*t))*np.clip(np.minimum(t,1.4-t)*60,0,1)*.5
def buzz():
    n=int(.9*SR);t=np.arange(n)/SR;return np.tanh(3*np.sin(2*np.pi*158*t))*np.clip(np.minimum(t,.9-t)*50,0,1)
def carp(d=6):
    n=int(d*SR);t=np.arange(n)/SR;e=np.exp(-((t-d*.4)/(d*.2))**2);return (noise(n,60,900)+.6*lp(np.sign(np.sin(2*np.pi*(62-6*t/d)*t)),260))*e
def door():
    n=int(1.6*SR);t=np.arange(n)/SR;f=310+130*np.sin(t*5)+40*np.sin(t*23);c=lp(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)),1100)*(.4+.6*np.abs(np.sin(t*17)))*np.sin(np.pi*t/1.6)*.35;k=noise(int(.05*SR),300,3500)*np.exp(-np.arange(int(.05*SR))/SR*90);c[:len(k)]+=k;return c
def thud():
    n=int(.5*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*62*t)*np.exp(-t*14)+.4*noise(n,80,400)*np.exp(-t*20)
def bark():
    n=int(.2*SR);t=np.arange(n)/SR;f=520-900*t+280*np.sin(np.pi*t/.2);p=np.cumsum(f)/SR*2*np.pi;return lp((np.sin(p)+.6*np.sin(2*p)+.4*np.sin(3*p)+.5*noise(n,500,2500))*np.sin(np.pi*t/.2)**.6,1700)
S0={int(s[0]):s[2] for s in sh}
for i,(ln,sn,st,sx,ti) in enumerate(sh):
    if ti or i==0:put(fx,st+.25,boom(),.34)
    en=sh[i+1][2] if i+1<len(sh) else tot;d=en-st
    if sx=='ring':put(fx,st+.3,ring(),.035);put(fx,st+.3,buzz(),.02)
    if sx=='car':put(fx,st,carp(min(7,d+1)),.16)
    if sx=='door':put(fx,st+.15,door(),.10);
    if sx=='thud':
        for q in(.4,1.0,1.9,3.2):put(fx,st+q,thud(),.20)
    if sx=='steps':
        for q in np.arange(.2,d,.62):put(fx,st+q,thud(),.13)
    if sx in('dog','neigh'):
        b=tl['st'][160] if sx=='neigh' else st+3
        if sx=='neigh':put(fx,tl['st'][159]+.4,thud(),.4)
        for q in(0,.38,.8,1.7,2.05):put(fx,b+q,bark(),.05)
    if sx=='gavel':
        for q in(.35,.95,1.6):put(fx,st+q,thud()+0*1,.28)
for ln in (103,107,109,118,301,305):put(fx,tl['st'][ln]-.4,carp(5),.09)
put(fx,tl['st'][123]-.1,boom(),.42);put(fx,tl['st'][329]-.1,boom(),.3)
H=441;nb=N//H;ev=np.array([np.abs(vo[i*H:(i+1)*H]).mean() for i in range(nb)]);kk=np.hanning(41);kk/=kk.sum();ev=np.clip(np.convolve(ev,kk,'same')/.04,0,1)
f=int(3.5*SR);e=int(tl['total']*SR)
with sf.SoundFile(B+'mix.wav','w',SR,2,'PCM_16') as O:
    C=SR*20
    for a in range(0,e,C):
        b=min(e,a+C);ix=np.arange(a,b);dk=1-.42*np.interp(ix/H-.5,np.arange(nb),ev)
        y=vo[a:b,None]+mus[a:b]*(dk[:,None]*.85)+fx[a:b];y*=np.clip((e-ix)/f,0,1)[:,None];O.write(np.tanh(y*1.25)/1.25)
def T(x):h=int(x/3600);return f'{h:02d}:{int(x/60)%60:02d}:{int(x)%60:02d},{int(x*1000)%1000:03d}'
o=[];n=0
for i,it in enumerate(tl['items']):
    if 't' not in it:continue
    w=it['t'].split();c=max(1,-(-len(w)//15));sz=-(-len(w)//c);a,b=tl['st'][i],tl['en'][i]
    for j in range(c):
        p=w[j*sz:(j+1)*sz]
        if not p:continue
        n+=1;s=a+(b-a)*j*sz/len(w);g=a+(b-a)*min(len(w),(j+1)*sz)/len(w);h=(len(p)+1)//2;o.append(f"{n}\n{T(s)} --> {T(g+.12)}\n"+(' '.join(p) if len(p)<9 else ' '.join(p[:h])+'\n'+' '.join(p[h:]))+'\n')
open(B+'phude.srt','w').write('\n'.join(o));print(n)
