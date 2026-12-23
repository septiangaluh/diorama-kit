# koin-gerigi: "Kenapa Pinggiran Koin Gerigi?" (41 s)
Bengkel uang kuno, pencuri mengikis koin, mesin gerigi dibongkar, perbandingan koin, dompet, lalu loop ke frame awal.

Rekaman suara tidak ikut di repo. Taruh di `voices/vo_asli.wav` (40,09 s) sebelum menjalankan `score.py`.

1. Salin folder ini ke `~/Videos/video-style/koin-gerigi`, lalu `dk.py still koin-gerigi 4.3` (engine ikut disalin).
2. Dari folder proyek: `python <kit>/tools/score.py score.json audio`.
3. Dari lemo-opuscar: `node core/render/video.mjs <proyek> --size 1080x1920 --fps 60 --workers 4 --out <proyek>/out/final_raw.mp4`.
4. `./mux.sh out/final_raw.mp4 audio/mix.wav video_final.mp4 60` (-14 LUFS).
5. Thumbnail: `node <kit>/tools/thumb.mjs <proyek> 0 thumb=1 thumbnail.png`.
