# find_loop.py <track.mp3> <bpm> <bars> [from_s] [to_s]: where to jump back <bars> bars so the repeat is seamless
# (rhythm + spectrum similarity in low/mid/high bands, 3 s either side). Use it to lengthen a track on the beat.
import sys, subprocess, array, math
f, bpm, bars = sys.argv[1], float(sys.argv[2]), int(sys.argv[3])
T0 = float(sys.argv[4]) if len(sys.argv) > 4 else 20; T1 = float(sys.argv[5]) if len(sys.argv) > 5 else 1e9
def env(flt):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', flt, '-ac', '1', '-ar', '4000', '-f', 's16le', '-'], capture_output=True).stdout
    a = array.array('h', raw); return [math.log10(sum(x * x for x in a[i:i + 40]) / 40 + 10) for i in range(0, len(a) - 40, 40)]
bands = [env('lowpass=f=150'), env('bandpass=f=1000:w=1500'), env('highpass=f=3000')]
n = len(bands[0]) / 100; T1 = min(T1, n - 4)
win = lambda e, t: e[int(t * 100):int(t * 100) + 300]
def pc(x, y):
    m = min(len(x), len(y)); x, y = x[:m], y[:m]; mx, my = sum(x) / m, sum(y) / m
    return sum((a - mx) * (b - my) for a, b in zip(x, y)) / (math.sqrt(sum((a - mx) ** 2 for a in x) * sum((b - my) ** 2 for b in y)) + 1e-9)
lev = lambda e, t: sum(win(e, t)) / max(1, len(win(e, t)))
beat = 60 / bpm; L = bars * 4 * beat; res = []; t = T0
while t + L < T1:
    A, B = t, t + L; sc = 0
    for e in bands:
        sc += pc(win(e, A), win(e, B)) + pc(win(e, A - 3), win(e, B - 3)) - 2 * (abs(lev(e, A) - lev(e, B)) + abs(lev(e, A - 3) - lev(e, B - 3)))
    res.append((sc, A, B)); t += beat / 2
for sc, A, B in sorted(res, reverse=True)[:5]: print(f'score {sc:5.2f}  at {B:.3f} s jump back to {A:.3f} s  (+{L:.2f} s)')
