# Diorama Bongkar: panduan engine dan daftar cek mutu

Gaya: diorama kotak berlapis (rumput, tanah, tanah liat, dasar gelap), kamera isometrik menyusut ke satu benda, benda itu dipotong separuh, bagiannya terangkat sedikit, kamera terbang ke tiap bagian dengan label dan HUD. Contoh jadi: `{KIT}/examples/ikan-mas`.

## Alur kerja
1. `{PY} {KIT}/tools/dk.py doctor`
2. `dk.py new <nama>` membuat `{PROJ}/<nama>` dari `templates/topic` (engine ikut disalin).
3. Isi `topic.js` (bagian + badan terbelah) dan teks HUD di `film.js`. Papan dan benda alam dibangun dari `engine/board.js` dan `engine/props.js`; tiru `examples/ikan-mas/world.js`.
4. `dk.py still <nama> 0.5 --q "scene=organs&ex=1&hud=o1&ho=1.5" --prefix o1_` lalu lihat framenya. Selalu lihat frame sebelum render penuh.
5. `dk.py compare out.png a.jpg b.jpg` untuk membandingkan berdampingan.

Modul engine (`engine/`): `rng` (acak berbenih, jitter, Poisson), `palette`, `board` (papan + kolam), `props` (pohon, batu, rumput, reed), `post` (komposer GTAO + tilt-shift), `camera` (ortho diorama, bingkai otomatis, proyeksi), `labels` (label otomatis), `subject` (penyedia aset prosedural/GLB), `explain` (bongkar + fokus), `hud`, `stage` (renderer dan siklus render lemo).

## Penyedia aset (organ prosedural sekarang, GLB nanti)
Tiap bagian: `{ id, nama, jangkar, titikKamera, offsetExplode, posisiAsal, rotAwal, sumber }`.
- `sumber`: `{type:'procedural', build}`, `{type:'glb', url, targetSize|scale, rot, anchors, keepMaterial, material}`, `{type:'ai3d', prompt, file}` (sama dengan glb setelah file ada).
- `loadGLB` memakai GLTFLoader three, menormalkan ukuran ke kotak `targetSize`, memusatkan model, dan menghitung jangkar dari bounding box (tengah, atas, bawah, depan, belakang) bila tidak diberikan. `keepMaterial:false` mengganti material ke MeshPhysicalMaterial.
- Jalur GLB sudah diuji dengan kubus kecil. Model asli belum ada. Unduhan atau aset berbayar butuh izin user.

## Daftar cek mutu
- Badan terbelah tetap benda 3D berwarna asli, organ terangkat sedikit (offset 0,3-0,6 tinggi badan) ke atas atau depan, garis pemandu putus-putus ke posisi asal.
- Semua bagian di dalam frame. Bingkai kamera dihitung dari kotak gabungan, jangan dari mata.
- Label tidak menimpa bagian mana pun: pakai `labels.js`, bukan koordinat tangan. Cek tanpa label: organ masih bisa dikenali?
- Zoom ×N dihitung dari kamera nyata (`baseZoom` kali jarak bingkai penuh per jarak sekarang). Tulis angkanya apa adanya.
- Fokus: bagian lain .15, rim light biru kuat, latar blur. Badan disembunyikan saat fokus (opacity .15 pada badan menumpuk lapisan dan tetap pekat).
- HUD terbaca di layar HP: judul label 44 px, subjudul 28 px, breadcrumb 32 px, angka zoom 84 px, caption 64 px, judul besar Inter 900 sekitar 118 px dengan scrim.
- Adegan pembuka = judul hook (`TH.hookTitle`, gaya B poster) di tengah layar: kicker kata tanya, judul 1-2 kata kapital, pita mint sisa kalimat; scrim gelap, diorama tetap terlihat; gaya judul bukan gaya caption (tanpa stabilo kuning); caption bawah s01 tidak dobel; frame emas (a) menampilkan judul ini.
- Tidak ada jeda statis: tiap 2 detik ada perubahan visual besar (pelaku bergerak diikuti kamera, pop orang, kamera menyelam, efek). Adegan konteks sebelum bongkar wajib berisi aksi, bukan hanya narasi di atas pemandangan diam. Pelaku tidak kegedean dan tidak menembus benda lain.
- Jangan ada teks atau elemen di zona aman potret (kanan 175 px, bawah 470 px) bila untuk TikTok.
- Tidak ada merek dan tulisan buatan AI. Sumber fakta di FACTS.md, bukan placeholder.
- Benda alam: benih berbeda per benda, tidak ada pola simetris. Lihat pohon, batu, rumput sebelum menyerahkan.

