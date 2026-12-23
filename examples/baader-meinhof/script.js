// Caption per frasa: 'kata@waktu' ( * = kata kunci, / = baris baru ). Teks dari naskah, waktu dari whisper medium.
const P = [
  'yang@5.02 seragam?@5.22*',
  'Tenang,@6.26* kamu@6.9 / nggak@7.12 sendirian@7.28*', 'dan@8.28 dunia@8.4 ini@8.76 nggak@8.96 lagi@9.18 / nge-copy@9.44* paste@9.86* gaya@10 kamu@10.24',
  'Di@11.32 dunia@11.42 psikologi,@11.74* / kebiasaan@12.7 aneh@13.16 ini@13.34', 'punya@13.64 nama@13.88 ilmiah@14.12* / yaitu@14.98', 'Baader-Meinhof@15.54* / Phenomenon@16.32*', 'atau@17.24 / frekuensi@17.46* ilusi@17.98*',
  'Sebenarnya@19.08 jumlah@19.58* / barang@19.92 atau@20.22 orang@20.42', 'yang@20.64 pakai@20.86 sepatu@21.04 itu@21.42 / nggak@21.6* bertambah@21.82*', 'secara@22.28 tiba-tiba@22.56 / di@22.98 jalanan@23.16',
  'Yang@23.96 terjadi@24.12 adalah@24.62 / otak@25* kamu@25.34 baru@25.7 saja@26.12', 'memasukkan@26.38 / informasi@26.94* baru@27.34*', 'ke@27.62 dalam@27.82 radar@28.04* / kesadarannya@28.3',
  'Begitu@28.98 kamu@29.9 / beli@30.1* sepatu@30.32* itu,@30.6', 'otak@31.34 langsung@31.52 / otomatis@31.88* mencatat@32.36', 'setiap@32.8 kemiripan@33.14* / yang@33.64 tadinya@33.84', 'diabaikan@34.16* / begitu@34.68 saja@35',
  'Jadi,@35.96 dunia@36.74 di@36.84 sekitarmu@37 / itu@37.42 tetap@37.6* sama@37.84*', 'cuma@38.5 otak@38.72* kamu@39 aja@39.22 / yang@39.44 lagi@39.6 aktif@39.82 banget@40.08', 'menyorotnya@40.34* / sekarang@40.8',
  'Suka@41.88 atau@42.14 nggak,@42.34 / otak@42.82 kita@43.02 memang@43.2', 'jago@43.44 banget@43.74 bikin@44 kita@44.32 / merasa@44.5 spesial@44.8*', 'padahal@45.26 cuma@45.7 korban@45.92 / pola@46.24* pikir@46.5* sendiri@46.68',
  'Jangan@47.64 lupa@47.88 / ikuti@48.14* akun@48.4 ini@48.64', 'dan@48.94 coba@49.2 ceritakan@49.48 / di@49.9 kolom@50.04 komentar@50.24*', 'barang@50.8* apa@51.28 / yang@51.42 akhir-akhir@51.64 ini@52.1', 'mendadak@52.28 sering@52.6* / banget@52.86 kamu@53.04 lihat@53.26'];
export const CAPTIONS = P.map(s => { let nl = false; const w = []; for (const k of s.split(' ')) { if (k === '/') { nl = true; continue; } const key = k.endsWith('*'), [a, b] = k.replace('*', '').split('@'); w.push({ w: a, t: +b, key, nl }); nl = false; } return { t0: w[0].t, w }; });
CAPTIONS.forEach((c, i) => { const nx = CAPTIONS[i + 1]; c.t1 = Math.min(nx ? nx.t0 : 53.6, c.w[c.w.length - 1].t + 1.1); });
