const q = new URLSearchParams(location.search); import(q.get('lab') ? './lab.js' : './video.js');
