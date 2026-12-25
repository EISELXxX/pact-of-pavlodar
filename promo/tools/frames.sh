# Обзор ролика: кадр каждые полсекунды, четыре листа
rm -rf out/f; npx remotion render src/index.jsx Promo out/f --sequence --image-format=jpeg --every-nth-frame=30 --scale=0.334 --concurrency=10 --muted --log=verbose || exit 1
ls out/f | wc -l
for p in 0 1 2 3; do node tools/_sheet.mjs out/v$p.jpg 640 360 5 $(ls out/f/* | sort -V | sed -n "$((p*30+1)),$((p*30+30))p") & done; wait
