# find_drop.py <track.mp3> [from_s] [to_s]: the biggest energy lifts (drops) in a track, refined to the sharp onset.
# Use the top one to line the track's drop up with the video's big visual moment.
import sys, subprocess, array, math
f = sys.argv[1]; T0 = float(sys.argv[2]) if len(sys.argv) > 2 else 6; T1 = float(sys.argv[3]) if len(sys.argv) > 3 else 60
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True).stdout
a = array.array('h', raw); H = 800                                   # 100 ms
E = [10 * math.log10(sum(x * x for x in a[i:i + H]) / H + 1) for i in range(0, len(a) - H, H)]
res = []
for i in range(20, len(E) - 10):
    t = i / 10
    if not T0 <= t <= T1: continue
    res.append((sum(E[i:i + 10]) / 10 - sum(E[i - 20:i]) / 20, t))  # next 1 s vs previous 2 s
res.sort(reverse=True); top = []
for j, t in res:
    if all(abs(t - o) > 4 for _, o in top): top.append((j, t))
    if len(top) == 3: break
for j, t in top:                                                     # refine: sharpest 50 ms rise within ±0.7 s
    W = 400; s0 = int((t - 1) * 8000)
    rms = [math.sqrt(sum(x * x for x in a[k:k + W]) / W) + 1 for k in range(s0, s0 + 16000, 80)]
    b = max(range(5, len(rms)), key=lambda k: 20 * math.log10(rms[k] / rms[k - 5]))
    print(f'lift +{j:.1f} dB  at {t - 1 + b * 80 / 8000:.3f} s')
