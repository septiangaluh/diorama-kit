// Caption per frasa ( *kata* = kata kunci, _ = spasi dalam satu token), dicocokkan berurutan dengan words.json. '~' = frasa tidak ditampilkan (ada judul atau kartu).
export const DUR = 48.57;
export const PH = ['~Pernah nggak sadar, kenapa habis kalap makan nasi padang porsi jumbo, mata rasanya langsung berat banget', 'padahal baru', '*siang* *bolong?*',
  'Fenomena ini', 'bukan cuma *mitos*', 'atau *sugesti* biasa,', 'tapi ada penjelasan', '*sains* di_baliknya', 'yang jarang orang tahu.',
  'Pertama, *karbohidrat*', 'tinggi dari nasi', 'dan lauknya', 'memicu *lonjakan*', '*gula* *darah* di tubuhmu.',
  'Kedua, *lonjakan* ini', 'membantu otak', 'memproduksi *serotonin,*', 'bahan baku *melatonin,*', 'si_zat pemicu', 'rasa *tenang* dan *kantuk.*',
  'Ketiga, *aliran* *darah*', 'ke sistem *pencernaan*', '*meningkat* untuk', 'bekerja *ekstra,*', 'sementara sinyal', '*waspada* di otak', 'ikut *mereda.*',
  'Kondisi ini dinamakan', '~postprandial somnolence,', 'reaksi alami tubuh', 'setelah *kekenyangan.*',
  'Makanya *wajar* banget', 'kalau kamu langsung', 'diserang rasa *malas*', 'luar biasa.',
  'Coba tulis', 'di kolom *komentar*', '*lauk* *padang* apa', 'yang paling bikin', 'kamu *kalap,*', 'dan jangan lupa', '*ikuti* akun ini', 'buat fakta *unik* selanjutnya.'];
export function captions(words) {
  let i = 0; const out = PH.map(p => { const hide = p[0] === '~', W = p.replace('~', '').split(' ').map(q => { const w = words[i++], key = /^\*/.test(q), s = q.replace(/\*/g, '').replace('_', ' '); if (!w || w.w.toLowerCase() !== s.toLowerCase()) throw new Error('caption tidak cocok: ' + s + ' / ' + (w && w.w)); return { w: s, t: w.s, e: w.e, key }; }); return { hide, W, a: W[0].t, z: W[W.length - 1].e }; });
  if (i !== words.length) throw new Error('sisa kata: ' + (words.length - i)); out.forEach((c, k) => c.b = Math.min(c.z + .45, k + 1 < out.length ? out[k + 1].a : DUR - .15)); return out;
}
