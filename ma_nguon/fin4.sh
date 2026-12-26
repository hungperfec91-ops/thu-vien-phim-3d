set -e
cd /tmp/claude-0/s/457076336505/scratchpad; python3 mix2.py
I=$(ffmpeg -nostdin -hide_banner -i mix2.wav -af ebur128 -f null - 2>&1 | grep -E '^ +I:' | tail -1 | awk '{print $2}'); G=$(python3 -c "print(round(-17-($I),1))"); echo LUFS $I gain $G
D=/home/user/phim_idaho
ffmpeg -y -nostdin -loglevel error -i v3v.mp4 -i mix2.wav -i $D/16_phut_kinh_hoang.srt -i $D/16_minutes_of_terror_EN.srt -map 0:v -map 1:a -map 2 -map 3 -c:v copy -af "volume=${G}dB,alimiter=limit=0.85:level=false" -ar 44100 -c:a aac -b:a 192k -c:s mov_text -metadata:s:s:0 language=vie -metadata:s:s:1 language=eng -disposition:s:0 default -movflags +faststart out4.mp4
ffprobe -v error -show_entries stream=codec_type,duration,nb_frames -of compact out4.mp4
ffmpeg -nostdin -hide_banner -i out4.mp4 -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -E '^ +(I|LRA|Peak):'
ffmpeg -nostdin -v error -i out4.mp4 -map 0:v -map 0:a -f null - && echo DECODE_OK
mv out4.mp4 $D/16_phut_kinh_hoang_v4.mp4; ls -la $D
