# Suara narasi

Durasi tiap adegan mengikuti suara, jadi suara dibuat sebelum animasi.

1. Tulis `lines.json` di folder proyek: `[{"id":"s01","text":"...","lang":"id"}, ...]` (kalimat 3 sampai 8 kata). Tunjukkan ke pengguna, tunggu setuju.
2. Jalur ElevenLabs lewat situs (gratis, tanpa kunci): `{PY} {KIT}/tools/dk.py vo <proyek> script` menulis `script_elevenlabs.txt`. Pengguna menempelkannya ke situs ElevenLabs, generate satu kali, lalu menaruh mp3 di `<proyek>/voices_el/semua.mp3`. Lalu `{PY} {KIT}/tools/dk.py vo <proyek> ingest` memotongnya jadi `voices/<id>.wav` + `dur.json` (Whisper lokal mencocokkan kata ke naskah).
3. Jalur API: taruh kunci di `{KIT}/.env` (`ELEVENLABS_API_KEY=...` atau `CARTESIA_API_KEY=...`), lalu `dk.py vo <proyek> elevenlabs` atau `cartesia`. Jangan pernah menaruh kunci di chat.
4. Jalur gratis lain: edge-tts (Microsoft, perlu internet) memakai venv kit.
5. Cek lisensi suara (penggunaan komersial) sebelum diunggah. AI tidak bisa mendengar hasilnya: minta pengguna mendengar sendiri.
