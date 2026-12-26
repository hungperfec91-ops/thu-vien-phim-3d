import re
s=open('/tmp/claude-0/s/457076336505/scratchpad/mix.py').read();x=open('/tmp/claude-0/s/457076336505/scratchpad/mix2.py').read()
s1=s[s.index("def lp("):s.index("mus=np.zeros")];s2=s[s.index("m=lambda"):s.index("end4=")];s3=s[s.index("def boom"):s.index("S0={")];x1=x[x.index("def hum("):x.index("L=lambda")]
import numpy as np,soundfile as sf,os;from numpy.fft import rfft,irfft,rfftfreq
SR=44100;rng=np.random.default_rng(3);exec(s1+s2+s3+x1)
O='/home/user/thu_vien_phim/am_thanh/tu_tao/'
def w(n,y,p=.8):sf.write(O+n+'.wav',(y/np.abs(y).max()*p).astype('float32'),SR,'PCM_16')
for n,y in dict(tieng_tram_boom=boom(),chuong_goi_di=ring(),rung_dien_thoai=buzz(),xe_chay_qua=carp(6),tieng_dong_uych=thud(),cho_sua_mo_phong=bark(),luot_gio_whoosh=whoosh(),luot_gio_dai=whoosh(2.2),giay_sot_soat=paper(),chup_anh=shutter(),bip=beep(),bip_cao=beep(1320,.3),bip_loi=beep(240,.45),nen_phong_u=hum(20,60),nhac_club_xa=club(20)).items():w(n,y)
def put(b,t,y,g):
    a=int(t*SR);y=np.stack([y,y],1) if y.ndim==1 else y;e=min(len(b),a+len(y));b[a:e]+=y[:e-a]*g
for name,ch,q in(('nhac_u_am',dark,'d'),('nhac_cang_thang',tense,'t'),('nhac_tuong_niem',warm,'w')):
    b=np.zeros((int(63*SR),2),np.float32)
    for k in range(6):
        t=k*10;put(b,t,pad([m(z) for z in ch[k%len(ch)]],13,3,.7 if q=='w' else 1),.15)
        if q=='w':
            for j in range(8):
                f=m(ch[k%4][1+(j*2)%4]+12);n=int(3*SR);tt=np.arange(n)/SR;put(b,t+j*1.25,(np.sin(2*np.pi*f*tt)+.3*np.sin(4*np.pi*f*tt))*np.exp(-tt*1.9)*np.minimum(1,tt*200),.028)
        if q=='t':
            for j in range(10):
                n=int(.5*SR);tt=np.arange(n)/SR
                for o_,g in((0,.16),(.28,.1)):put(b,t+j+o_,np.sin(2*np.pi*(46+30*np.exp(-tt*30))*tt)*np.exp(-tt*13),g)
    w(name,b)
V=dict(dog1='cho_sua_dem_1',dog2='cho_sua_dem_2',wind1='gio_mua_dong_1',wind2='gio_mua_dong_2',wind3='gio_manh_1',wind4='gio_manh_2',wood1='buoc_chan_san_go_1',wood2='buoc_chan_san_go_2',pave1='buoc_chan_via_he_1',pave2='buoc_chan_via_he_2',snow1='buoc_chan_tuyet_1',snow2='buoc_chan_tuyet_2',gravel='buoc_chan_soi',creak1='cua_kot_ket_1',creak2='cua_kot_ket_2',creak3='cua_kot_ket_3',creak4='cua_kot_ket_4',dopen='mo_dong_cua',siren1='coi_canh_sat_1',siren2='coi_canh_sat_2',eng1='dong_co_no_may',eng2='dong_co_tang_toc_1',eng3='dong_co_tang_toc_2',key1='go_ban_phim_1',key2='go_ban_phim_2',tick1='dong_ho_1',tick2='dong_ho_2',bird1='chim_hot_1',bird2='chim_hot_2',bird3='chim_hot_3',laugh1='tieng_cuoi_1',laugh2='tieng_cuoi_2',laugh3='tieng_cuoi_nu',click1='bam_chuot_1',click2='bam_chuot_2',crow1='qua_keu')
import shutil
for k,v in V.items():shutil.copy(f'/tmp/claude-0/s/457076336505/scratchpad/snd/raw/{k}.wav',f'/home/user/thu_vien_phim/am_thanh/tieng_dong_that/{v}.wav')
print(len(V),len(os.listdir(O)))
