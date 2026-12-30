# Diorama Kit

Mesin video "Diorama Bongkar" untuk lemo-opuscar: diorama berlapis, benda terbelah, bagian terangkat, kamera terbang ke tiap bagian, HUD.

- `engine/`: modul bersama (disalin ke tiap proyek oleh `dk.py sync`)
- `templates/topic/`: kerangka topik baru
- `examples/ikan-mas/`: contoh jadi (kolam, ikan, organ), dengan `baseline/` frame acuan
- `tools/dk.py`: perintah `doctor`, `new`, `sync`, `check`, `still`, `compare`
- `guides/diorama.md`: alur, daftar cek mutu, jebakan

## Pasang (satu perintah)
Ekstrak zip, lalu minta Claude Code: **"Baca SETUP.md dan setup Diorama Kit ini"**. Atau jalankan sendiri di folder kit: `python tools/setup.py --yes`.
Itu memasang semua alat (git, node, ffmpeg, venv Python, lemo-opuscar, Chromium, slash command `/diorama-bongkar`) dan menjalankan render uji. Setelah selesai buka sesi Claude Code baru dan ketik `/diorama-bongkar <topik>`.

Catatan penulisan path di panduan: `{KIT}` = folder kit ini, `{LEMO}` = folder lemo-opuscar, `{PROJ}` = `~/Videos/video-style`, `{PY}` = Python venv kit (`.venv`). Di skill terpasang, token itu sudah diisi otomatis.

Perintah harian: `python tools/dk.py doctor | new | sync | check | still | compare | vo | install-skill | setup`.
Contoh jadi: `examples/ikan-mas`, `examples/hp-panas`, `examples/kawah-putih` (video penuh dengan cutaway, judul hook, angkot), `examples/platypus` (video penuh gaya sinematik, loop).

## Tema, musik, dan skill
- `engine/theme.js`: tema tampilan 'bongkar' (bawaan) dan 'ref' (pembanding).
- `tools/score.py`: musik dan SFX dari kode + mix (ducking, EQ, level) dari `score.json`.
- `examples/hp-panas/`: video penuh "Kenapa HP cepat panas" (`video.js`, `script.js`, `score.json`).
- `skill/`: skill `/diorama-bongkar`. Pasang dengan `python tools/dk.py install-skill`.
- Lisensi: MIT (lihat `LICENSE`). Lisensi pihak ketiga: `THIRD_PARTY_LICENSES.md`.

## Gaya kedua: sinematik perspektif
- `/diorama-sinematik <topik>`: skill di `.claude/skills/diorama-sinematik`, terbaca otomatis saat Claude Code dibuka di repo ini. Dunia dan tema sama, kameranya `engine/cine.js`.
- Panduan: `guides/sinematik.md`. Kerangka: `python tools/dk.py new <nama> --gaya sinematik`. Contoh: `examples/hp-panas/sinematik.js` (`scene=sinematik`).
