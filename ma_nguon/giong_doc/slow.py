from gen import *
x=st();L=json.load(open(BASE+'lines.json'))
for i in (129,244,376,377,391,392,393,394,395,396,14,139,150,329):
    c=s.GenerationConfig();c.sid=6;c.speed=1.05;c.num_steps=16;c.extra={'lang':'vi'}
    a=x.generate(spoken(L[i]['t']),c);sf.write(BASE+f'vo/{i:03d}.wav',trim(np.array(a.samples),44100),44100)
