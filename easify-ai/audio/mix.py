# v22 (= v21 without line 11, line 12 earlier) full mix: m1210 (drop on the lights-on, one 8-bar repeat so the track ends on the end card), all 12 voice lines
# (music −9 dB under each), Mixkit SFX on the scene events. Usage: python3 audio/mix.py out.wav (Mixkit files first: scripts/fetch-mixkit.sh)
import sys, json, subprocess, os
OUT = sys.argv[1]
PART = sys.argv[2] if len(sys.argv) > 2 else 'full'   # 'bed' / 'vox': one stem, no loudnorm (for audio/scripts/voice_gap.py)
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + '/'   # the video folder (easify-ai/)
MK = ROOT + 'audio/mixkit/'
VOX = ROOT + 'voice/lines/'
DUR = 85.344                      # s01 5.614 + s01b 2.4 + s02i 13.25 + s03 51.5 + s04 13.3 − the three dissolves
MUSIC, M0 = MK + 'm1210.mp3', 17.45  # track time at video 0 (drop 25.0 lands on the lights-on hit at 7.55)
JUMP_FROM, JUMP_TO = 80.926, 68.094  # 8 bars at 149.6 BPM, chosen by rhythm/spectrum similarity
SHIFT = -0.856                     # v1 voice placement → this cut, for every line after the intro (L03…L12)

# ---- voice
pl = json.load(open(ROOT + 'voice/placement.json'))
lines = [(1, 9.044), (2, 11.244)] + [(x['line'], round(x['at'] + SHIFT, 3)) for x in pl if x['line'] >= 3]
# v24 (owner): one tagline at the end. Line 11 ("Easify just got even easier.", already the opening line) is dropped;
# line 12 ("Easify AI. Marketing, made effortless.") comes in as the full logo settles (s04 5.7 s)
lines = [(n, at) for n, at in lines if n != 11]
lines = [(n, 77.744 if n == 12 else at) for n, at in lines]
dur = {x['line']: x['dur'] for x in pl}
# duck windows, merged when close
win = []
for n, at in lines:
    a, b = at - .25, at + dur[n] + .35
    if win and a - win[-1][1] < .6: win[-1][1] = b
    else: win.append([a, b])

# ---- SFX: (file, trim start in file, time the trimmed start plays, gain dB, length or None)
S = []
def add(f, at, g, ts=0.0, ln=None): S.append((f, ts, at, g, ln))
HIT = 7.55
# intro (as v18, approved)
add('s1143', 0.00, -4, .30); add('s1493', .50, -8, 1.50); add('s1490', 2.30, -9); add('s3005', 4.60, -6)
add('s790', HIT - 2.52, -6); add('s788', HIT - 1.36, -2, .80); add('s1492', 6.75, -8); add('s2350', 7.90, -12)
add('s1489', 12.15, -10)
# ask pill (s02i local + 7.744)
add('s1491', 13.30, -11)                 # bot flies into the pill
add('s2357', 13.80, -13)                 # pill lands and grows
add('s2573', 15.64, -17)                 # chips come up
KEYS = [1.0, 4.2, 7.4, 10.3, 2.6, 5.8, 8.9]   # different stretches of the keyboard take for each burst
kb = iter(KEYS * 4)
add('s2537', 15.24, -11, next(kb), 1.45)  # typing prompt 1 (v21: −17 → −11, owner wants it heard)
add('s2537', 17.94, -11, next(kb), 1.45)  # typing prompt 2
add('s1109', 19.80, -12)                 # send
add('s1490', 20.30, -12)                 # into the story
# story + outro: the old cue sheet's events (cues.json, its clock = this cut + 6.856), new sounds
cues = [c for c in json.load(open(ROOT + 'audio/cues.json')) if c['t'] >= 27.3]
pops = ['s2357', 's2356', 's3005']; wh = ['s1491', 's1489', 's1492', 's1490']; clicks = ['s1109', 's2577']
ip = iw = ic = 0; burst = None
def flush():
    global burst
    if burst: add('s2537', burst[0], -13, next(kb), max(.3, round(burst[1] - burst[0] + .1, 3))); burst = None
