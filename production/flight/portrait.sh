set -eo pipefail
python track.py 24 | ./fp 432 768 | ffmpeg -v error -progress portrait.log -f rawvideo -pix_fmt rgb24 -s 432x768 -r 24 -i - -i music.wav -vf 'gblur=sigma=0.44,eq=contrast=1.045:saturation=1.12,scale=720:1280:flags=bicubic' -c:v libx264 -threads 2 -preset veryfast -crf 19 -pix_fmt yuv420p -af 'volume=-2dB,afade=t=out:st=34:d=2' -c:a aac -b:a 128k -movflags +faststart -y master.mp4

ffmpeg -v error -i master.mp4 -c:v libx264 -preset veryfast -crf 25 -c:a copy -movflags +faststart -y darshan.mp4
