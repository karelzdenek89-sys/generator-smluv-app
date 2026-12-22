set -e
cd "$(dirname "$0")"
O=../../public/hero
python blend.py 0 150
CROP="crop=1620:1080:242:0,scale=960:640:flags=lanczos"; DESK="scale=1600:900:flags=lanczos"
IN="-y -loglevel error -framerate 30 -i b/%03d.png"
ffmpeg $IN -vf "$DESK,format=yuv420p" -an -c:v libsvtav1 -preset 4 -crf 30 -g 150 -svtav1-params tune=0:film-grain=6 "$O/folio-desktop.webm" &
ffmpeg $IN -vf "$CROP,format=yuv420p" -an -c:v libsvtav1 -preset 4 -crf 32 -g 150 -svtav1-params tune=0:film-grain=6 "$O/folio-mobile.webm" &
ffmpeg $IN -vf "$DESK,format=yuv420p" -an -c:v libx264 -preset slow -crf 21 -profile:v high -movflags +faststart "$O/folio-desktop.mp4" &
ffmpeg $IN -vf "$CROP,format=yuv420p" -an -c:v libx264 -preset slow -crf 22 -profile:v high -movflags +faststart "$O/folio-mobile.mp4" &
wait
python stills.py b/000.png b/149.png "$O"
ls -la "$O"
