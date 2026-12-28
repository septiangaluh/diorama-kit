// Caption per frasa. Waktu kata dari faster-whisper medium pada vo.wav (words_raw.json), ejaan mengikuti naskah user.
export const DUR = 48.65;
const w = s => s.split(' ').map(q => { const [a, t] = q.split('@'); const key = a[0] === '*', nl = a.includes('/'); return { w: a.replace('*', '').replace('/', ''), t: +t, key, nl }; });
const RAW = [
  'tapi@5.04 *kepala@5.18 bisa@5.7 /putar@5.96 *hampir@6.3 *penuh?@6.54',
  'Pasti@7.42 *serem@7.8 banget@8.0 kan.@8.3',
  'Tapi@9.1 hal@9.74 inilah@10.12 yang@10.48',
  'jadi@10.72 *keahlian@11.04 *super@11.5 /dari@11.86 burung@12.2 hantu.@12.5',
  '*Hewan@13.66 *malam@13.88 /yang@14.2 satu@14.36 ini@14.58',
  'punya@14.88 *anatomi@15.18 *tubuh@15.68 /yang@16.08 benar-benar@16.34',
  'di@16.94 luar@17.12 *nalar@17.32 kita.@17.54',
  '*Mata@18.64 mereka@18.78 ternyata@19.3 /*tidak@19.94 *bisa@20.18 *melirik@20.44',
  'bebas@20.8 ke@21.16 samping@21.32 /seperti@21.68 *mata@22.04 *manusia.@22.3',
  'Sebagai@23.44 gantinya,@23.78',
  'Tuhan@24.8 membekali@25.0 /mereka@25.5 dengan@25.92',
  '*empat@26.24 *belas@26.62 ruas@26.88 /tulang@27.12 leher@27.4',
  'yang@27.74 *super@28.02 *lentur.@28.36',
  'Bukan@29.06 cuma@29.56 itu@29.8 saja,@30.02',
  'mereka@30.8 juga@31.04 punya@31.32 /*kantong@31.56 *khusus@31.94',
  'yang@32.44 berfungsi@32.78 sebagai@33.32',
  '*pelindung@33.62 aliran@34.02 /*darah@34.42 ke@34.7 otak@34.86',
  'saat@35.38 kepalanya@35.68 /berputar@36.16 *hampir@36.68 *penuh.@37.0',
  'Jadi@38.0 pas@38.58 mereka@38.74 /mutusin@39.06 buat@39.58',
  '*ngeliat@39.78 *sekitar,@40.12',
  'aliran@41.02 *darah@41.3 ke@41.58 otak@41.76',
  'tidak@42.02 bakal@42.28 *terhambat@42.56 /sama@43.02 sekali.@43.3',
  'Kalau@44.42 bisa@44.62 pilih@44.9 /*satu@45.24 *kemampuan@45.46 hewan@45.92',
  'buat@46.18 *sehari@46.42 aja,@46.76',
  'kamu@47.44 mau@47.56 /*kekuatan@47.74 *apa?@48.12',
].map(w);
export const CAPTIONS = RAW.map((words, i) => { const nx = RAW[i + 1]; const last = words[words.length - 1].t + .75; return { t0: words[0].t - .06, t1: Math.min(nx ? nx[0].t - .06 : DUR, last + .35), words }; });
