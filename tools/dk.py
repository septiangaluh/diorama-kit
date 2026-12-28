#!/usr/bin/env python3
"""dk.py: pembungkus Diorama Kit (engine bongkar diorama untuk lemo-opuscar).

Perintah:
  doctor                          cek node, lemo-opuscar, berkas engine
  new <nama> [--gaya sinematik]   buat proyek baru dari templates/topic di ~/Videos/video-style/<nama> (engine disalin)
  sync <proyek>                   salin engine/ terbaru ke <proyek>/engine
  check <proyek>                  periksa sintaks semua .js proyek
  still <proyek> <t...> [opsi]    render still (otomatis sync). Opsi: --q "scene=world&hud=a" --prefix x --size 1080x1920
  compare <out.png> <a> <b> ...   gambar berdampingan (tinggi 800) dengan judul dari nama berkas
  install-skill                   pasang skill/ ke ~/.claude/skills/diorama-bongkar (slash command /diorama-bongkar), path diisi otomatis
  vo <proyek> script|ingest|cartesia|elevenlabs   naskah ElevenLabs, potong mp3 jadi per adegan, atau suara lewat API
  setup [--yes]                   pasang semua alat yang dibutuhkan (lihat tools/setup.py)
<proyek> boleh nama contoh (ikan-mas, di ~/.diorama-kit/examples), nama proyek di ~/Videos/video-style, atau path penuh.
"""
import os, shutil, subprocess, sys
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
HOME = Path.home()
LEMO = Path(os.environ.get('LEMO', HOME / 'lemo-opuscar'))
OUT = HOME / 'Videos' / 'video-style'


def proj_path(p):
    q = Path(p)
    if q.is_absolute() or q.exists():
        return q.resolve()
    ex = KIT / 'examples' / p
    if ex.exists():
        return ex
    pj = OUT / p
    if pj.exists():
        return pj
    sys.exit(f'proyek tidak ditemukan: {p}')


def sync(p):
    src, dst = KIT / 'engine', p / 'engine'
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(src, dst)
    print('engine disalin ke', dst)


def doctor():
    ok = True
    for name, cond in [('node', shutil.which('node')), ('lemo-opuscar', (LEMO / 'core/render/still.mjs').exists()),
                       ('three', (LEMO / 'node_modules/three/build/three.module.js').exists()),
                       ('ffmpeg', shutil.which('ffmpeg')), ('venv python (numpy, whisper)', (KIT / '.venv').exists()), ('skill /diorama-bongkar', (HOME / '.claude/skills/diorama-bongkar/SKILL.md').exists()),
                       ('engine', (KIT / 'engine/explain.js').exists()), ('contoh ikan-mas', (KIT / 'examples/ikan-mas/film.js').exists())]:
        print(('SIAP   ' if cond else 'KURANG ') + name)
        ok &= bool(cond)
    sys.exit(0 if ok else 1)


def new(name, gaya='bongkar'):
    if gaya not in ('bongkar', 'sinematik'):
        sys.exit(f'gaya tidak dikenal: {gaya} (pilih bongkar atau sinematik)')
    dst = OUT / name
    if dst.exists():
        sys.exit(f'sudah ada: {dst}')
    shutil.copytree(KIT / 'templates' / 'topic', dst)
    if gaya != 'bongkar':
        shutil.copytree(KIT / 'templates' / gaya, dst, dirs_exist_ok=True)
    (dst / 'stills').mkdir(exist_ok=True)
    sync(dst)
    print('proyek baru:', dst)


def check(p):
    bad = 0
    for f in sorted(p.rglob('*.js')):
        if 'node_modules' in f.parts:
            continue
        r = subprocess.run(['node', '--input-type=module', '--check'], input=f.read_bytes(), capture_output=True)
        if r.returncode:
            bad += 1
            print('SALAH', f, r.stderr.decode()[:300])
    print('semua sintaks benar' if not bad else f'{bad} berkas salah')
    sys.exit(1 if bad else 0)


def still(p, args):
    sync(p)
    times, opts, i = [], [], 0
    while i < len(args):
        if args[i].startswith('--'):
            opts += [args[i], args[i + 1]]; i += 2
        else:
            times.append(args[i]); i += 1
    if '--size' not in opts:
        opts += ['--size', '1080x1920']
    cmd = ['node', 'core/render/still.mjs', str(p).replace('\\', '/')] + times + opts
    r = subprocess.run(cmd, cwd=LEMO, capture_output=True, text=True)
    print((r.stdout + r.stderr).strip())
    sys.exit(r.returncode)


def compare(out, files):
    from PIL import Image, ImageDraw
    ims = []
    for f in files:
        im = Image.open(f).convert('RGB'); ims.append((Path(f).stem, im.resize((int(im.width * 800 / im.height), 800))))
    c = Image.new('RGB', (sum(i.width for _, i in ims) + 10 * (len(ims) - 1), 800), '#111'); x = 0
    for n, im in ims:
        c.paste(im, (x, 0)); ImageDraw.Draw(c).text((x + 8, 8), n, fill='#fff'); x += im.width + 10
    c.save(out); print('tersimpan', out)


def kit_python():
    """Python venv kit (dibuat setup.py); cadangan: python yang sedang jalan."""
    if os.environ.get('DK_PY'):
        return os.environ['DK_PY']
    v = KIT / '.venv' / ('Scripts/python.exe' if os.name == 'nt' else 'bin/python')
    return str(v) if v.exists() else sys.executable


def fwd(p):
    return str(p).replace('\\', '/')


def install_skill():
    src, dst = KIT / 'skill', HOME / '.claude' / 'skills' / 'diorama-bongkar'
    if not src.exists():
        sys.exit('folder skill/ tidak ada di kit')
    tok = {'{KIT}': fwd(KIT), '{LEMO}': fwd(LEMO), '{PROJ}': fwd(OUT), '{SKILL}': fwd(dst), '{PY}': fwd(kit_python()), '{HOME}': fwd(HOME)}
    if dst.exists():
        shutil.rmtree(dst)
    for f in src.rglob('*'):
        if f.is_file():
            o = dst / f.relative_to(src); o.parent.mkdir(parents=True, exist_ok=True)
            if f.suffix in ('.md', '.txt', '.json'):
                t = f.read_text(encoding='utf-8')
                for k, v in tok.items(): t = t.replace(k, v)
                o.write_text(t, encoding='utf-8', newline='\n')
            else:
                shutil.copy(f, o)
    print('skill dipasang di', dst, '(KIT =', fwd(KIT) + ', LEMO =', fwd(LEMO) + ')')


def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'):
        print(__doc__); return
    c = a[0]
    if c == 'doctor': doctor()
    elif c == 'new': new(a[1], a[a.index('--gaya') + 1] if '--gaya' in a else 'bongkar')
    elif c == 'sync': sync(proj_path(a[1]))
    elif c == 'check': check(proj_path(a[1]))
    elif c == 'still': still(proj_path(a[1]), a[2:])
    elif c == 'compare': compare(a[1], a[2:])
    elif c == 'install-skill': install_skill()
    elif c == 'vo': sys.exit(subprocess.call([kit_python(), str(KIT / 'tools' / 'vo.py'), *a[1:]]))
    elif c == 'setup': sys.exit(subprocess.call([sys.executable, str(KIT / 'tools' / 'setup.py'), *a[1:]]))
    else: sys.exit('perintah tidak dikenal: ' + c)


if __name__ == '__main__':
    main()
