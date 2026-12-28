# Gaya Sinematik Perspektif: panduan kamera

Dunia, bagian, tema warna, label, judul, dan caption sama dengan Diorama Bongkar. Yang berbeda: kamera perspektif setinggi mata (`engine/cine.js`) yang masuk, mengitari, dan menyelam. Contoh: `examples/hp-panas/sinematik.js` (buka dengan `scene=sinematik`).

## API
- `cineCam({ W, H, shots, cam, cx, cy, drift, ref })` mengembalikan `{ cam, pose(t), ref }`. Untuk bongkar, oper `cam: exp.cam` dan panggil `cine.pose(t)` SETELAH `exp.onFrame(t)`.
- Shot: `{ t0, t1, from, to, via, ease }`. Pose memakai `pos:[x,y,z]` atau `orb:[jarak, az, el]` (radian), plus `look` dan `fov`. Tanpa `from` = lanjut mulus dari shot sebelumnya. `via` melengkungkan lintasan.
- Titik `look` jatuh di (`cx`,`cy`), bawaan (500, 830), jadi subjek otomatis di zona aman.
- `cineFocus(post, pose, { str, width })`: latar kabur, subjek tajam.
- `cineBlocked(cine, root, waktu, [subjek])`: daftar benda yang menutupi subjek. Harus kosong. Hanya mengecek garis ke titik `look`, jadi frame tetap harus dilihat.
- `exp.hulls(meshHull)`: penunjuk label menempel di benda. `screenHull` (bawaan) meleset pada sudut rendah.

## Resep bidikan
| Babak | Kamera | fov | Durasi |
|---|---|---|---|
| Hook / tempat | mulai dari luar ruangan setinggi 5-7 unit, lintasan melengkung (`via`) masuk ke subjek | 52 ke 40 | 2,5-4 s |
| Bongkar | `orb` mengitar 50-70 derajat, el .12 ke .3, mundur sambil lapisan terbuka | 34 | 3-4 s |
| Menyelam | dari shot bongkar tanpa potongan ke satu bagian (`orb` jarak 4-7, el .3-.4) | 34 ke 40 | 1,5-2,5 s |
| Fakta | diam di bagian itu dengan orbit pelan 10-15 derajat (jangan berhenti total) | 40 | sesuai suara |
| Loop | potong ke pose pembuka yang persis sama (`from` shot pertama) | 52 | 0,5-1 s |

## Aturan
- Elevasi maksimal .45 rad (sekitar 26 derajat). Lebih tinggi dari itu kembali terasa isometrik. Jangan pakai `dioramaCam`.
- Perubahan arah hanya di batas shot. Satu shot, satu gerakan utama.
- Fov 30-55. Lebih lebar dari itu membuat benda melengkung di potret.
- Benda berlapis yang dilihat setinggi meja butuh dinding samping (`assembledPhone(s, { shell: true })`), kalau tidak celah antar-lapis terlihat.
- Dinding ruangan yang terlihat dari luar harus punya isi sampai tepi bingkai; cek frame pertama.
- Skala adegan bongkar beda dari ruangan: isi `ref: cineA.ref / skalaObjekDiRuangan` supaya angka zoom nyata. Angka boleh turun saat kamera mundur.
- Saat menyelam, turunkan `exp.lightK` ke sekitar .45 dan nyalakan `heatFn` hanya untuk bagian tujuan; logam dekat kamera mudah silau, redupkan `color` dan naikkan `roughness` materialnya juga sebelum kamera lewat, untuk SEMUA lapisan mengilap di bawah bagian tujuan (contoh: `logam` di hp-panas).
- Lapisan di atas bagian tujuan dipudarkan dengan `exp.fade(id, a)` dalam .55 s pertama menyelam (panggil setelah `exp.onFrame`), supaya tidak lewat di belakang jejak zoom kiri atas.
- Label disembunyikan selama kamera menyelam, lalu satu label baru muncul setelah kamera sampai.

## Cek mutu tambahan
1. `still ... --q "...&cek=1"` mencetak `penghalang: []`.
2. Lembar kontak: tiap frame berjarak 1 detik jelas berbeda sudutnya.
3. Subjek utuh terlihat pada akhir shot tempat dan akhir shot bongkar, tidak menyentuh jejak zoom di kiri atas.