## Jebakan yang sudah dialami
- **AO dan background.** GTAOPass di kamera ortho menggambar `scene.background` (tekstur) di pass normal dan memunculkan jajaran genjang hitam. `engine/post.js` membungkus render GTAO: background dan fog dimatikan, objek transparan dan garis disembunyikan, lalu dikembalikan.
- **AO dan clipping.** Pass normal GTAO tidak mengenal `clippingPlanes`, jadi benda yang dipotong dirender tanpa AO (lapis sendiri atau `ao:false`). Jangan menaruh benda terpotong di lapisan ber-AO.
- **PCHIP untuk profil.** Profil badan (tinggi atas dan bawah per posisi) memakai interpolasi PCHIP agar tidak melebihi data (spline biasa membuat benjolan). Lihat `examples/ikan-mas/fish.js`.
- **Seed acak untuk semua benda alam.** Satu `mulberry` per benda, verteks digeser lewat hash posisi supaya verteks bersama bergeser sama (tanpa retak), lalu `computeVertexNormals`. Pohon dengan Poisson disk (jarak min 3,1). Pohon simetris langsung terlihat palsu.
- **Label otomatis dari bounding box.** Kotak layar tiap bagian dari `Box3.setFromObject` ke 8 sudut yang diproyeksikan; label dicari di ruang kosong terdekat. Untuk bagian miring panjang (tulang belakang di fokus) kotak AABB terlalu besar: taruh manual.
- **Opacity menumpuk.** Material DoubleSide transparan beropasitas .15 yang bertumpuk beberapa lapis tetap terlihat pekat. Sembunyikan atau gabungkan mesh.
- **Blur latar.** Ikan latar samping dirender terpisah lalu diburamkan dengan `filter: blur()` kanvas 2D, ditempel sebagai plane. DOF fokus memakai tilt-shift (center dari proyeksi target).
- **Render tidak deterministik.** GTAO dan bayangan beda sedikit tiap render (mean selisih sekitar 0,24 dari 255). Jangan menuntut piksel identik saat membandingkan.
- **Sintaks.** String JS satu baris tidak boleh berisi baris baru dari python; pakai template literal. Cek dengan `dk.py check`.
- **Batas organ prosedural.** Organ dari kode terbaca sebagai clipart 3D rapi. Realisme lebih tinggi butuh model GLB asli (HuBMAP CCF CC BY 4.0, Z-Anatomy CC BY-SA 4.0 sebagai kandidat) atau model buatan AI; keduanya perlu keputusan user.

