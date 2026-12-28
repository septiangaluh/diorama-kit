"""Musik + SFX dari kode + mix (ducking, EQ, level) untuk video diorama. Dipakai ulang tiap topik.
   python score.py <score.json> <folder_keluar>            -> music.wav, sfx.wav, mix.wav (belum -14 LUFS; itu dikerjakan mux.sh), report.json
Spesifikasi (score.json):
  { "voice": "path narasi.mp3/wav (dimulai di t=0 timeline)", "speech": [[mulai,akhir],...] (detik, untuk ducking dan laporan),
    "bpm": 96, "beats": 72, "tail": 0.4, "seed": 7,
    "bars": { "A": [[akar_midi,[nada midi...]], ...] }  (akor per bar, berputar),
    "sections": [ { "name","b0","b1","chords":"A","layers":{ "keys":g, "hat":g, "kick":g, "snare":g, "bass":g, "pad":[g,b_awal,b_akhir], "bell":g, "fill":g } } ],
    "sfx": [ { "t": detik, "type": "pop|whoosh|riser|click|sizzle|thump|stamp|ding|swell|drop|wind|crack|blub|boom|shatter|rumble|beam|punch|hitstop", "dur":.., "g":.., "n":.. } ],
  CATATAN pad: "pad":[g, cerah_awal, cerah_akhir] = gain dan kecerahan harmonik 0..1 (BUKAN nomor ketukan).
  Layer aksi (opsional, gain 0..1): "taiko":g (drum besar ketuk 1 dan 3; "taiko8":g = ghost note setengah ketuk), "stab":g (stab brass rendah ketuk 1; "stab2":g ketuk 3),
    "choir":g (paduan suara minor sustain per bar, vokal "ah"). Akor gelap bawaan (dipakai bila "bars" tidak mendefinisikannya): "DARK" (Dm Bb C A), "DARK2" (Am Bb Am G, phrygian), "DARK3" (Em C D B).
  SFX aksi: boom (sub-bass jatuh + ledakan, dur=1.5), shatter (zirah/kaca pecah), rumble (gemuruh rendah, dur 1-8), beam (hum 80-300 Hz + sizzle naik, dur 3-8),
    punch (pukulan berat), hitstop (senyap {dur=.1} lalu hantaman; musik ikut dibisukan selama senyap).
    "duck_db": -11, "sfx_below_voice_db": -6 }
Aturan mix: musik diredam duck_db saat ada bicara (attack 30 ms, release 300 ms), EQ musik potong 1-4 kHz, SFX puncaknya sfx_below_voice_db di bawah puncak narasi."""
import json, sys, os, subprocess, re
import numpy as np
from scipy import signal
import soundfile as sf
SR = 44100
rng = np.random.default_rng(7)
mid2f = lambda m: 440.0 * 2 ** ((m - 69) / 12)

def zeros(n): return np.zeros(n, dtype=np.float64)
def put(buf, t0, x, pan=0.0):
    i = int(round(t0 * SR))
    if i >= len(buf): return
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), len(buf) - i); l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    buf[i:i + n, 0] += x[:n] * l; buf[i:i + n, 1] += x[:n] * r
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, fc, order=2): b, a = signal.butter(order, fc / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, fc, order=2): b, a = signal.butter(order, fc / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f1, f2): b, a = signal.butter(2, [f1 / (SR / 2), f2 / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def noise(n): return rng.standard_normal(n)

# ───── instrumen
def kick(g=1.0):
    t = tt(.42); f = 48 + 110 * np.exp(-t * 26); ph = 2 * np.pi * np.cumsum(f) / SR; return g * np.tanh(1.6 * np.sin(ph) * np.exp(-t * 7.5)) * .9
def snare(g=1.0):
    t = tt(.28); n = bp(noise(len(t)), 1500, 7500) * np.exp(-t * 17); tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 22); return g * (.55 * n + .35 * tone)
def hat(g=1.0, open_=False):
    t = tt(.22 if open_ else .06); n = hp(noise(len(t)), 7000) * np.exp(-t * (14 if open_ else 70)); return g * .35 * n
def pluck(f, d=1.1, g=1.0):
    t = tt(d); x = zeros(len(t))
    for n_, a in enumerate([1, .55, .32, .2, .12, .07], 1):
        for det in (0, 4):
            ff = f * n_ * 2 ** (det / 1200); x += a * np.sin(2 * np.pi * ff * t) * np.exp(-t * (3.2 + n_ * 2.1))
    att = np.minimum(1, t / .004); return g * .22 * x * att
def bassn(f, d=.9, g=1.0):
    t = tt(d); x = np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 4); env = np.minimum(1, t / .01) * np.exp(-t * 2.4); return g * .5 * np.tanh(1.4 * x) * env
