# SETUP (untuk Claude Code)

Pengguna minta: "setup Diorama Kit dari zip ini". Kerjakan langsung, tanpa bertanya per alat. Semua alat dipasang sekali jalan.

1. Zip sudah diekstrak. Folder ini adalah KIT (isinya `tools/`, `engine/`, `skill/`, `SETUP.md`). Boleh di folder mana saja, jangan dipindah setelah setup (path skill ditulis dari lokasi ini; kalau dipindah, jalankan setup lagi).
2. Jalankan dari folder ini: `python tools/setup.py --yes` (Windows: `py tools/setup.py --yes` bila `python` tidak ada). Perintah ini memasang:
   - git, Node 20+, ffmpeg, dan `sh` (Windows: Git Bash) lewat winget/brew/apt bila belum ada
   - venv Python `.venv` (numpy, scipy, soundfile, faster-whisper, edge-tts)
   - lemo-opuscar (mesin render, `git clone` dari GitHub ke `~/lemo-opuscar`), `npm install`, Chromium Playwright
   - slash command `/diorama-bongkar` di `~/.claude/skills/diorama-bongkar` (path diisi otomatis)
   - render uji 1 frame contoh ikan-mas
3. Kalau ada langkah gagal: baca pesannya, perbaiki, jalankan lagi (aman diulang). Setelah winget/brew memasang alat, PATH sering baru terbaca di terminal baru: minta pengguna membuka terminal baru lalu jalankan ulang.
4. Akhir: `python tools/dk.py doctor` harus SIAP semua. Beri tahu pengguna: buka sesi Claude Code baru, lalu `/diorama-bongkar <topik>`.

Catatan:
- Tidak ada akun atau kunci yang dibutuhkan untuk setup. Suara: edge-tts gratis (internet), atau ElevenLabs lewat situs/API milik pengguna (kunci ditaruh pengguna sendiri di `.env`, lihat `guides/suara.md`).
- GPU tidak wajib. Render memakai Chromium bawaan Playwright.
- Hasil video ada di `~/Videos/video-style/<proyek>`.
- Jangan mengunduh model 3D, font, atau aset berbayar tanpa izin pengguna.
