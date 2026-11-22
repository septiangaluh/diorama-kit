import sys, json
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
m = WhisperModel('medium', device='cpu', compute_type='int8', local_files_only=True)
import numpy as np
audio = np.fromfile(src, dtype=np.float32)
segs, info = m.transcribe(audio, language='id', word_timestamps=True, vad_filter=False)
res = []
for s in segs:
    res.append({'start': round(s.start, 3), 'end': round(s.end, 3), 'text': s.text.strip(),
                'words': [{'w': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3)} for w in s.words]})
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for r in res: print(r['start'], r['end'], r['text'])