def padn(f, d, b0, b1, g=1.0):
    t = tt(d); bb = np.linspace(b0, b1, len(t)); x = zeros(len(t))
    for n_ in range(1, 8):
        amp = (bb ** (n_ - 1)) / n_
        for det in (-3, 3): x += amp * np.sin(2 * np.pi * f * n_ * 2 ** (det / 1200) * t)
    env = np.minimum(1, t / .6) * np.minimum(1, (d - t) / .6); return g * .07 * x * env
def bell(f, d=2.2, g=1.0):
    t = tt(d); x = zeros(len(t))
    for r, a, k in [(1, 1, 1.6), (2.76, .5, 3.2), (5.4, .25, 5.5), (8.93, .12, 9)]: x += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k)
    return g * .28 * x * np.minimum(1, t / .002)
def sweep_noise(d, f0, f1, shape='up', g=1.0):
    n = int(d * SR); x = noise(n); y = zeros(n); fc = np.geomspace(f0, f1, n); a = np.exp(-2 * np.pi * fc / SR); s = 0.0
    for i in range(n): s = a[i] * s + (1 - a[i]) * x[i]; y[i] = s
    y = hp(x - y, 300) if False else (x - y) if shape == 'hi' else y
    y = y / (np.max(np.abs(y)) + 1e-9); t = np.linspace(0, 1, n); env = t ** 2 if shape in ('up', 'hi') else np.sin(np.pi * t) ** 1.5
    return g * y * env
def whoosh(d, g=1.0): return sweep_noise(d, 300, 5200, 'bell', g) * .8 + .1 * g * bp(noise(int(d * SR)), 600, 3200) * np.sin(np.pi * np.linspace(0, 1, int(d * SR)))
def click(g=1.0, f=1800):
    t = tt(.05); return g * (.5 * hp(noise(len(t)), 2500) * np.exp(-t * 160) + .5 * np.sin(2 * np.pi * f * t) * np.exp(-t * 90))
def pop(g=1.0):
    t = tt(.16); f = 520 + 520 * (1 - np.exp(-t * 28)); ph = 2 * np.pi * np.cumsum(f) / SR; return g * .6 * np.sin(ph) * np.exp(-t * 26)
def sizzle(d, g=1.0):
    n = int(d * SR); x = hp(noise(n), 4200) * .25; imp = (rng.random(n) < 0.0016) * rng.standard_normal(n) * 1.6; x += hp(imp, 2500); t = np.linspace(0, 1, n); return g * x * np.minimum(1, t * 6) * np.minimum(1, (1 - t) * 6)
def thump(g=1.0):
    t = tt(.5); x = np.zeros(len(t))
    for d0, a in [(0, 1), (.16, .65)]: i = int(d0 * SR); tt2 = t[:len(t) - i]; x[i:] += a * np.sin(2 * np.pi * (55 + 40 * np.exp(-tt2 * 30)) * tt2) * np.exp(-tt2 * 9)
    return g * x
def stamp(g=1.0):
    t = tt(.7); x = np.sin(2 * np.pi * (46 + 90 * np.exp(-t * 30)) * t) * np.exp(-t * 6) + .5 * hp(noise(len(t)), 900) * np.exp(-t * 28) + .3 * np.sin(2 * np.pi * 740 * t) * np.exp(-t * 20); return g * .9 * x
