# Air dingin vs air biasa (gaya sinematik, 47 detik)
Proyek lengkap episode "Kenapa air dingin terasa lebih cepat ngilangin haus?".

Tidak ada di sini karena repo publik dan `.gitignore` mengecualikannya: rekaman suara (`voices/vo_asli.wav`) dan video hasil. Simpan keduanya sendiri.

## Render ulang
`KIT` = akar repo ini, `P` = `~/Videos/video-style/air-dingin`.
1. Salin folder ini ke `P`, lalu salin `KIT/engine` ke `P/engine`.
2. Taruh rekaman suara di `P/voices/vo_asli.wav`.
3. Dari dalam `P`, buat musik, SFX, dan mix: `python KIT/tools/score.py score.json out/audio` (pakai python venv kit).
4. Dari `~/lemo-opuscar`: `node core/render/video.mjs P --size 1080x1920 --fps 60 --workers 4 --q "hud=1" --out P/out/final_raw.mp4`
5. Dari dalam `P`: `mkdir -p ep_final`, lalu `sh mux.sh out/final_raw.mp4 ep_final/video_final.mp4 60`

Thumbnail: dari `~/lemo-opuscar`, `node core/render/still.mjs P 0 --size 1080x1920 --q "thumb=1&hud=1"`.
Cek frame: `sh shot.sh 540x960 2 15.4 28.8`.
