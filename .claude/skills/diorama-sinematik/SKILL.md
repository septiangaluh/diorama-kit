---
name: diorama-sinematik
description: Membuat video potret 9:16 gaya "Diorama Sinematik", variasi dari diorama-bongkar dengan kamera perspektif setinggi mata (masuk ruangan, mengitari objek saat dibongkar, menyelam ke bagian terdalam) sebagai pengganti sudut isometrik. Warna, label bernomor, zoom xN, judul hook, dan caption tetap khas diorama-bongkar. Pakai saat user mengetik /diorama-sinematik, atau minta video bongkar/penjelasan yang sinematik, perspektif, tidak isometrik, atau "gaya baru". Untuk gaya isometrik pakai diorama-bongkar.
argument-hint: "<topik>  contoh: /diorama-sinematik kenapa HP cepat panas"
---

# /diorama-sinematik

Alur kerja, gerbang persetujuan, cara bicara, riset, naskah, suara, musik, render, dan serah terima **sama persis** dengan diorama-bongkar. Skill ini hanya mengganti kamera. Aturan produksi di CLAUDE.md user (zona aman, caption, watermark, audio, hasil akhir) tetap berlaku di atas semuanya.

## 0. Siapkan
1. `KIT` = akar repo tempat skill ini berada (tiga folder di atas folder skill ini). Pakai KIT ini untuk semua perintah, **jangan** `~/diorama-kit`: kit di sana berasal dari repo lain dan belum tentu punya `engine/cine.js`.
2. `PY` = `~/diorama-kit/.venv/bin/python` (venv dari setup). `LEMO` = `~/lemo-opuscar`. `PROJ` = `~/Videos/video-style`. `SKILL` = folder skill ini.
3. Jalankan `PY KIT/tools/dk.py doctor`. Bila venv tidak ada, ikuti `KIT/SETUP.md`.

## 1. Baca dulu (urut)
1. `KIT/skill/SKILL.md`: alur lengkap. Token `{KIT}`, `{PY}`, `{LEMO}`, `{PROJ}` diisi nilai di atas.
2. `KIT/guides/diorama.md`: mutu benda, label, jebakan render.
3. `KIT/guides/sinematik.md`: kamera, resep bidikan, aturan. **Menang** bila bertentangan dengan dua berkas di atas.
4. `KIT/examples/hp-panas/sinematik.js`: contoh jadi tiga babak. Tiru polanya, jangan menulis ulang engine.

## 2. Yang diganti dari alur diorama-bongkar
| Langkah | Diorama-bongkar | Di sini |
|---|---|---|
| Proyek baru | `dk.py new <slug>` | `dk.py new <slug> --gaya sinematik` |
| Kamera tempat | `dioramaCam` | `cineCam` (`engine/cine.js`) |
| Kamera bongkar | orbit bawaan `makeExplain` | `cineCam({ cam: exp.cam })`, `pose(t)` setelah `exp.onFrame(t)` |
| Penunjuk label | `exp.hulls()` | `exp.hulls(meshHull)` |
| Tabel rancangan | rantai zoom | rantai zoom **dan daftar bidikan** (babak, detik, dari mana ke mana, fov) |
| Frame emas (a) | papan dari atas | bidikan pembuka setinggi mata dengan judul hook |
| Frame emas (b), (c), (d) | subjek utuh, bongkar, zoom bagian | sama, diambil dari akhir tiap bidikan |

## 3. Wajib sebelum mengirim frame atau video
- Elevasi kamera maksimal .45 rad, tidak ada `dioramaCam` atau `OrthographicCamera` di proyek.
- `dk.py still <proyek> 0 --q "...&cek=1"` mencetak `penghalang: []`. Bila ada isinya, ubah `via` atau pindahkan benda.
- Lembar kontak 1 detik: sudut selalu berubah, subjek utuh di akhir babak tempat dan bongkar.
- Angka zoom dari `pose(t).zoom`, dengan `ref` diisi untuk adegan yang skalanya berbeda.
- Jika user ingin mengubah gaya lebih jauh (bahan, warna), buat tema baru di `engine/theme.js` dan jangan mengubah tema `bongkar`.