def drop(d, g=1.0):
    t = tt(d); f = 520 * np.exp(-t * 2.2 / d * 1.6) + 70; ph = 2 * np.pi * np.cumsum(f) / SR; return g * .5 * np.sin(ph) * np.exp(-t * 1.5 / d)

def wind(d, g=1.0):   # angin/kabut: derau terfilter pelan, naik turun
    n = int(d * SR); x = noise(n); y = lp(x, 900, 2) * .8 + bp(x, 1200, 2600) * .25; t = np.linspace(0, 1, n); env = np.sin(np.pi * t) ** 1.2 * (.75 + .25 * np.sin(2 * np.pi * 1.7 * t)); return g * .5 * y * env
def crack(g=1.0):     # retak/geser papan: letupan tajam + gemuruh rendah
    t = tt(.7); x = hp(noise(len(t)), 600) * np.exp(-t * 22) * .7 + lp(noise(len(t)), 220) * np.exp(-t * 5.5) * .9; x += .5 * np.sin(2 * np.pi * (70 + 60 * np.exp(-t * 20)) * t) * np.exp(-t * 9); return g * x
def blub(g=1.0, f0=420):   # gelembung: nada naik cepat, peluruhan pendek
    t = tt(.14); f = f0 * (1 + 1.8 * (1 - np.exp(-t * 30))); ph = 2 * np.pi * np.cumsum(f) / SR; return g * .55 * np.sin(ph) * np.exp(-t * 32)

# ───── instrumen aksi (taiko, stab, choir, boom, shatter, rumble, beam, punch)
DARK_BARS = {'DARK': [[38, [50, 53, 57, 62]], [34, [46, 50, 53, 58]], [36, [48, 52, 55, 60]], [33, [45, 49, 52, 57]]],
             'DARK2': [[33, [45, 48, 52, 57]], [34, [46, 50, 53, 58]], [33, [45, 48, 52, 57]], [31, [43, 47, 50, 55]]],
             'DARK3': [[40, [52, 55, 59, 64]], [36, [48, 52, 55, 60]], [38, [50, 54, 57, 62]], [35, [47, 51, 54, 59]]]}
def taiko(g=1.0, ghost=False):
    t = tt(.9); f = 52 + 70 * np.exp(-t * 16); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 4.2) + .45 * np.sin(ph * .5 + .3) * np.exp(-t * 3.0) + .55 * bp(noise(len(t)), 180, 1400) * np.exp(-t * 26) + .25 * hp(noise(len(t)), 2500) * np.exp(-t * 90)
    return g * (.45 if ghost else 1.0) * np.tanh(1.3 * x) * .95
def stab(f, d=.7, g=1.0):
    t = tt(d); x = zeros(len(t))
    for det in (-7, 7):
        for n_ in range(1, 14): x += (1.0 / n_) * np.sin(2 * np.pi * f * n_ * 2 ** (det / 1200) * t)
    x = lp(x, 1500, 2) * (.6 + .4 * np.exp(-t * 9))
    return g * .16 * x * np.minimum(1, t / .012) * np.exp(-t * (3.5 / max(d, .2)))
def choir_note(f, d, g=1.0):
    t = tt(d); vib = 1 + .004 * np.sin(2 * np.pi * 5.4 * t + f); x = zeros(len(t))
    for det in (-9, 9):
        ph = 2 * np.pi * np.cumsum(f * 2 ** (det / 1200) * vib) / SR
        for n_ in range(1, 22):
            fr = f * n_; a = 1.0 * np.exp(-((fr - 700) / 160) ** 2) + .55 * np.exp(-((fr - 1100) / 190) ** 2) + .2 * np.exp(-((fr - 2500) / 300) ** 2) + .04
            x += (a / n_) * np.sin(n_ * ph)
    env = np.minimum(1, t / .9) * np.minimum(1, (d - t) / .9); return g * .11 * x * env
