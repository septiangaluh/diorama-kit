// Naskah HP panas: batas adegan (detik pada mp3 narasi) dan caption per frasa. Waktu kata dari transkripsi whisper (voices/transcript.json).
export const B = [0, 2.57, 4.49, 8.70, 13.61, 18.92, 21.98, 27.67, 35.29, 42.35, 45.40];
const w = (s, t, key, nl) => ({ w: s, t, key: !!key, nl: !!nl });
export const CAPTIONS = [
  { t0: 0.0, t1: 2.5, words: [w('HP', 0.0), w('kamu', .34), w('panas', .58, 1), w('waktu', 1.02), w('dicas', 1.26, 1), w('sambil', 1.56, 0, 1), w('main', 1.88), w('game?', 2.08)] },
  { t0: 2.78, t1: 4.4, words: [w('Yuk,', 2.86), w('kita', 3.04), w('bongkar', 3.46, 1), w('isinya.', 3.84)] },
  { t0: 4.8, t1: 7.2, words: [w('Di', 4.88), w('balik', 4.98), w('layar,', 5.2), w('ada', 5.94, 0, 1), w('chip', 6.1, 1), w('kecil.', 6.3)] },
  { t0: 7.3, t1: 8.65, words: [w('Inilah', 7.4), w('otak', 7.68, 1), w('HP.', 8.1)] },
  { t0: 8.9, t1: 11.0, words: [w('Main', 9.0), w('game', 9.2), w('bikin', 9.58), w('chip', 10.04, 0, 1), w('kerja', 10.28, 1), w('keras.', 10.6, 1)] },
  { t0: 11.35, t1: 13.55, words: [w('Kerja', 11.44), w('keras', 11.72), w('artinya', 12.18), w('panas.', 12.72, 1)] },
  { t0: 13.85, t1: 15.8, words: [w('Di', 13.92), w('bawahnya', 14.08), w('ada', 14.62, 0, 1), w('baterai', 14.84, 1), w('lithium.', 15.26)] },
  { t0: 16.1, t1: 18.85, words: [w('Saat', 16.18), w('dicas,', 16.4), w('baterai', 17.26, 0, 1), w('juga', 17.64), w('ikut', 17.88), w('panas.', 18.34, 1)] },
  { t0: 19.15, t1: 21.9, words: [w('Dua', 19.24), w('sumber', 19.52), w('panas,', 19.78, 1), w('di', 20.44, 0, 1), w('ruang', 20.68), w('setipis', 20.96), w('ini.', 21.44)] },
  { t0: 22.2, t1: 24.7, words: [w('Lempeng', 22.26), w('tembaga', 22.58, 1), w('ini', 22.94, 0, 1), w('menyebarkan', 23.36), w('panasnya.', 24.04)] },
  { t0: 24.9, t1: 27.5, words: [w('Tapi', 24.94), w('casing', 25.38), w('tebal', 25.72, 1), w('bikin', 26.22, 0, 1), w('panasnya', 26.54), w('terjebak.', 27.02, 1)] },
  { t0: 27.9, t1: 30.2, words: [w('Panas', 27.92), w('bikin', 28.4), w('baterai', 28.74, 0, 1), w('cepat', 29.24), w('tua.', 29.66, 1)] },
  { t0: 30.3, t1: 35.3, words: [w('Penuh', 30.72), w('di', 31.08), w('40', 31.26, 1), w('°C,', 31.56), w('setahun', 32.56, 0, 1), w('tinggal', 33.7), w('65%.', 34.14, 1)] },
  { t0: 35.4, t1: 37.7, words: [w('Jadi,', 35.5), w('lepas', 36.4), w('casing', 36.64, 1), w('saat', 36.96, 0, 1), w('dicas.', 37.22)] },
  { t0: 37.9, t1: 40.1, words: [w('Jangan', 38.0), w('main', 38.28), w('game', 38.5), w('berat', 38.68), w('sambil', 39.04, 0, 1), w('ngecas.', 39.36, 1)] },
  { t0: 40.2, t1: 42.3, words: [w('Jauhkan', 40.26), w('dari', 40.78), w('matahari', 40.96, 1), w('dan', 41.54, 0, 1), w('bantal.', 41.76, 1)] },
  { t0: 42.6, t1: 44.3, words: [w('Benda', 42.64), w('apa', 42.8), w('lagi', 43.0), w('yang', 43.24), w('mau', 43.36, 0, 1), w('kita', 43.46), w('bongkar?', 43.68, 1)] },
  { t0: 44.4, t1: 45.4, words: [w('Tulis', 44.42), w('di', 44.66), w('komentar.', 44.78, 1)] },
];
