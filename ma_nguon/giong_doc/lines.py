import re,json
L=open('script.txt').read().split('\n')
out=[];part=0;on=False
i=0
while i<len(L):
    l=L[i].strip()
    m=re.match(r'PHẦN (\d+) /',l)
    if m: part=int(m[1]);out.append(dict(p=part,title=L[i+1].strip()));i+=2;on=True;continue
    if l.startswith('Nhạc nền nhỏ dần'): break
    if on and l: out.append(dict(p=part,t=l))
    i+=1
json.dump(out,open('lines.json','w'),ensure_ascii=False,indent=0)
n=0
for k,o in enumerate(out): print(k,('## '+str(o['p'])+' '+o['title']) if 'title' in o else o['t'])
