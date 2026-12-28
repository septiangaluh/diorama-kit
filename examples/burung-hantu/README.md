# Contoh: Rahasia leher burung hantu (48,65 s)
Sumber saja, tanpa rekaman suara dan video. Isi: burung hantu prosedural berbulu (`owl.js`), badan dan kepala terbelah dengan bidang potong, 14 ruas leher yang terpuntir mengikuti kepala, pembuluh darah dengan butir berjalan, hutan malam (`world.js`), loop ke frame awal.
- Engine tidak ikut disimpan: salin folder ini ke folder proyek video, lalu `dk.py sync` (atau `dk.py still`, yang menyalin engine otomatis).
- Suara: taruh narasi sebagai `vo.wav`. Waktu kata ada di `words_raw.json`, caption di `script.js`. Musik dan SFX: `score.py score.json out/audio` dari folder proyek.
- Render, lalu gabungkan: `gabung.sh <video> <mix.wav> <keluar.mp4> <fps> <crf>`.
- Thumbnail: `thumb.mjs <proyek> 0 "thumb=N" <keluar.png>`; N=1 leher 270, N=2 mata terkunci, N=3 kepala kebalik (yang dipakai).
- Fakta dan batasannya: `FACTS.md`.
