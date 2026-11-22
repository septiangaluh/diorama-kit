"""kitlib minimal untuk alat suara (vo.py, ingest.py, voice.py)."""
import json, os, sys
KIT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def load_env():
    """Baca .env di folder kit (kunci API ElevenLabs/Cartesia ditaruh user sendiri di sana; tidak pernah dicetak)."""
    p = os.path.join(KIT, '.env')
    if os.path.exists(p):
        for ln in open(p, encoding='utf-8'):
            ln = ln.strip()
            if ln and not ln.startswith('#') and '=' in ln:
                k, v = ln.split('=', 1); os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def script_of(work):
    """(ids, say, lang): <proyek>/lines.json = [{"id","text","lang"?}, ...]."""
    p = os.path.join(work, 'lines.json')
    if not os.path.exists(p):
        sys.exit(f'Tidak ada lines.json di {work}.')
    L = json.load(open(p, encoding='utf-8'))
    return [x['id'] for x in L], {x['id']: x['text'] for x in L}, (L[0].get('lang') or 'id')[:2]
