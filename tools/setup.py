#!/usr/bin/env python3
"""setup.py: pasang SEMUA yang dibutuhkan Diorama Kit dalam satu perintah (idempoten, aman diulang).

  python tools/setup.py --yes        pasang semuanya tanpa bertanya (Claude Code: pakai ini)
  python tools/setup.py --check      hanya periksa, tidak memasang
  python tools/setup.py --skip-test  lewati render uji

Yang dipasang: git, node >= 20, ffmpeg, (Windows: sh dari Git Bash), venv Python di <kit>/.venv
(numpy scipy soundfile faster-whisper edge-tts), lemo-opuscar (mesin render, di ~/lemo-opuscar atau $LEMO) + npm + Chromium Playwright,
slash command /diorama-bongkar di ~/.claude/skills, lalu render uji.
"""
import os, platform, shutil, subprocess, sys
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
HOME = Path.home()
LEMO = Path(os.environ.get('LEMO', HOME / 'lemo-opuscar'))
LEMO_URL = 'https://github.com/lemomo-ai/lemo-opuscar.git'
VENV = KIT / '.venv'
OSN = platform.system()  # Windows | Darwin | Linux
YES = '--yes' in sys.argv or '-y' in sys.argv
CHECK = '--check' in sys.argv
SKIP_TEST = '--skip-test' in sys.argv
problems = []


def say(msg): print(msg, flush=True)


def run(cmd, cwd=None, check=True, shell=False):
    say('  $ ' + (cmd if isinstance(cmd, str) else ' '.join(map(str, cmd))))
    r = subprocess.run(cmd, cwd=cwd, shell=shell)
    if check and r.returncode:
        raise RuntimeError(f'perintah gagal ({r.returncode})')
    return r.returncode


def out(cmd):
    try:
        return subprocess.run(cmd, capture_output=True, text=True).stdout.strip()
    except Exception:
        return ''


def refresh_path():
    """Setelah winget/brew memasang sesuatu, PATH proses ini belum berubah: tambahkan lokasi umum."""
    extra = []
    if OSN == 'Windows':
        pf, pf86 = os.environ.get('ProgramFiles', r'C:\Program Files'), os.environ.get('ProgramFiles(x86)', r'C:\Program Files (x86)')
        extra += [rf'{pf}\nodejs', rf'{pf}\Git\cmd', rf'{pf}\Git\bin', rf'{pf}\Git\usr\bin', rf'{pf86}\Git\bin']
        la = os.environ.get('LOCALAPPDATA', '')
        extra += [rf'{la}\Microsoft\WinGet\Links']
        pk = Path(la) / 'Microsoft' / 'WinGet' / 'Packages'
        if pk.exists():
            extra += [str(p.parent) for p in pk.glob('Gyan.FFmpeg*/**/bin/ffmpeg.exe')]
    elif OSN == 'Darwin':
        extra += ['/opt/homebrew/bin', '/usr/local/bin']
    os.environ['PATH'] = os.pathsep.join([e for e in extra if e and os.path.isdir(e)] + [os.environ.get('PATH', '')])


def pkg_install(name_win, name_brew, name_apt):
    if CHECK:
        return False
    if OSN == 'Windows' and shutil.which('winget'):
        run(['winget', 'install', '-e', '--id', name_win, '--accept-package-agreements', '--accept-source-agreements', '--silent'], check=False)
    elif OSN == 'Darwin' and shutil.which('brew'):
        run(['brew', 'install', name_brew], check=False)
    elif OSN == 'Linux' and shutil.which('apt-get'):
        run(['sudo', 'apt-get', 'install', '-y', name_apt], check=False)
    else:
        return False
    refresh_path()
    return True


def node_ok():
    v = out(['node', '--version']) if shutil.which('node') else ''
    try:
        return int(v.lstrip('v').split('.')[0]) >= 20
    except Exception:
        return False


def sh_ok():
    return bool(shutil.which('sh'))


def step(n, title): say(f'\n[{n}] {title}')


