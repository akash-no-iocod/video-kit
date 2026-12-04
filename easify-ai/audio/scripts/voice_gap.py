# voice_gap.py <vox_only.wav> <bed_only.wav> <at:dur> [<at:dur> ...]: loudness of the voice vs music+SFX per line.
# Aim for 8–10 LU (never under ~7). Make the two stems by muting the bed / the voice in your mix script.
import sys, subprocess
def lu(f, a, d):
    r = subprocess.run(['ffmpeg', '-nostats', '-ss', str(a), '-t', str(d), '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(r.split('Integrated loudness:')[1].split('I:')[1].split('LUFS')[0])
for x in sys.argv[3:]:
    a, d = map(float, x.split(':')); v, b = lu(sys.argv[1], a, d), lu(sys.argv[2], a, d)
    print(f'{a:7.2f}s  voice {v:6.1f}  bed {b:6.1f}  gap {v - b:5.1f} LU' + ('  <- too close' if v - b < 7 else ''))
