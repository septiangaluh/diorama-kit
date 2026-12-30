# Contoh: Platypus, gabungan 3 binatang (gaya sinematik, 57 s)
Sumber saja, tanpa suara, video, dan salinan engine (dikecualikan `.gitignore`). Empat adegan 3D dalam satu `film.js`: sungai, meja 1799, bongkar, sarang. Awal dan akhir menyambung (loop).

- `film.js`: timeline, kamera (`cineCam`), HUD, subtitle, watermark. `?thumb=1` = thumbnail, `cek=1` = laporan penghalang.
- `hewan.js` platypus, bayi, bebek, otter, beaver; `world.js` sungai; `meja.js` meja 1799; `sarang.js` sarang, telur, susu.
- `caps.js` subtitle per kata; `audio/whisper.json` waktu kata; `score.json` musik 96 BPM + SFX; `audio/report.json` level suara.
- `frame_emas/`, `lembar_kontak.jpg`, `thumbnail.png`: acuan hasil. Fakta: `FACTS.md`. Rancangan: `TREATMENT.md`.

## Membuat ulang
1. Salin `engine/` dari akar repo ke folder ini. Taruh rekaman VO asli (56,97 s) di `audio/vo_asli.wav`; waktu subtitle terikat ke rekaman itu.
2. Musik: dari folder ini, `python ../../tools/score.py score.json audio/mix`.
3. Gambar: dari `~/lemo-opuscar`, `node core/render/video.mjs <folder ini> --size 1080x1920 --fps 60 --workers 4` (sekitar 1 jam di container 4 inti).
4. Gabungkan: loudnorm dua tahap ke -14 LUFS, lalu ffmpeg H.264 CRF 18 + AAC 192k.