def boom(d=1.5, g=1.0):
    t = tt(d); f = 36 + 36 * np.exp(-t * 7); ph = 2 * np.pi * np.cumsum(f) / SR; sub = np.tanh(1.5 * np.sin(ph) * np.exp(-t * 2.4))
    tail = lp(noise(len(t)), 1500) * np.exp(-t * 3.4) * .55 + lp(noise(len(t)), 220) * np.exp(-t * 1.7) * .7 + hp(noise(len(t)), 900) * np.exp(-t * 55) * .6
    return g * .95 * (sub + tail) * np.minimum(1, t / .003)
def shatter(d=.9, g=1.0):
    t = tt(d); x = zeros(len(t))
    for _ in range(46):
        t0 = min(.8, rng.exponential(.14)); f = rng.uniform(2200, 8500); i = int(t0 * SR); tc = t[:len(t) - i]
        x[i:] += rng.uniform(.3, 1.0) * (np.sin(2 * np.pi * f * tc) * np.exp(-tc * rng.uniform(60, 160)) + .6 * hp(noise(len(tc)), 3000) * np.exp(-tc * 220))
    for f in rng.uniform(3000, 9500, 5): x += .25 * np.sin(2 * np.pi * f * t) * np.exp(-t * rng.uniform(9, 18))
    x += .6 * lp(noise(len(t)), 300) * np.exp(-t * 10)
    return g * .63 * x / (np.max(np.abs(x)) + 1e-9)
def rumble(d=3.0, g=1.0):
    n = int(d * SR); t = np.arange(n) / SR; x = lp(noise(n), 90, 2) * 3 + lp(noise(n), 260, 2) * .8; x = x / (np.max(np.abs(x)) + 1e-9)
    return g * .9 * x * (.7 + .3 * np.sin(2 * np.pi * 6.5 * t)) * np.minimum(1, t / .5) * np.minimum(1, (d - t) / .8)
def beam(d=4.0, g=1.0):
    n = int(d * SR); t = np.arange(n) / SR; u = t / d; f = 80 * np.exp(np.log(300 / 80) * np.sin(.5 * np.pi * u)); ph = 2 * np.pi * np.cumsum(f) / SR
    hum = np.tanh(1.8 * sum(np.sin(k * ph) / k for k in range(1, 6))) * (.85 + .15 * np.sin(2 * np.pi * 28 * t))
    x = .8 * hum + .5 * np.sin(2 * np.pi * 45 * t) + .45 * sweep_noise(d, 500, 7000, 'hi', 1) + .3 * lp(noise(n), 400) * (.5 + u)
    return g * .6 * x * (.5 + .5 * u) * np.minimum(1, t / .35) * np.minimum(1, (d - t) / .6)
def punch(g=1.0):
    t = tt(.45); body = np.sin(2 * np.pi * np.cumsum(60 + 110 * np.exp(-t * 40)) / SR) * np.exp(-t * 11)
    x = body + .8 * hp(noise(len(t)), 1500) * np.exp(-t * 70) + .7 * bp(noise(len(t)), 200, 900) * np.exp(-t * 30)
    return g * np.tanh(1.5 * x) * .9

