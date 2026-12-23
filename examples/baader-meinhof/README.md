# Contoh: Baader-Meinhof / frekuensi ilusi (53,73 s)
Sumber saja (tanpa suara dan tanpa hasil render). Isi: jalan kota dengan orang berjalan, hook sepatu oranye, kepala terbuka 4 lapis, radar otak, loop mulus.
- `human.js`: orang semi-realistis dan sneaker dari kode (`person`, `walk`, `shoe`, `setShoe`), bisa dipakai lagi di topik lain. Pratinjau model: buka halaman dengan `?lab=1` (t = 0 sampai 4).
- `models.js`: kepala berlapis, mahkota. `world.js`: papan jalan, mobil, pohon, kerumunan.
- Musik: `mkscore.py` menulis `score.json`, lalu `tools/score.py score.json out/audio`. Suara asli `audio/vo.wav` tidak disertakan, waktu kata ada di `words_whisper.json`.
- Gabung video dan suara: `mux.sh <video> <keluaran.mp4> 60` (-14 LUFS).
- Folder `engine/` disalin dari kit (`dk.py sync`). Fakta bersumber: `FACTS.md`.
