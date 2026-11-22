---
name: diorama-bongkar
description: Membuat video potret 9:16 gaya "Diorama Bongkar": papan diorama berlapis (lingkungan sesuai topik), lalu subjek dipotong, dibuka berlapis, atau diperlihatkan isinya dengan label bergaris, zoom berantai (x1 sampai xN), HUD breadcrumb, minimap, dan caption per kata. Topik apa saja (hewan, gawai, mesin, gunung, tubuh, makanan, kota). Contoh jadi: ikan mas (cutaway) dan HP cepat panas (explode berlapis + peta panas). Pakai saat user mengetik /diorama-bongkar atau minta video penjelasan "dibongkar" dengan diorama 3D.
argument-hint: "<topik>  contoh: /diorama-bongkar kenapa HP cepat panas"
---

# /diorama-bongkar

Kit: `{KIT}`. Alat: `{PY} {KIT}/tools/dk.py` (perintah `doctor`, `new`, `sync`, `check`, `still`, `compare`). Panduan mutu dan jebakan: `{KIT}/guides/diorama.md` (**baca sampai habis dulu**; salinan: `{SKILL}/reference/diorama.md`).

Contoh acuan (baca kodenya, jangan menulis ulang engine):
- `{KIT}/examples/ikan-mas` : cutaway badan, organ terangkat, papan kolam.
- `{KIT}/examples/hp-panas` : papan ruangan, ponsel berlapis, peta panas, layout label bertumpuk.

## Cara bicara dengan user (wajib)
- Bahasa Indonesia, poin pendek, maksimal 5 poin per pesan, kata sederhana. Tanpa em dash, tanpa "bukan X tapi Y", tanpa penutup tanya setelah tiap jawaban. Aturan humanizer di CLAUDE.md global berlaku.
- Setiap file yang disebut ditulis dengan path absolut lengkap dalam satu bagian. User sering kerja jarak jauh: kirim gambar dan file dengan SendUserFile dan sebut path-nya.
- Jujur: gerak, irama, dan suara tidak bisa kamu nilai (hanya frame diam dan angka). Katakan itu setiap kali mengirim preview.
- Jangan unduh atau beli apa pun (model 3D GLB, aset AI, font, suara berbayar) tanpa izin user. Jangan push ke GitHub atau mengunggah apa pun tanpa diminta user. Jangan meminta kunci API di chat.
- Tanpa merek dan tanpa tulisan buatan AI di gambar. Angka tanpa sumber tidak boleh tampil di layar.

## Alur (satu gerbang demi satu, jangan loncat)

**0. Siapkan alat (diam-diam).** `dk.py doctor`. Kalau ada yang kurang, perbaiki yang aman (mis. sinkron engine), jangan bertanya soal hal yang sudah dipasang.

**1. Riset fakta.** Cari fakta topik dari sumber yang bisa dipertanggungjawabkan (WebSearch/WebFetch). Tulis `FACTS.md` di folder proyek: angka, kutipan persis, URL, dan cakupan klaim (mis. "isi cepat" berbeda dari "pengisian"). Label di layar mengikuti kutipan persis. Angka tanpa sumber tidak ditampilkan.

**2. Tabel rancangan, lalu tunggu OK user.** Satu tabel pendek berisi:
1. Papan dan lingkungan (kolam, kamar, jalan, dapur, ladang, lab; mode `pondBoard` atau `roomBoard`, atau papan baru).
2. Subjek (apa yang dibongkar) dan bentuknya (profil 3D, rakitan kotak, extrude).
3. Mode bongkar: `cutaway` (badan terbelah + bagian terangkat) atau `explode` berlapis (`guideMode:'corners'`, label `placeStack`), plus overlay umum (`heat`).
4. Tiga sampai enam bagian dan jangkar labelnya.
5. Rantai zoom (x1 papan, xN subjek, xM bagian) dan satu visual konsep.
6. Tiga pilihan hook, pilih satu dengan alasan singkat (tanpa janji viral).
Tunggu OK. Satu kelompok pertanyaan saja (maksimal 4, tandai pilihan rekomendasi).

