import subprocess,re,json,html,os
W='/tmp/claude-0/s/457076336505/scratchpad/';os.makedirs(W+'web/doc',exist_ok=True)
D=[
(71,'Supp 24','I was able to locate the Twitch account','from the November 12-13, 2022','Cảnh sát tìm được buổi phát trực tiếp của xe đồ ăn đêm 12–13.11'),
(98,'Supp 136','a.m. the 8458 Phone stops reporting','approximately 4:48 a.m. at which','Điện thoại ngừng báo kết nối từ khoảng 2:47 đến 4:48 sáng'),
(115,'Supp 136','initial three passes','initial three passes','Chiếc xe chạy ngang nhà 1122 King Road ba lượt đầu tiên'),
(119,'Supp 136','Suspect Vehicle 1 can be seen entering','unsuccessfully attempt to park','Lần thứ tư, khoảng 4:04 sáng: xe quay đầu và cố đỗ nhưng không được'),
(124,'Supp 136','Suspect Vehicle 1 is next seen departing','approximately 4:20 a.m. at','Xe rời khu vực nhà lúc khoảng 4:20 sáng với tốc độ cao'),
(196,'Supp 2','On 11-13-22, at approximately 1158','unconscious person at 1122','11:58: cảnh sát nhận tin báo có người bất tỉnh tại 1122 King Road'),
(213,'Supp 8','apartment. The sheath was tan','"KA-BAR" was above','Bao dao có biểu tượng Thủy quân lục chiến, chữ USMC và chữ “KA-BAR”'),
(217,'Supp 93','DNA profile was collected from','initial search of 1122','Hồ sơ ADN lấy từ bao dao, tìm thấy trong lần khám xét đầu tiên ngày 13.11'),
(248,'Supp 136','member of the interview panel for Pullman',"semester was Kohberger's first|first semester at WSU",'Mùa thu 2022 là học kỳ đầu tiên của Kohberger tại WSU'),
(257,'Supp 136','Daniel Tiengo, queried','query he located a 2015','Cảnh sát WSU tra cứu xe Elantra trắng và tìm thấy một chiếc đời 2015'),
(277,'Supp 136','that a DNA profile obtained from the trash','Suspect Profile. At least','Mẫu ADN từ rác: không loại trừ là cha ruột của nghi phạm'),
(279,'Supp 194','On December 29, 2022, ISP Detective','the arrest and search warrants','Điều tra viên đến Albrightsville, Pennsylvania để thi hành lệnh bắt'),
(323,'Supp 136','until approximately 4:48 a.m.','(north of Genesee)','4:48 sáng: điện thoại kết nối lại ở phía nam Moscow'),
(339,'Supp 206','ordered via Amazon by the same','knife with sheath','Tài khoản Amazon Kohberger đã dùng để mua dao Ka-Bar kèm bao')]
out={}
for ln,n,a,b,vi in D:
    f=[os.path.join(r,x) for r,_,fs in os.walk('x') for x in fs if x.startswith(n+(' ' if n[0]=='G' else '_'))and x.endswith('.pdf')][0]
    t=subprocess.run(['pdftotext','-bbox-layout',f,'-'],capture_output=True,text=True).stdout
    ok=0
    for pn,pg in enumerate(re.findall(r'<page.*?</page>',t,re.S),1):
        w,h=map(float,re.search(r'width="([\d.]+)" height="([\d.]+)"',pg).groups());ls=[]
        for m in re.finditer(r'<line xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</line>',pg,re.S):
            ls.append((*map(float,m.groups()[:4]),html.unescape(' '.join(re.findall(r'>([^<]+)</word>',m[5])))))
        ls.sort(key=lambda l:l[1]);i=[k for k,l in enumerate(ls) if a in l[4]];j=[k for k,l in enumerate(ls) if any(z in l[4] for z in b.split('|'))]
        if i:j=[k for k in j if k>=i[0]]
        if i and j:
            y0,y1=ls[i[0]][1],ls[j[0]][3];R=[[l[0]/w,l[1]/h,l[2]/w,l[3]/h] for l in ls if l[1]>=y0-1 and l[3]<=y1+1]
            subprocess.run(['pdftoppm','-r','230','-f',str(pn),'-l',str(pn),'-singlefile','-jpeg',f,W+f'web/doc/{ln}']);out[ln]=dict(r=R,vi=vi,y=(y0+y1)/2/h);print(ln,os.path.basename(f),pn,len(R),[l[4] for l in ls if l[1]>=y0-1 and l[3]<=y1+1]);ok=1;break
    if not ok:print('MISS',ln,a)
json.dump(out,open(W+'web/doc/doc.json','w'),ensure_ascii=False)
