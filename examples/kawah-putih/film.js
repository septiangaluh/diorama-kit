// Pintu masuk: scene=video memuat video.js (animasi penuh); selain itu frame emas (golden.js).
const sc = new URLSearchParams(location.search).get('scene');
if (sc === 'video') await import('./video.js'); else await import('./golden.js');
