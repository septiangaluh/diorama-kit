// Naskah ep002: batas adegan (detik pada mp3 narasi, titik tengah jeda) dan caption per frasa. Waktu kata dari whisper (voices/words.json), perkiraan sekitar 0,1-0,3 s.
export const B = [0, 2.67, 5.04, 11.17, 15.41, 18.76, 23.2, 29.35, 34.92, 39.12, 44.34, 50.44, 54.75];
const w = (s, t, key, nl) => ({ w: s, t, key: !!key, nl: !!nl });
export const CAPTIONS = [
  { t0: 0.0, t1: 2.6, words: [w('Kenapa', 0.0), w('air', .5), w('Kawah', .76, 1), w('Putih', 1.04, 1), w('bisa', 1.38, 0, 1), w('berubah', 1.64), w('warna?', 2.02, 1)] },
  { t0: 2.85, t1: 4.95, words: [w('Yuk,', 2.98), w('kita', 3.18), w('bongkar', 3.78, 1), w('danau', 4.24, 1), w('ini.', 4.56)] },
  { t0: 5.3, t1: 8.5, words: [w('Kawah', 5.38, 1), w('Putih', 5.64, 1), w('ada', 6.16, 0, 1), w('di', 6.42), w('Gunung', 6.56), w('Patuha,', 6.8), w('Ciwidey.', 7.52)] },
  { t0: 8.6, t1: 11.1, words: [w('Gunung', 8.66), w('api', 8.9), w('ini', 9.18, 0, 1), w('masih', 9.58), w('menyimpan', 10.02), w('panas.', 10.46, 1)] },
  { t0: 11.4, t1: 12.95, words: [w('Kita', 11.46), w('potong', 11.68, 1), w('ke', 12.08), w('bawah.', 12.28, 1)] },
  { t0: 13.0, t1: 15.3, words: [w('Di', 13.06), w('dasar', 13.2), w('danau,', 13.5, 0, 1), w('ada', 14.3), w('jalur', 14.4, 1), w('gas.', 14.78, 1)] },
  { t0: 15.6, t1: 18.7, words: [w('Dari', 15.68), w('dalam', 15.92), w('gunung,', 16.16, 0, 1), w('gas', 16.94), w('belerang', 17.18, 1), w('naik', 17.66), w('terus.', 18.14)] },
  { t0: 18.95, t1: 20.7, words: [w('Gas', 19.02), w('itu', 19.24), w('larut', 19.8, 1), w('ke', 20.16), w('air.', 20.34)] },
  { t0: 21.1, t1: 23.1, words: [w('Airnya', 21.16), w('jadi', 21.7), w('asam', 22.08, 1), w('sekali.', 22.58, 1)] },
  { t0: 23.4, t1: 27.1, words: [w('Peneliti', 23.48), w('pernah', 23.96), w('mengukur', 24.22, 0, 1), w('pH-nya', 24.74, 1), w('di', 25.38), w('bawah', 25.6), w('0,5.', 26.02, 1)] },
  { t0: 27.3, t1: 29.2, words: [w('Air', 27.4), w('biasa,', 27.6), w('pH-nya', 28.28, 1), w('7.', 28.72, 1)] },
  { t0: 29.5, t1: 31.9, words: [w('Belerang', 29.59, 1), w('juga', 30.02), w('mengapung', 30.28, 0, 1), w('jadi', 30.82), w('butiran', 31.02), w('kecil.', 31.4)] },
  { t0: 32.15, t1: 35.1, words: [w('Ini', 32.22), w('ikut', 32.58), w('bikin', 32.92, 0, 1), w('airnya', 33.2), w('putih', 33.62, 1), w('kehijauan.', 34.02, 1)] },
  { t0: 35.2, t1: 39.1, words: [w('Saat', 35.3), w('kadar', 35.48), w('belerang', 35.7), w('dan', 36.14), w('suhu', 36.34), w('berubah,', 36.62), w('warnanya', 37.66, 1, 1), w('ikut', 38.02), w('berubah.', 38.5, 1)] },
  { t0: 39.4, t1: 42.1, words: [w('Dulu,', 39.48), w('belerang', 40.14, 0, 1), w('di', 40.42), w('sini', 40.58), w('bahkan', 40.8), w('ditambang.', 41.18, 1)] },
  { t0: 42.25, t1: 44.3, words: [w('Zaman', 42.3, 1), w('Belanda,', 42.6, 1), w('ada', 43.38, 0, 1), w('pabriknya.', 43.52)] },
  { t0: 44.55, t1: 46.4, words: [w('Jadi,', 44.64), w('pakai', 45.46), w('masker.', 45.58, 1)] },
  { t0: 46.5, t1: 48.35, words: [w('Jangan', 46.54), w('lama-lama', 46.86, 1), w('di', 47.34, 0, 1), w('tepi', 47.5), w('kawah.', 47.72)] },
  { t0: 48.4, t1: 50.4, words: [w('Hindari', 48.44), w('saat', 48.96), w('hujan', 49.24, 1), w('dan', 49.6, 0, 1), w('berkabut.', 49.82, 1)] },
  { t0: 50.6, t1: 53.5, words: [w('Tempat', 50.7), w('mana', 50.94), w('lagi', 51.18), w('di', 51.46), w('Jawa', 51.66, 0, 1), w('Barat', 51.86), w('yang', 52.12), w('mau', 52.34), w('kita', 52.52, 0, 1), w('bongkar?', 52.8, 1)] },
  { t0: 53.6, t1: 54.75, words: [w('Tulis', 53.68), w('di', 53.96), w('komentar.', 54.08, 1)] },
];
