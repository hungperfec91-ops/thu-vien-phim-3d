import json,wave,os,soundfile as sf
B='/tmp/claude-0/s/457076336505/scratchpad/'
L=json.load(open(B+'lines.json'));st=[];en=[];pre={};t=0
for i,o in enumerate(L):
    if 'title' in o:
        if i: t+=.9
        st.append(t);d=5.6 if i==0 else 3.6;t+=d;en.append(t);t+=.25;continue
    d=sf.info(B+f'vo/{i:03d}.wav').duration if os.path.exists(B+f'vo/{i:03d}.wav') else .3*len(o['t'].split())
    st.append(t);t+=d;en.append(t);x=o['t']
    g=.36 if len(x.split())>6 else .3
    if x.endswith('…'):g=.65
    if x.endswith('?'):g=.55
    if x.startswith('“'):g=.9
    if i in(18,20,98,123,126,162,181,283,308,313,314,326,329,360,370,376,377,391,392,393,394):g=1.0
    t+=g
for i in range(len(L)):pre[i]=.18 if i else 0
json.dump(dict(st=st,en=en,pre=pre,total=t+7,items=L),open(B+'web/tl.json','w'),ensure_ascii=False);print(t+7,(t+7)/60)
