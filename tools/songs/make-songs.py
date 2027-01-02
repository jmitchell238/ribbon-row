"""Turns the downloaded songs into small loops for the game.
Usage: make-songs.py <folder with the mp3 files> <game folder>
Each loop is a whole number of bars, starts just before a beat, and has its join blended. It writes songs/<id>.mp3 with .3 s extra at both ends,
and the loop lengths into js/music.js. Needs ffmpeg and numpy. Where to cut came from measuring where each song sounds most like itself again."""
import pathlib, re, subprocess, sys
import numpy as np
R, EDGE, MIX, EARLY = 44100, .3, .05, .02
CUTS = (('carefree', 'Carefree', 96, 32, 10.9), ('cheery', 'Cheery Monday', 102, 24, 1.9), ('bossa', 'Bossa Antigua', 70, 24, 40.3))  # beats a minute, bars, about where to start in seconds
src, game = map(pathlib.Path, sys.argv[1:3])
def read(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def hits(x, h=110, w=1024):  # how much new sound starts at each moment
    win = np.hanning(w); P = np.array([np.log1p(50 * np.abs(np.fft.rfft(x[i:i + w] * win))) for i in range(0, len(x) - w, h)]); return np.maximum(0, np.diff(P, axis=0)).sum(1), h, w
(game / 'songs').mkdir(exist_ok=True); js = game / 'js/music.js'; text = js.read_text()
for id, title, bpm, bars, near in CUTS:
    x = read(src / f'{title}.mp3'); P = round(bars * 240 / bpm * R); a = int((near - 30 / bpm) * R); b = int((near + 60 / bpm) * R); there = hits(x[a:b]); again = hits(x[a + P:b + P])
    i = int(np.argmax(there[0] * again[0])); s = a + i * there[1] + there[2] // 2 - int(EARLY * R)  # a beat that is there both times
    loop = x[s:s + P].copy(); m = int(MIX * R); k = np.linspace(0, 1, m); loop[-m:] = loop[-m:] * np.sqrt(1 - k) + x[s - m:s] * np.sqrt(k)
    e = int(EDGE * R); y = np.concatenate([loop[-e:], loop, loop[:e]]); y *= .1 / np.sqrt((y ** 2).mean()); y = np.tanh(y / .8) * .8  # the same loudness for all, soft peaks
    out = game / f'songs/{id}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', '-map_metadata', '-1', '-metadata', f'title={title}', '-metadata', 'artist=Kevin MacLeod (incompetech.com)', '-metadata', 'copyright=CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ cut to a loop', str(out)], input=y.astype(np.float32).tobytes(), check=True)
    text, n = re.subn(r"(  %s: \{.*?loop: )[\d.]+" % id, lambda q: q[1] + f'{P / R:.5f}', text); assert n == 1
    print(f'{title}: from {s / R:.2f} s, {bars} bars, loop {P / R:.2f} s, {out.stat().st_size // 1024} KB')
js.write_text(text)