# ───── musik
def build_music(sp):
    for k_, v_ in DARK_BARS.items(): sp['bars'].setdefault(k_, v_)
    B = 60.0 / sp['bpm']; total = sp['beats'] * B + sp.get('tail', .4); buf = np.zeros((int(total * SR) + SR // 2, 2))
    for sec in sp['sections']:
        L = sec['layers']; ch = sp['bars'][sec['chords']]; b0, b1 = sec['b0'], sec['b1']
        for beat in range(b0, b1):
            bar = (beat - b0) // 4; q = (beat - b0) % 4; root, notes = ch[bar % len(ch)]; t0 = beat * B; vel = .85 + .15 * ((beat * 7) % 3) / 2
            if L.get('kick') and q in (0, 2): put(buf, t0, kick(L['kick']))
            if L.get('kick') and q == 3 and L.get('kick2'): put(buf, t0 + B * .5, kick(L['kick'] * .6))
            if L.get('snare') and q in (1, 3): put(buf, t0, snare(L['snare']))
            if L.get('hat'):
                for e in range(2):
                    sw = .045 * B if e else 0; put(buf, t0 + e * B / 2 + sw, hat(L['hat'] * (.6 if e == 0 else 1.0) * vel, open_=(e == 1 and q == 3 and L.get('hat_open', 0))), pan=.25)
                if L.get('hat16'):
                    for e in (1, 3): put(buf, t0 + e * B / 4, hat(L['hat'] * .4), pan=-.2)
            if L.get('keys'):
                pat = [0, 2, 1, 3, 2, 1, 3, 2]
                for e in range(2):
                    k = notes[pat[(q * 2 + e) % 8] % len(notes)] + 12; sw = .045 * B if e else 0; put(buf, t0 + e * B / 2 + sw, pluck(mid2f(k), 1.0, L['keys'] * vel), pan=-.25 + .5 * e)
            if L.get('bass') and q in (0, 2, 3 if L.get('bass3') else 0): put(buf, t0 + (B * .5 if q == 3 else 0), bassn(mid2f(root), B * 1.8, L['bass']))
            if L.get('bell') and q == 0 and bar % 1 == 0:
                put(buf, t0, bell(mid2f(notes[(bar * 2) % len(notes)] + 24), 2.4, L['bell']), pan=.3)
            if L.get('taiko') and q in (0, 2): put(buf, t0, taiko(L['taiko'] * (1.0 if q == 0 else .85)), pan=0)
            if L.get('taiko8') and q in (1, 3): put(buf, t0 + B * .5, taiko(L['taiko8'], True), pan=.2)
            if L.get('stab') and q == 0:
                for m in notes: put(buf, t0, stab(mid2f(m - 12), B * .9, L['stab']), pan=-.1)
                put(buf, t0, stab(mid2f(root), B * .9, L['stab'] * .8))
            if L.get('stab2') and q == 2:
                for m in notes: put(buf, t0, stab(mid2f(m - 12), B * .7, L['stab2']), pan=.1)
            if L.get('bell2') and q == 2: put(buf, t0, bell(mid2f(notes[(bar * 3 + 1) % len(notes)] + 24), 2.0, L['bell2']), pan=-.3)
        if L.get('pad'):
            g, p0, p1 = L['pad']; nb = b1 - b0
            for bar in range((nb + 3) // 4):
                root, notes = ch[bar % len(ch)]; ta = b0 + bar * 4; tb = min(b1, ta + 4); d = (tb - ta) * B + .35; fr0 = (ta - b0) / nb; fr1 = (tb - b0) / nb
                for k, m in enumerate(notes): put(buf, ta * B, padn(mid2f(m), d, p0 + (p1 - p0) * fr0, p0 + (p1 - p0) * fr1, g), pan=-.5 + k * .33)
        if L.get('choir'):
            nb = b1 - b0
            for bar in range((nb + 3) // 4):
                root, notes = ch[bar % len(ch)]; ta = b0 + bar * 4; tb = min(b1, ta + 4); d = (tb - ta) * B + .6
                for k, m in enumerate(notes): put(buf, ta * B, choir_note(mid2f(m + (12 if k % 2 else 0)), d, L['choir']), pan=-.6 + k * .4)
        if L.get('fill'):   # roll snare + swell pada bar terakhir
            for e in range(8): put(buf, (b1 - 2) * B + e * B / 4, snare(L['fill'] * (.3 + e * .08)))
    # penutup: akor akhir pas di ketukan terakhir
    fin = sp.get('final')
    if fin:
        tb = sp['beats'] * B; root, notes = fin['chord']
        for k, m in enumerate(notes): put(buf, tb, pluck(mid2f(m + 12), 2.2, fin.get('g', 1.0)), pan=-.4 + k * .27)
        put(buf, tb, bassn(mid2f(root), 2.0, fin.get('g', 1.0)))
        put(buf, tb, bell(mid2f(notes[-1] + 24), 2.8, .8 * fin.get('g', 1.0)), pan=.2); put(buf, tb, kick(.9))
    return buf

# ───── sfx
def build_sfx(sp, n):
    buf = np.zeros((n, 2))
    for e in sp['sfx']:
        ty, t0, g = e['type'], e['t'], e.get('g', 1.0); d = e.get('dur', .6); pan = e.get('pan', 0.0)
        if ty == 'pop': put(buf, t0, pop(g), pan)
        elif ty == 'whoosh': put(buf, t0, whoosh(d, g), pan)
        elif ty == 'riser': put(buf, t0, sweep_noise(d, 400, 6500, 'hi', g) * .8 + .2 * g * sweep_noise(d, 150, 1200, 'up', 1), pan)
        elif ty == 'swell': put(buf, t0, sweep_noise(d, 800, 7000, 'hi', g * .7), pan)
        elif ty == 'click': put(buf, t0, click(g, e.get('f', 1800)), pan)
        elif ty == 'sizzle': put(buf, t0, sizzle(d, g), pan)
        elif ty == 'thump': put(buf, t0, thump(g), pan)
        elif ty == 'stamp': put(buf, t0, stamp(g), pan)
        elif ty == 'drop': put(buf, t0, drop(d, g), pan)
        elif ty == 'wind': put(buf, t0, wind(d, g), pan)
        elif ty == 'crack': put(buf, t0, crack(g), pan)
        elif ty == 'blub': put(buf, t0, blub(g, e.get('f', 420)), pan)
        elif ty == 'boom': put(buf, t0, boom(e.get('dur', 1.5), g), pan)
        elif ty == 'shatter': put(buf, t0, shatter(e.get('dur', .9), g), pan)
        elif ty == 'rumble': put(buf, t0, rumble(e.get('dur', 3.0), g), pan)
        elif ty == 'beam': put(buf, t0, beam(e.get('dur', 4.0), g), pan)
        elif ty == 'punch': put(buf, t0, punch(g), pan)
        elif ty == 'hitstop': put(buf, t0 + e.get('dur', .1), punch(g), pan); put(buf, t0 + e.get('dur', .1), boom(.9, g * .5), pan)
        elif ty == 'ding': put(buf, t0, bell(mid2f(e.get('n', 88)), 1.8, g), pan)
    return buf

# ───── mix
def smooth_gain(speech, n, duck_db, atk=.03, rel=.3, hold=.12):
    fs = 1000; m = int(n / SR * fs) + 2; act = np.zeros(m)
    for a, b in speech: act[int(a * fs):int((b + hold) * fs)] = 1
    g = np.zeros(m); s = 0.0; ca = np.exp(-1 / (atk * fs)); cr = np.exp(-1 / (rel * fs))
    for i in range(m): c = ca if act[i] > s else cr; s = c * s + (1 - c) * act[i]; g[i] = s
    g = 10 ** (duck_db * g / 20); return np.interp(np.arange(n) / SR, np.arange(m) / fs, g)
def peaking(x, f0, gain_db, q):
    A = 10 ** (gain_db / 40); w0 = 2 * np.pi * f0 / SR; al = np.sin(w0) / (2 * q); c = np.cos(w0)
    b = [1 + al * A, -2 * c, 1 - al * A]; a = [1 + al / A, -2 * c, 1 - al / A]; return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)
def lufs(path):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', p); pk = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', p); return (float(m[-1]) if m else None, float(pk[-1]) if pk else None)

def main():
    spec = json.load(open(sys.argv[1], encoding='utf-8')); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    global rng; rng = np.random.default_rng(spec.get('seed', 7))
    voice, vsr = sf.read(spec['voice'], dtype='float64') if spec['voice'].endswith('.wav') else (None, None)
    if voice is not None and vsr != SR: voice = None
    if voice is None:
        tmp = os.path.join(out, 'voice_tmp.wav'); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', spec['voice'], '-ar', str(SR), '-ac', '1', tmp], check=True); voice, vsr = sf.read(tmp, dtype='float64')
    if voice.ndim > 1: voice = voice.mean(axis=1)
    music = build_music(spec); n = len(music); dur = spec.get('duration', n / SR)
    N = int(dur * SR); music = music[:N] if len(music) >= N else np.pad(music, ((0, N - len(music)), (0, 0)))
    music = hp(music, 40, 2); music = peaking(music, 2200, -5.0, .45); music = peaking(music, 1300, -2.0, .7)
    v = np.zeros(N); v[:min(N, len(voice))] = voice[:N]; vpk = np.max(np.abs(v)); sfx = build_sfx(spec, N)
    sfx *= (vpk * 10 ** (spec.get('sfx_below_voice_db', -6) / 20)) / (np.max(np.abs(sfx)) + 1e-9)
    # level musik: loudness terbuka (sebelum duck) pada jendela bicara = loudness narasi + music_rel_db (LU), diukur dengan ffmpeg ebur128
    mask = np.zeros(N, bool)
    for a_, b_ in spec['speech']: mask[int(a_ * SR):int(b_ * SR)] = True
    tmpm = os.path.join(out, '_t.wav'); sf.write(tmpm, np.stack([v, v], 1) * mask[:, None], SR, subtype='PCM_16'); vl = lufs(tmpm)[0]
    sf.write(tmpm, music * mask[:, None], SR, subtype='PCM_16'); ml = lufs(tmpm)[0]; os.remove(tmpm)
    music *= 10 ** ((vl + spec.get('music_rel_db', -5) - ml) / 20)
    g = smooth_gain(spec['speech'], N, spec.get('duck_db', -11)); music *= g[:, None]
    gate = np.ones(N)   # hitstop: musik senyap selama jeda
    for e_ in spec['sfx']:
        if e_['type'] == 'hitstop':
            i0 = int(e_['t'] * SR); i1 = min(N, i0 + int(e_.get('dur', .1) * SR)); fd = int(.006 * SR)
            if i0 < N:
                a0 = max(0, i0 - fd); gate[a0:i0] = np.linspace(1, 0, i0 - a0, endpoint=False); gate[i0:i1] = 0; k1 = len(gate[i1:i1 + fd]); gate[i1:i1 + fd] = np.linspace(0, 1, k1, endpoint=False)
    music *= gate[:, None]
    fo = int(.25 * SR); music[-fo:] *= np.linspace(1, 0, fo)[:, None]
    mix = music + sfx + np.stack([v, v], 1)
    pk = np.max(np.abs(mix)); mix = mix / pk * .89 if pk > .89 else mix
    sc = (.89 / pk) if pk > .89 else 1.0
    sf.write(os.path.join(out, 'music.wav'), music * sc, SR, subtype='PCM_16'); sf.write(os.path.join(out, 'sfx.wav'), sfx * sc, SR, subtype='PCM_16'); sf.write(os.path.join(out, 'voice.wav'), v * sc, SR, subtype='PCM_16'); sf.write(os.path.join(out, 'mix.wav'), mix, SR, subtype='PCM_16')
    # laporan: loudness narasi, musik saat bicara, musik saat sunyi
    def masked(x, m, name): y = x * m[:, None] if x.ndim == 2 else x * m; sf.write(os.path.join(out, name), y, SR, subtype='PCM_16'); return lufs(os.path.join(out, name))
    rep = {'narasi': masked(np.stack([v, v], 1) * sc, mask, '_m_voice.wav'), 'musik_saat_bicara': masked(music * sc, mask, '_m_music_speech.wav'), 'musik_saat_sunyi': masked(music * sc, ~mask, '_m_music_quiet.wav'),
           'sfx': lufs(os.path.join(out, 'sfx.wav')), 'puncak_sfx_vs_narasi_db': round(20 * np.log10(np.max(np.abs(sfx)) / vpk), 2), 'duck_db_nyata': round(float(20 * np.log10(g.min())), 2), 'mix_sebelum_norm': lufs(os.path.join(out, 'mix.wav'))}
    for f in ('_m_voice.wav', '_m_music_speech.wav', '_m_music_quiet.wav'): os.remove(os.path.join(out, f))
    json.dump(rep, open(os.path.join(out, 'report.json'), 'w'), indent=1, ensure_ascii=False); print(json.dumps(rep, indent=1, ensure_ascii=False))
main()