## Tambahan G6 (contoh hp-panas): mode ruangan, props ruangan, overlay panas
- `board.js` `roomBoard(g, R, {H, F, wallH, wallT, win, shaft})`: lantai kayu papan bergaris, dinding belakang (jendela berlubang) dan kiri terpotong tebal, strata kayu/beton/dasar gelap, berkas cahaya jendela. Tanpa air.
- `room.js` (diekspor lewat `props.js`): `deskWork, chairOffice, deskLamp, mug, bookStack, pottedPlant, wallOutlet, charger, cable, sagPoints, shelfWall`. Semua memakai benih R pemanggil.
- `heat.js` `makeHeat(spec)`: peta panas shader di permukaan lapis + garis gelombang naik. Dipasang lewat `cfg.heat = { idBagian: spec }` di `makeExplain`; otomatis disembunyikan saat bagian lain di fokus. Titik panas `[x, y, radius, kekuatan]` di koordinat bentuk lokal.
- `explain.js` opsi baru: `guideMode:'corners'` (garis putus di 4 sudut), `rigRot`, `fit:'orbit'` (jarak bingkai dari proyeksi sudut kamera, bukan AABB, dengan `fitMx/fitMy`), `focusOthers:'hide'`, `lights:'none'`, anchor di `titikKamera`. Body kosong boleh (rects melewatinya). Tanpa opsi baru hasil lama identik (diuji ulang ikan-mas, selisih 0.09/255).
- Kendala: titik panas yang terlalu rendah tertutup komponen (taruh bidang panas di atas komponen tertinggi); kaca `transmission` harus dikeluarkan dari daftar `hide` GTAO; jangan taruh bidang cahaya jendela melintasi meja.
- Label bertumpuk (explode berlapis): `labels.js` `placeStack(items, {scale})` (file `stack.js`) memakai hull layar tiap lapis dari `explain.hulls()`; label bergantian kiri/kanan, garis pendek dengan satu tekukan (`via`), biaya besar bila memotong lapis atau garis lain. `HD.label` menerima `scale` dan `via`. Ponsel penuh tinggi tidak muat 70% lebar bersama label; sekitar 50% lebar dengan label skala .78.
- Pelat HUD otomatis: `S.begin(hx)` (di `stage.js`) menghapus HUD lalu memanggil `HD.autoPlate` yang menggambar pelat gelap bila latar di bawah breadcrumb terang.
- Overlay panas: di luar titik panas alpha 0 (warna asli terbaca), garis gelombang tipis memudar di ujung (shader), `fit:'orbit'` + `shiftY` untuk bingkai bongkar.

## Gerak (engine/anim.js) — contoh: examples/ikan-mas/demo.js (scene=demo, 18 s)
- Rantai kamera: `makeChain([{ t, scene, target, zoom, azimuth, elevation, ease }])`; `chain.at(t)` memberi adegan, waktu lokal, pose terinterpolasi (eio/lin/out/back). Tiap adegan THREE.Scene sendiri dengan post sendiri; `onFrame` memilih `st.cam`/`st.post` per frame.
- Pindah adegan tanpa potongan keras: `veil(t, chain.switches)` (0..1, lebar 0,4 s) dipakai untuk kabut HUD (`drawVeil`) dan kekuatan tilt-shift/haze.
- Zoom xN dihitung dari kamera nyata (ortho: `VW0 / VW`; explain: `api.zoom`). Zoom ke bagian bisa jauh lebih besar dari tebakan (gelembung renang jadi x40).
- explain.js `dynamic:true`: atur tiap frame `api.exFn(id,i)` (bongkar per bagian, pakai `stagger`), `api.camId` + `api.camK` (fokus 0..1, redup bagian lain), `azOff/elOff` (drift). Redup memakai `setA` yang bisa dikembalikan (bukan permanen).
- Jebakan: `eio()` dari rng.js TIDAK mengunci nilai di luar 0..1 (negatif jadi besar positif). `EASE.eio` di anim.js sudah dikunci; pakai itu untuk waktu mentah.
- Gerak hidup: `swayTrees` (objek `userData.sway`), `makeRipples`, `drift` (kamera ~1%/s), ekor ikan berpivot (`fish.tail`), gelembung naik. Cutaway: `body.cutTo(r)` (tutup potongan ikut disapu).
- Label diketik 30 huruf/detik (`HD.label` dengan waktu lokal); penempatan label dihitung SEKALI saat build supaya semua worker render sama.
- Transisi (ronde 2): `veil(t, [{t, from, to, half, max, hold}])` berwarna dan berpuncak rendah (jangan sampai layar putih); pindah adegan dengan MATCH: ukur kotak ikan di adegan tujuan (`exp.rects().body`), cari pose kamera adegan asal yang menghasilkan kotak sama (iterasi zoom/target), lalu pudarkan lingkungan (opacity bahan) ke warna latar tujuan sebelum pindah. `explain` dynamic: `api.shiftY` (px), `api.push` (dorongan zoom), `focusFit` + `focusAz` (bingkai fokus dari kotak bagian).
- Jebakan: bidang potong `fish.setCut` harus memakai posisi/skala DUNIA (ikan di dalam rig); sirip dada transparan ikan-mas menghasilkan kotak hitam sesekali pada post lemo di adegan samping (disembunyikan di demo); pindai semua frame dengan skrip (piksel hitam di 70% atas) sebelum mengirim; jangan memutar kelompok ikan di sumbu z kecil-kecil (memicu hal yang sama).
- Aturan kamera umum `clampToBox(rect, W, H, {margin, center, w, minS})` di anim.js: zoom/dorongan dibatasi supaya kotak ikan/organ tetap di bingkai (margin 6%), isi digeser ke titik pusat. Ortho: zoom *= s, target digeser; explain: `push *= s`, `shiftX/shiftY`. Beri dorongan dasar `<1` agar pose awal punya margin. Cocokkan cahaya antar adegan dengan `api.lightK` (kali semua lampu dan env) yang naik ke 1 setelah match; ukur warna rata-rata ikan di kedua frame untuk menentukan faktor awal.


