set -e
cd /tmp/claude-0/s/457076336505/scratchpad
python3 - <<'P'
import re,os
s=open('web/shots.js').read();L=re.findall(r"^\[(\d+),'",s,re.M)
f=[f'seg3/L{int(x):03}.mp4' for x in L];m=[x for x in f if not os.path.exists(x)];assert not m,m
open('pl3.txt','w').write(''.join(f"file '{os.path.abspath(x)}'\n" for x in f));print(len(f))
P
D=/home/user/phim_idaho
ffmpeg -y -nostdin -loglevel error -f concat -safe 0 -i pl3.txt -an -c:v libx264 -preset veryfast -crf 25 -movflags +faststart v3v.mp4
ffmpeg -y -nostdin -loglevel error -i v3v.mp4 -i $D/16_phut_kinh_hoang.srt -i $D/16_minutes_of_terror_EN.srt -map 0:v -map 1 -map 2 -c:v copy -c:s mov_text -metadata:s:s:0 language=vie -metadata:s:s:1 language=eng -disposition:s:0 default -movflags +faststart out3.mp4
ffprobe -v error -count_packets -show_entries stream=codec_type,nb_read_packets,duration,width,height:stream_tags=language -of compact out3.mp4
ffmpeg -nostdin -v error -i out3.mp4 -map 0:v -f null - && echo DECODE_OK
mv out3.mp4 $D/16_phut_kinh_hoang_v3.mp4; ls -la $D
