import sys,json; sys.path.insert(0,'.')
from tt import *
import tt
BASE='/tmp/claude-0/s/457076336505/scratchpad/'
SUB=[("Ethan's Smile","I thần xờ mai"),('KA-BAR','Ca Ba'),('Bryan Christopher Kohberger','Brai ần, Cờ rít tô phơ, Câu bơ gơ'),('Bryan','Brai ần'),('Kohberger','Câu bơ gơ'),
('Goncalves','Gon san vét'),('Kaylee','Kây li'),('Madison','Ma đi sần'),('Maddie','Mát đi'),('Mogen','Mâu gần'),('Xana','Da na'),('Kernodle','Cơ nâu đồ'),('Ethan','I thần'),('Chapin','Chây pin'),
('Dylan','Đi lần'),('Mortensen','Mo tần sần'),('Bethany','Bé tha ni'),('Funke','Phân ki'),('Moscow','Mót xcâu'),('Idaho','Ai đa hô'),('Pullman','Pun mần'),('Pennsylvania','Pen xin vây ni a'),('Washington','Oa sinh tơn'),
('Hyundai Elantra','Hiun đai Ê lan tra'),('Elantra','Ê lan tra'),('Amazon','A ma dôn'),('TikTok','Tích Tóc'),('FBI','ép bi ai'),('ADN','a đê en'),('1122','một một hai hai'),('Sigma Chi','Xích ma Kai'),('Corner Club','Co nờ Cờ lắp'),
('Steven Hippler','Xti vần Híp lơ'),('đường King','đường Kinh'),('Camera','Ca mê ra'),('camera','ca mê ra'),('tulip','tu líp'),('…','.'),('“',''),('”','')]
def spoken(t):
    for a,b in SUB: t=t.replace(a,b)
    return t
def trim(w,sr):
    e=np.convolve(np.abs(w),np.ones(400)/400,'same'); k=np.where(e>.006)[0]
    return w[max(0,k[0]-int(.03*sr)):k[-1]+int(.09*sr)]
if __name__=='__main__':
    sh,n=int(sys.argv[1]),int(sys.argv[2])
    L=json.load(open(BASE+'lines.json')); r=asr(); x=st(); lg=open(BASE+f'vo/log{sh}.txt','a')
    for i,o in enumerate(L):
        if i%n!=sh or 't' not in o or os.path.exists(BASE+f'vo/{i:03d}.wav'): continue
        T=spoken(o['t']); best=None
        for sp,st_ in ((1.33,12),(1.28,16),(1.38,10),(1.22,20)):
            c=s.GenerationConfig(); c.sid=6;c.speed=sp;c.num_steps=st_;c.extra={'lang':'vi'}
            a=x.generate(T,c); w=trim(np.array(a.samples),a.sample_rate); h=hear(r,np.concatenate([np.zeros(8000),w,np.zeros(8000)]),a.sample_rate); q=acc(T,h)
            if best is None or q>best[0]+.02: best=(q,w,h)
            if best[0]>.92: break
        sf.write(BASE+f'vo/{i:03d}.wav',best[1],44100); lg.write(f'{i}\t{best[0]:.2f}\t{len(best[1])/44100:.2f}\t{T}\t{best[2]}\n'); lg.flush()