## Tema 'bongkar' (identitas kita, bawaan sejak G8) dan tema 'ref' (hanya pembanding)

Modul `engine\theme.js`: `getTheme('bongkar'|'ref')`, dipilih lewat `?theme=ref` (bawaan bongkar). Antarmuka sama untuk kedua tema: `TH.label(x, L, t)`, `TH.zoom(x, {zoom, trail, idx}, t)`, `TH.caption(x, kata, t, {y, cx, maxW})`, `TH.fact(x, F, t)`, `TH.cite`, `TH.measure(judul, sub)` (lebar kartu), `TH.bg.room()/close()`, `TH.board.cake`.
- Label: kartu kertas krem (#f6f1e7, radius 18) dengan nomor oranye bulat, judul Inter 800 46 px, subjudul Inter 500 28 px, penunjuk garis tinta 3 px bertepi krem dengan titik di ujung. `placeStack` menerima `w` (lebar kartu) dan `ptrMid:true` supaya penunjuk keluar dari tengah kartu.
- Zoom: cincin kaca pembesar kiri atas berisi angka (mis. 6x), di bawahnya jejak titik bertingkat (Kamar / Meja / HP / Chip); titik aktif oranye. Angka dari kamera nyata.
- Caption: Inter 900 68 px putih, tepi tinta 6 px, kata kunci distabilo kuning miring (#ffd34d, teks tinta). Tulis kata sebagai `{w, t, key, nl}`; `nl:true` memaksa baris baru. Maksimal 2 baris, lebar 860 px, pusat x 500 (menghindari kolom kanan), y 1500. Pecah per frasa mengikuti suara, tidak boleh ada satu kata sendirian.
- Fakta: stempel oranye bergerigi (`TH.fact`, opsi r, cx, cy, srcX, srcY) dengan angka besar dan sumber di pil kertas kecil. Jangan menutup subjek lebih dari 30%.
- Palet: krem, oranye #ff7a3d, tinta biru tua #1d2430, mint #49c6a5. Latar close-up `gradGrainBG` (biru tinta ke ungu + butir halus), latar kamar krem hangat.
- Papan: `roomBoard(g, R, { cake:true })` = strata berwarna seperti kue lapis (tinta, mint, oranye, krem), tepi membulat besar, dinding berbevel kecil, berdiri di atas bayangan lingkaran lembut.
- Jebakan: `S.begin(hx)` (pelat gelap otomatis) hanya untuk tema ref; tema bongkar cukup `hx.clearRect`.

## Video penuh dari mp3 (pola hp-panas/video.js)
- Potong mp3 narasi: transkripsi whisper lokal (`{KIT}/.venv`, model medium di cache; bila av gagal `metadata_errors`, kirim array float32 16 kHz lewat ffmpeg) + deteksi jeda; cocokkan ke s01-s10; jumlah potongan harus sama dengan jumlah baris naskah, kalau tidak, lapor, jangan menebak.
- Timeline = waktu pada mp3 utuh (satu trek narasi dari t=0), batas adegan di tengah jeda antar baris. Caption per frasa memakai waktu kata dari transkripsi.
- `video.js` memegang dua Scene (kamar ortho dan bongkar perspektif dinamis) dan memilih per frame; kabut `veil` menutup perpindahan. `explain.js` punya `api.heatFn(id, t)` (intensitas panas per bagian per waktu) dan `cfg.ghostA` (opasitas bagian non-fokus). Bagian non-fokus yang kacanya `transmission` tidak ikut pudar: sembunyikan (`visible=false`) saat kamera fokus.
- Layar ponsel boleh animasi: kanvas digambar ulang tiap frame (`tickGame(t)` di phone.js).

## Musik, SFX, mix (aturan tetap untuk semua topik; alat `tools\score.py`)
- Musik dari kode = satu lagu berirama sepanjang video (bukan loop datar), diorkestrasi per adegan: hook ringan (keys + hat lembut), beat masuk saat bongkar (kick + bass + riser), pad menghangat dan perkusi rapat saat panas naik, akor minor dan low-pass menutup saat tegang, breakdown (pad + bel) di fakta angka, groove penuh di tips, outro berhenti pas di ketukan terakhir. Pergantian bagian di batas ketukan terdekat dengan awal adegan dari `dur.json`. Tulis tabel "adegan, bagian musik, sfx" di TREATMENT sebelum mix.
- SFX per aksi visual: whoosh zoom, klik tiap lapisan terlepas dan terpasang, pop tiap label, desis saat panas menyala, denyut rendah saat panas terkunci, stempel untuk fakta, ding tiap tip, swoosh penutup.
- Spesifikasi di `score.json` (bpm, bars, sections, sfx, speech). `python tools\score.py score.json out\audio` menulis music.wav, sfx.wav, voice.wav, mix.wav, report.json.
- Narasi selalu di depan: musik diredam -11 dB saat bicara (attack 30 ms, release 300 ms), EQ musik dipotong 1-4 kHz, puncak SFX 6 dB di bawah puncak narasi, total -14 LUFS lewat `mux.sh`. Laporkan ke user LUFS narasi, musik saat bicara, musik saat sunyi (report.json) sebagai bukti, karena AI tidak bisa mendengar.

## Judul hook (komponen tema 'bongkar', dipakai ulang semua topik)
`TH.hookTitle(hx, Hk, t)`: bawaan style 'B' (poster), opsi style 'A' (stiker berlapis: kartu krem miring + stempel "?"). Hk (B) = `{ kicker:'KENAPA', title:['KAWAH','PUTIH'], ribbon:'bisa berubah warna?', times:[t_baris1,t_baris2,t_pita], cx=470, cy=864, maxW=840, tOut, outDur=.45, scrim=.42 }`. Aturan pemecahan: kicker = kata tanya/pembuka (Kenapa/Apa/Bagaimana/Berapa), judul besar = subjek utama 1-2 kata kapital (maksimal 2 baris, otomatis menyusut), pita mint = sisa kalimat (menyusut bila melebar). Judul hook memakai gaya judul, tidak boleh sama dengan gaya caption; stabilo kuning khusus caption. Tidak ada blur latar (HUD 2D tidak bisa mem-blur adegan 3D), hanya scrim. Contoh: ep002 `video.js` konstanta HOOK.

## Pelajaran ep Minangkabau (permukaan berparameter, figur)
- **GTAO dan arah sisi.** Pass normal GTAO memakai material bawaan FrontSide. Permukaan buatan sendiri (atap gonjong `gonjongRoof`) yang sisi depannya menghadap ke bawah tidak tercatat di buffer normal/kedalaman, sehingga isi rumah di bawahnya "tembus" sebagai garis AO di atas atap. Urutkan indeks segitiga supaya sisi depan menghadap kamera (cek dengan menyembunyikan isi: kalau garis hilang, winding terbalik).
- **Atap sebagai lapis bongkar.** Atap, dinding depan, dan isi rumah dibuat grup terpisah; bongkar = atap naik + dinding depan maju dan naik, garis pemandu putus dari sudut. Sembunyikan atap/dinding saat kamera sangat dekat ke dalam rumah.
- **Zona aman @dijelaskeun.** Kamera ortho dengan frustum bergeser (`left = -vw*470/1080`, `top = VH*830/1920`) menaruh target di (470, 830) tanpa menggeser target. Pil tahap Y 260-340 menggantikan `TH.zoom` (lup kiri atas melanggar Y 0-220). Caption `TH.caption` dengan `y:1422, maxW:800` muat di Y 1360-1510.