for c in cues:
    t = round(c['t'] - 6.856, 3); s = c['sfx']
    if s == 'type-tick':
        if burst and t - burst[1] < .3: burst[1] = t
        else: flush(); burst = [t, t]
        continue
    flush()
    if abs(t - 46.244) < .01: add('s2354', t, -12); continue          # the customer's reply lands on the phone
    if s == 'pop': add(pops[ip % 3], t, c['gain'] - 3); ip += 1
    elif s == 'click': add(clicks[ic % 2], t, -12); ic += 1
    elif s == 'success': add('s2867', t, -15)
    elif s == 'whoosh-short': add(wh[iw % 4], t, -12); iw += 1
    elif s == 'blip': add('s3124', t, -14)
    elif s == 'whoosh-soft' and t < 70: add('s1493', t - 1.5, -11, 1.5)   # montage gathers
    elif s == 'swell': add('s790', 75.34 - 2.52, -7)                    # riser into the logo
    elif s == 'glass-chime' and abs(t - 75.344) < .05: add('s1143', 75.34 - .24, -3, .30); add('s2350', 75.5, -14)   # logo lands
    elif s == 'glass-chime' and t > 80: add('s2350', t, -18)           # last sheen
    elif s == 'glass-chime': add('s1492', t - 1.1, -12)                 # montage start
    elif s == 'whoosh-soft': add('s1489', t, -13)
flush()

# ---- ffmpeg graph
ins = ['-i', MUSIC] + sum([['-i', MK + f + '.mp3'] for f, *_ in S], []) + sum([['-i', VOX + f'L{n:02d}.wav'] for n, _ in lines], [])
fc = []
fc.append(f'[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[ma][mb]')
fc.append(f'[ma]atrim={M0}:{JUMP_FROM + .02},asetpts=PTS-STARTPTS[m1]')
fc.append(f'[mb]atrim={JUMP_TO}:,asetpts=PTS-STARTPTS[m2]')
fc.append(f'[m1][m2]acrossfade=d=0.04:c1=tri:c2=tri,atrim=0:{DUR},volume=-6dB[mus0]')
fc.append(f"[mus0]volume='1-0.645*min(1,{'+'.join(f'max(0,min(1,min((t-{a:.3f})/0.15,({b:.3f}-t)/0.4)))' for a, b in win)})':eval=frame[mus]")
for i, (f, ts, at, g, ln) in enumerate(S):
    tr = f'atrim=start={ts}' + (f':duration={ln}' if ln else '')
    fade = f',afade=t=in:d=0.03,afade=t=out:st={max(0, ln - .08):.3f}:d=0.08' if ln else ''
    fc.append(f'[{i+1}:a]aresample=48000,aformat=channel_layouts=stereo,{tr},asetpts=PTS-STARTPTS{fade},volume={g}dB,adelay={int(round(at*1000))}:all=1[s{i}]')
DK = '+'.join(f'max(0,min(1,min((t-{a:.3f})/0.15,({b:.3f}-t)/0.4)))' for a, b in win)
fc.append(''.join(f'[s{i}]' for i in range(len(S))) + f"amix=inputs={len(S)}:normalize=0,volume='1-0.44*min(1,{DK})':eval=frame[sfx]")   # effects −5 dB under the voice
k0 = len(S) + 1
LIFT = {12: 2}                     # the closing line sits on the densest bars
for j, (n, at) in enumerate(lines):
    fc.append(f'[{k0+j}:a]aresample=48000,highpass=f=90,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,equalizer=f=3000:t=q:w=1:g=3,volume={4 + LIFT.get(n, 0)}dB,aformat=channel_layouts=stereo,adelay={int(round(at*1000))}:all=1[v{j}]')
fc.append(''.join(f'[v{j}]' for j in range(len(lines))) + f'amix=inputs={len(lines)}:normalize=0,apad=whole_dur={DUR}[vox]')
fc.append(f'[mus][sfx]amix=inputs=2:normalize=0[bed]')
if PART == 'bed': fc.append('[vox]volume=0[vz]'); a_, b_ = '[bed]', '[vz]'
elif PART == 'vox': fc.append('[bed]volume=0[bz]'); a_, b_ = '[bz]', '[vox]'
else: a_, b_ = '[bed]', '[vox]'
fc.append(f'{a_}{b_}amix=inputs=2:normalize=0,atrim=0:{DUR},afade=t=in:d=0.03,afade=t=out:st={DUR-.5:.3f}:d=0.5[o]')
g = os.path.join(os.path.dirname(OUT), '_graph.txt'); open(g, 'w').write(';\n'.join(fc))
raw = OUT + '.raw.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-/filter_complex', g, '-map', '[o]', '-ar', '48000', raw], check=True)
if PART != 'full':
    os.replace(raw, OUT); os.remove(g); print('stem', PART, '→', OUT); sys.exit()
# two-pass loudnorm (linear) to −14 LUFS, −1 dBTP
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true", '-ar', '48000', OUT], check=True)
os.remove(raw); os.remove(g)
print('sfx', len(S), 'lines', len(lines), 'duck windows', len(win))
for f, ts, at, gg, ln in sorted(S, key=lambda x: x[2]): print(f'  {at:7.3f} {f} {gg}dB' + (f' {ln}s' if ln else ''))
