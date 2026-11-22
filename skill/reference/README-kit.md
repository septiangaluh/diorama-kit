# Diorama Kit

Mesin video "Diorama Bongkar" untuk lemo-opuscar: diorama berlapis, benda terbelah, bagian terangkat, kamera terbang ke tiap bagian, HUD.

- `engine/`: modul bersama (disalin ke tiap proyek oleh `dk.py sync`)
- `templates/topic/`: kerangka topik baru
- `examples/ikan-mas/`: contoh jadi (kolam, ikan, organ), dengan `baseline/` frame acuan
- `tools/dk.py`: perintah `doctor`, `new`, `sync`, `check`, `still`, `compare`
- `guides/diorama.md`: alur, daftar cek mutu, jebakan

Mulai: `{PY} {KIT}/tools/dk.py doctor`
Render contoh: `{PY} {KIT}/tools/dk.py still ikan-mas 0.5 --q "scene=organs&ex=1&hud=o1&ho=1.5" --prefix o1_`
Hasil ada di `{KIT}/examples/ikan-mas/stills`.