**3. Naskah dan suara.** Tulis naskah per adegan (`lines.json`: `[{"id","text","lang":"id"}]`, kalimat 3 sampai 8 kata), tunjukkan ke user, tunggu setuju. Suara: edge-tts Microsoft (bawaan, gratis; sudah dipasang di venv kit), atau ElevenLabs lewat situs (`{PY} {KIT}/tools/dk.py vo <proyek> script` menulis `script_elevenlabs.txt`, berhenti dan tunggu mp3 user, lalu `{PY} {KIT}/tools/dk.py vo <proyek> ingest`). Detail: `{KIT}/guides/suara.md`. Durasi tiap adegan mengikuti suara, jangan menebak.

**4. Tiga frame emas, lalu tunggu ACC.**
1. `{PY} {KIT}/tools/dk.py new <slug>` (membuat `{PROJ}/<slug>` dan menyalin engine). Salin pola dari contoh terdekat.
2. Tulis hanya kode topik: `world.js` (papan + benda), `topic.js` (bagian, heat, fakta), model subjek, `film.js` (adegan + HUD). Kalau engine kurang (mode papan baru, props, overlay), tambahkan di `engine\` secara **umum** (tanpa `if ikan`), jalankan `dk.py sync`, catat di `guides\diorama.md`.
3. `dk.py check <slug>`, lalu `dk.py still <slug> <t> --q "scene=...&hud=...&ho=3" --prefix x` untuk tiga frame: (a) papan x1 dari atas DENGAN judul hook besar (lihat aturan hook di bawah), (b) subjek utuh close-up, (c) subjek dibongkar dengan label, plus bonus (d) zoom ke satu bagian. `ho=3` menampilkan HUD penuh.
4. Periksa dengan daftar cek mutu di `guides\diorama.md`: variasi benda, label tidak tumpang tindih dan tidak berpotongan, zona aman potret (kanan 175 px, bawah 470 px), breadcrumb terbaca (pelat gelap otomatis di latar terang: `S.begin(hx)`), subjek utuh terlihat di frame.
5. Aturan tetap hook: adegan pembuka = JUDUL HOOK besar di tengah layar dari kalimat s01 (`TH.hookTitle`, bawaan gaya B "poster"; opsi gaya A "stiker berlapis"). Judul hook memakai gaya judul, tidak boleh sama dengan gaya caption; stabilo kuning khusus caption. Aturan pemecahan kalimat s01 untuk B: kicker = kata tanya/pembuka (Kenapa/Apa/Bagaimana/Berapa), judul besar = subjek utama 1-2 kata kapital (maksimal 2 baris, otomatis menyusut), pita mint = sisa kalimat. Contoh ep002: kicker KENAPA, judul KAWAH / PUTIH, pita "bisa berubah warna?". Pusat y 42-48%, di luar zona kanan 175 px, scrim gelap lembut di belakang, diorama tetap terlihat. Masuk: huruf naik dari bawah dengan mask sesuai waktu kata (words.json), pita tergulir dari kiri; keluar memudar ke atas sekitar 0,3 s setelah kata terakhir sementara zoom ke subjek mulai. Caption bawah s01 tidak ditampilkan selama judul tampil. SFX: pop per bagian + whoosh saat judul keluar. Frame emas (a) wajib menampilkan judul ini.
5. Aturan tetap anti-statis: tidak boleh ada adegan atau jeda lebih dari 2 detik tanpa perubahan visual besar, terutama adegan konteks sebelum bongkar (s02/s03). Isi dengan aksi nyata, bukan kamera diam atau orbit kosong: pelaku kecil yang bergerak (kendaraan, orang) diikuti kamera atau dishoot dari satu sudut, orang muncul (pop) lalu menyebar, kamera turun/menyelam ke subjek, riak/uap/gelembung, label bergaris. Pelaku jangan kegedean (maksimal sekitar 20% lebar layar), jangan menabrak atau menembus benda lain, bentuk mengikuti referensi nyata (contoh ep002: angkot oranye, kursi biru, sisi terbuka, atap tertutup). Cek lembar kontak 2 detik: tiap frame berurutan harus beda jelas di 5 detik mana pun.
5. Kirim ketiga frame ke user (SendUserFile) dengan penilaian jujur, tunggu ACC. Perubahan kecil: ubah, lihat frame, jangan render dulu.

**5. Animasi, mix, render.**
- Timeline per adegan di `film.js` (kamera mengikuti `onFrame(t)`), suara dan HUD sesuai durasi dari `dur.json`.
- Efek dan musik dibuat dari kode (`{LEMO}/core/audio`); tanpa musik berhak cipta.
- Musik dan SFX (aturan tetap): satu lagu berirama dari kode, bukan loop datar, diorkestrasi per adegan sesuai isi (hook ringan, beat masuk saat bongkar, naik saat tegang, breakdown di fakta angka, groove penuh di tips, outro pas di ketukan terakhir). Pergantian bagian di batas ketukan terdekat dengan awal adegan dari `dur.json`. Buat tabel "adegan, bagian musik, sfx" di TREATMENT sebelum mix. SFX per aksi visual (zoom, bagian terlepas atau terpasang, label masuk, overlay, stempel fakta, tip, penutup). Alat: `{KIT}/tools/score.py` dengan spesifikasi `score.json`.
- Narasi selalu jelas: musik diredam -10 sampai -12 dB saat bicara (attack 30 ms, release 300 ms), EQ musik dipotong 1-4 kHz, SFX 6 dB di bawah puncak narasi dan tidak menimpa kata kunci, total -14 LUFS. Laporkan LUFS narasi, musik saat bicara dan musik saat sunyi ke user sebagai bukti (AI tidak bisa mendengar).
- Tema tampilan: bawaan 'bongkar' (`engine\theme.js`); 'ref' hanya untuk pembanding.
- Adegan pembuka memakai `TH.hookTitle(hx, {words:[{w,t,key,hot,nl}], tOut}, t)` dari `engine	heme.js` (contoh: ep002 `video.js` konstanta HOOK); pop SFX per kata di `score.json` pada waktu kata.
- Render preview 540x960 dulu (`node core\render\video.mjs <proyek> --size 540x960`, jalankan dari `{LEMO}`), cek lembar kontak (`core\render\sheet.py`, minimal 1 frame per 2 detik), kirim. Final 1080x1920 setelah ACC, mux ke -14 LUFS dengan `core\render\mux.sh video.mp4 mix.wav out.mp4`. Satu render saja pada satu waktu.

**6. Serahkan.** Path lengkap MP4, durasi, ringkasan isi, sumber fakta (`FACTS.md`), batasan jujur (audio dan gerak belum dinilai AI, bagian yang masih terlihat prosedural), lalu satu pertanyaan: mau ubah apa?
Hasil final disalin ke `G:\My Drive\Motion-Video\diorama-bongkar\epNNN_<slug-topik>\` (NNN = nomor ep berikutnya; cek dulu folder `ep*` yang sudah ada). Isi: MP4 final, lembar kontak, `FACTS.md`, naskah (`script_elevenlabs.txt`), dan `caption.txt` untuk TikTok (tanpa klaim berlebihan, sertakan sumber). Jangan unggah atau posting. Sebelum diserahkan: lembar kontak 1 frame per 2 detik, `blackdetect`, dan `readcheck` bila halaman punya `window.TEXTS(t)`.

## Aturan mesin (jangan dilanggar)
- Pakai engine dan contoh, jangan menulis ulang. Setiap perubahan engine harus umum dan dicatat.
- Bagian baru berbentuk **penyedia aset**: `{ id, nama, jangkar, titikKamera, offsetExplode, posisiAsal, rotAwal, sumber:{type:'procedural'|'glb'|'ai3d'} }`. Model GLB atau AI 3D dari luar hanya dengan izin user.
- Semua benda alam dan buatan diacak dengan `mulberry` per benda (tidak ada dua yang identik, tidak ada grid).
- Zoom `xN` dihitung dari kamera nyata, bukan angka karangan.
- Frame yang tampak statis, penuh teks, atau label menimpa subjek wajib diperbaiki sebelum dikirim.

## Jebakan yang pernah terjadi (ringkas; lengkap di diorama.md)
- Tulis kode dengan Write tool, bukan heredoc yang berisi `'''` atau banyak tanda kutip (bash gagal "unexpected EOF"). Cek sintaks dengan `dk.py check` sebelum render.
- GTAO: `scene.background` memunculkan jajaran genjang hitam; kaca `transmission` dan objek transparan dikeluarkan dari daftar AO; benda terpotong tidak kena AO.
- Opacity .15 pada lapisan DoubleSide yang bertumpuk tetap pekat: sembunyikan (`focusOthers:'hide'`).
- Bidang panas harus di atas komponen tertinggi; kotak pembatas tidak boleh menghitung overlay panas (sudah ditangani `noHeat`).
- Render GTAO tidak deterministik (selisih rata-rata sekitar 0,2 dari 255).
