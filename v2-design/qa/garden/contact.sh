set -e
for w in 1440 390; do
if [[ $w == 1440 ]];then tile=2x3;size=490;else tile=3x2;size=244;fi
ffmpeg -loglevel error -y -start_number 2 -i news-$w-%d.png -vf "scale=$size:-1,tile=$tile" -frames:v 1 news-$w.png
done