def main():
    say(f'Diorama Kit setup | kit: {KIT} | os: {OSN} | python: {sys.version.split()[0]}')
    if sys.version_info < (3, 9):
        sys.exit('Butuh Python 3.9 atau lebih baru.')
    refresh_path()

    step(1, 'Alat sistem: git, node >= 20, ffmpeg, sh')
    checks = [('git', lambda: shutil.which('git'), ('Git.Git', 'git', 'git')),
              ('node >= 20', node_ok, ('OpenJS.NodeJS.LTS', 'node', 'nodejs npm')),
              ('ffmpeg', lambda: shutil.which('ffmpeg') and shutil.which('ffprobe'), ('Gyan.FFmpeg', 'ffmpeg', 'ffmpeg'))]
    if OSN == 'Windows':
        checks.append(('sh (Git Bash)', sh_ok, ('Git.Git', 'git', 'git')))
    for name, ok, pk in checks:
        if ok():
            say(f'  SIAP   {name}'); continue
        say(f'  KURANG {name}')
        if not CHECK and (YES or input(f'  pasang {name}? [y/N] ').lower() == 'y'):
            pkg_install(*pk)
        if ok():
            say(f'  SIAP   {name} (baru dipasang)')
        else:
            problems.append(f'{name} belum ada. Pasang manual lalu BUKA TERMINAL BARU (PATH berubah), kemudian jalankan setup.py lagi.')
    if problems:
        return finish()

    step(2, f'Python venv + paket di {VENV}')
    py = VENV / ('Scripts/python.exe' if OSN == 'Windows' else 'bin/python')
    if CHECK:
        say('  SIAP venv' if py.exists() else '  KURANG venv')
    else:
        if not py.exists():
            run([sys.executable, '-m', 'venv', str(VENV)])
        run([str(py), '-m', 'pip', 'install', '--quiet', '--upgrade', 'pip'], check=False)
        run([str(py), '-m', 'pip', 'install', '--quiet', 'numpy', 'scipy', 'soundfile', 'faster-whisper', 'edge-tts'])

    step(3, f'lemo-opuscar (mesin render) di {LEMO}')
    if (LEMO / 'core/render/still.mjs').exists():
        say('  SIAP lemo-opuscar')
    elif CHECK:
        say('  KURANG lemo-opuscar')
    else:
        run(['git', 'clone', '--depth', '1', LEMO_URL, str(LEMO)])
    if not CHECK and LEMO.exists():
        run('npm install --no-audit --no-fund', cwd=LEMO, shell=True)
        say('  memasang Chromium untuk Playwright (sekali, ±150 MB)')
        run('npx --yes playwright-core install chromium', cwd=LEMO, shell=True, check=False)

    step(4, 'Slash command /diorama-bongkar')
    if CHECK:
        say('  (dilewati pada --check)')
    else:
        env = dict(os.environ, DK_PY=str(py))
        r = subprocess.run([sys.executable, str(KIT / 'tools/dk.py'), 'install-skill'], env=env)
        if r.returncode:
            problems.append('install-skill gagal')

    step(5, 'Pemeriksaan akhir')
    r = subprocess.run([sys.executable, str(KIT / 'tools/dk.py'), 'doctor'], env=dict(os.environ))
    if r.returncode:
        problems.append('doctor melaporkan KURANG (lihat di atas)')
    if not CHECK and not SKIP_TEST and not problems:
        say('  render uji (1 frame contoh ikan-mas)...')
        rc = subprocess.run([sys.executable, str(KIT / 'tools/dk.py'), 'still', 'ikan-mas', '0.5', '--q', 'scene=organs&ex=1&hud=o1&ho=1.5', '--prefix', 'setup_'], env=dict(os.environ)).returncode
        f = KIT / 'examples/ikan-mas/stills/setup_0.5.jpg'
        if rc or not f.exists():
            problems.append('render uji gagal (Chromium/Playwright?). Coba: cd ' + str(LEMO) + ' && npx playwright-core install chromium')
        else:
            say(f'  OK, frame uji: {f}')
    finish()


def finish():
    say('')
    if problems:
        say('SETUP BELUM SELESAI:')
        for p in problems: say('  - ' + p)
        sys.exit(1)
    say('SETUP SELESAI. Buka sesi Claude Code BARU (atau /reload) lalu ketik /diorama-bongkar <topik>.')


if __name__ == '__main__':
    main()
