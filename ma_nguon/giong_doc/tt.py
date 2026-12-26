import sherpa_onnx as s,numpy as np,glob,os,time,soundfile as sf,re,difflib
os.chdir('/tmp/claude-0/s/457076336505/scratchpad/tts')
def piper(d):
    m=glob.glob(d+'/*.onnx')[0]
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(vits=s.OfflineTtsVitsModelConfig(model=m,tokens=d+'/tokens.txt',data_dir=d+'/espeak-ng-data'),num_threads=1)))
def st():
    d='sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=s.OfflineTtsSupertonicModelConfig(duration_predictor=d+'duration_predictor.int8.onnx',text_encoder=d+'text_encoder.int8.onnx',vector_estimator=d+'vector_estimator.int8.onnx',vocoder=d+'vocoder.int8.onnx',tts_json=d+'tts.json',unicode_indexer=d+'unicode_indexer.bin',voice_style=d+'voice.bin'),num_threads=1)))
def asr():
    d=glob.glob('sherpa-onnx-zipformer-vi-int8-2025-04-20')[0]
    g=lambda k:[x for x in glob.glob(d+f'/{k}*.onnx')][0]
    return s.OfflineRecognizer.from_transducer(encoder=g('encoder'),decoder=g('decoder'),joiner=g('joiner'),tokens=d+'/tokens.txt',num_threads=1)
def hear(r,a,sr):
    t=r.create_stream(); t.accept_waveform(sr,a); r.decode_stream(t); return t.result.text.lower()
def f0(a,sr):
    v=[]
    n=int(.04*sr)
    for i in range(0,len(a)-n,n):
        x=a[i:i+n]*np.hanning(n)
        if np.sqrt((x**2).mean())<.02: continue
        c=np.correlate(x,x,'full')[n-1:]; lo,hi=int(sr/350),int(sr/65)
        k=lo+c[lo:hi].argmax()
        if c[k]>.4*c[0]: v.append(sr/k)
    return np.median(v) if v else 0
def norm(t): return re.sub(r'[^\w ]','',t.lower()).split()
def acc(a,b): return difflib.SequenceMatcher(None,norm(a),norm(b)).ratio()
if __name__=='__main__':
    T="Bốn giờ mười chín phút sáng. Bên trong một căn nhà cho thuê dành cho sinh viên, một cô gái trẻ bắt đầu gọi điện cho những người bạn cùng nhà. Chiếc xe liên tục quay trở lại cùng một khu vực. Các điều tra viên phát hiện một chiếc bao đựng dao bằng da màu nâu."
    r=asr()
    x=st(); print('st spk',x.num_speakers,x.sample_rate)
    for i in range(x.num_speakers):
        c=s.GenerationConfig(); c.sid=i; c.speed=1.0; c.num_steps=8; c.extra={'lang':'vi'}
        t=time.time(); a=x.generate(T,c); w=np.array(a.samples); h=hear(r,w,a.sample_rate)
        print('ST',i,round(f0(w,a.sample_rate)),round(acc(T,h),2),round(len(w)/a.sample_rate,1),round(time.time()-t,1),flush=True); sf.write(f'st{i}.wav',w,a.sample_rate)
    for d in ('vits-piper-vi_VN-vivos-x_low','vits-piper-vi_VN-vais1000-medium','vits-piper-vi_VN-25hours_single-low'):
        p=piper(d)
        for i in range(p.num_speakers):
            a=p.generate(T,sid=i,speed=.9); w=np.array(a.samples); h=hear(r,w,a.sample_rate)
            print(d[18:24],i,round(f0(w,a.sample_rate)),round(acc(T,h),2),round(len(w)/a.sample_rate,1),flush=True)
