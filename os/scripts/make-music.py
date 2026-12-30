#!/usr/bin/env python3
"""Renders the three pieces in the Music app. Needs numpy and ffmpeg.

    python3 os/scripts/make-music.py            # writes os/public/music/*.mp3

Every sound is synthesised here (plucked strings, pads, soft drums), so the
site can play music it fully owns.
"""
import subprocess
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public/music"
rng = np.random.default_rng(33)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)


def pluck(note, dur, bright=0.5):
    """Karplus-Strong string, close to a santur or setar."""
    n, p = int(dur * SR), int(SR / hz(note))
    burst = rng.uniform(-1, 1, p)
    for _ in range(int(6 * (1 - bright)) + 1):
        burst = 0.5 * (burst + np.roll(burst, 1))
    out = np.empty(n + p)
    out[:p] = burst
    for i in range(p, n + p, p):
        prev = out[i - p:i]
        block = 0.997 * (0.5 * prev + 0.5 * np.roll(prev, 1))
        out[i:i + p] = block[: len(out[i:i + p])]
    out = out[:n] - out[:n].mean()
    fade = min(n, SR // 20)
    out[-fade:] *= np.linspace(1, 0, fade)
    return out / (np.abs(out).max() + 1e-9)


def pad(notes, dur):
    t = np.arange(int(dur * SR)) / SR
    env = np.minimum(1, t / 1.6) * np.minimum(1, (dur - t) / 1.8).clip(0)
    s = sum(np.sin(2 * np.pi * hz(n) * d * t + ph) * a
            for n in notes for d, a, ph in ((1, 1, 0), (1.003, .7, 1), (0.997, .7, 2), (2.001, .22, 0)))
    return s * env / (len(notes) * 2.4)


def bass(note, dur):
    t = np.arange(int(dur * SR)) / SR
    return (np.sin(2 * np.pi * hz(note) * t) + .25 * np.sin(4 * np.pi * hz(note) * t)) * np.exp(-t * 1.4) * np.minimum(1, t * 120)


def drum(kind):
    if kind == "dum":
        t = np.arange(int(.35 * SR)) / SR
        return np.sin(2 * np.pi * (52 * t + 5 * (1 - np.exp(-t * 30)))) * np.exp(-t * 11)
    n = int(.09 * SR)
    noise = np.diff(rng.uniform(-1, 1, n + 1))
    return noise * np.exp(-np.arange(n) / SR * 60) * (.8 if kind == "tak" else .3)


def put(buf, at, x, gain, pan=0.0):
    i = int(at * SR)
    x = x[: buf.shape[1] - i]
    if i < 0 or not len(x):
        return
    buf[0, i:i + len(x)] += x * gain * np.sqrt((1 - pan) / 2)
    buf[1, i:i + len(x)] += x * gain * np.sqrt((1 + pan) / 2)


def room(buf, mix):
    """A small convolution reverb from decaying noise."""
    n = int(2.6 * SR)
    ir = rng.normal(size=(2, n)) * np.exp(-np.arange(n) / SR * 2.4)
    size = 2 ** int(np.ceil(np.log2(buf.shape[1] + n)))
    f = np.fft.rfft
    wet = np.stack([np.fft.irfft(f(buf[c], size) * f(ir[c], size))[: buf.shape[1]] for c in (0, 1)])
    return buf * (1 - mix) + wet / np.abs(wet).max() * np.abs(buf).max() * mix


def piece(name, bpm, secs, scale, chords, groove, density, bright, wet):
    beat, buf = 60 / bpm, np.zeros((2, int(secs * SR)))
    bar, pos = beat * 4, len(scale)
    bars = int((secs - 6) // bar)
    phrase = None
    for b in range(bars):
        t0, chord = b * bar, chords[b % len(chords)]
        put(buf, t0, pad(chord, bar * 1.35), .34)
        put(buf, t0, bass(chord[0] - 12, bar * .9), .32)
        if b % 4 == 0 or phrase is None:   # a phrase, then an answer that varies it
            phrase = []
            for step in range(16):
                if rng.random() < density * (1.5 if step % 4 == 0 else .8):
                    pos = int(np.clip(pos + rng.integers(-2, 3), 0, len(scale) * 2 - 1))
                    phrase.append((step, pos))
        if b >= 2 and b < bars - 1:
            for step, q in phrase:
                q = int(np.clip(q + (b % 4 == 3) * rng.integers(-1, 2), 0, len(scale) * 2 - 1))
                n = scale[q % len(scale)] + 12 * (q // len(scale))
                at = t0 + step * beat / 4 + rng.normal(0, .006)
                put(buf, max(0, at), pluck(n, 2.2, bright), .26 * rng.uniform(.7, 1), rng.uniform(-.5, .5))
        if groove and 4 <= b < bars - 2:
            for step, kind in enumerate(groove):
                if kind != ".":
                    put(buf, t0 + step * beat / 2, drum({"d": "dum", "t": "tak", "k": "ka"}[kind]), .42 if kind == "d" else .16, .15)
    buf = room(buf, wet)
    k = int(5 * SR)
    buf[:, -k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    buf = np.tanh(buf / np.abs(buf).max() * 1.25) * .8
    OUT.mkdir(parents=True, exist_ok=True)
    pcm = (buf.T * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-",
                    "-metadata", f"title={name.replace('-', ' ').title()}", "-metadata", "artist=Synthesised in code",
                    "-b:a", "112k", str(OUT / f"{name}.mp3")], input=pcm, check=True)
    print(name, f"{buf.shape[1] / SR:.0f}s rms={np.sqrt((buf ** 2).mean()):.3f}")


D_MINOR, SHUR, LYDIAN = [62, 64, 65, 67, 69, 72], [57, 59, 60, 62, 64, 65, 67], [60, 62, 64, 66, 67, 71]
piece("zayandeh-rud", 76, 96, D_MINOR, [[50, 57, 65], [46, 53, 62], [53, 60, 69], [48, 55, 64]], "d..kd.t.", .34, .35, .30)
piece("thirty-three-arches", 88, 90, SHUR, [[45, 52, 60], [50, 57, 65], [43, 50, 59], [45, 52, 60]], "d.t.d.tk", .42, .7, .24)
piece("lapis", 64, 108, LYDIAN, [[48, 55, 64], [50, 57, 66], [45, 52, 64], [43, 50, 59]], None, .30, .2, .42)
