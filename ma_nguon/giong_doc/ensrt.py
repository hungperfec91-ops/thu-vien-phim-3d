import json,textwrap
B='/tmp/claude-0/s/457076336505/scratchpad/'
T=json.load(open(B+'tl_final.json'));X={}
for l in open(B+'en.txt',encoding='utf8'):
    n,s=l.rstrip('\n').split(' ',1);X[int(n)]=s
X[61]='Because in just a few minutes, the layout of the house will become one of the most important keys to reconstructing the case.'
X[115]='In just over thirty minutes, it passed the scene three times.'
nums=[int(l.split(' ',1)[0]) for l in open(B+'numbered.txt',encoding='utf8') if l.strip() and '##' not in l.split(' ',2)[1]]
assert set(nums)==set(X),set(nums)^set(X)
def ts(t): m=round(t*1000);return f'{m//3600000:02}:{m//60000%60:02}:{m//1000%60:02},{m%1000:03}'
C=[]
for n in nums:
    L=textwrap.wrap(X[n],42);G=[L[i:i+2] for i in range(0,len(L),2)]
    if len(G)>1:  # chia đều
        k=len(G);w=len(X[n])/k+6
        P=textwrap.wrap(X[n],int(min(84,w)));G=[textwrap.wrap(p,42) for p in P]
        if any(len(g)>2 for g in G): G=[L[i:i+2] for i in range(0,len(L),2)]
    a,b=T['st'][n],T['en'][n];tot=sum(len(' '.join(g)) for g in G);t=a
    for g in G:
        d=(b-a)*len(' '.join(g))/tot;C.append([t,t+d,'\n'.join(g)]);t+=d
for i,c in enumerate(C):
    nx=C[i+1][0] if i+1<len(C) else T['total']
    c[1]=min(max(c[1],c[0]+len(c[2])/17,c[0]+1),nx-.04 if nx-.04>c[1] else c[1])
assert all(C[i][1]<=C[i+1][0]+1e-3 for i in range(len(C)-1))
import os
open('/home/user/phim_idaho/16_minutes_of_terror_EN.srt','w',encoding='utf8').write('\n'.join(f'{i}\n{ts(a)} --> {ts(b)}\n{s}\n' for i,(a,b,s) in enumerate(C,1)))
print(len(C),max(len(s)/(b-a) for a,b,s in C),sum(len(s)/(b-a)>21 for a,b,s in C),max(s.count('\n') for *_,s in C))
