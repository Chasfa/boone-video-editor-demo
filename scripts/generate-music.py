"""Generate the background music (60s WAV) from code.

A gentle music-box lullaby for the children's story, so the repository
stays free of binary assets: the workflow runs this before rendering,
producing public/music.wav.
"""
import math
import os
import struct
import wave

SR = 44100
DUR = 60.0

C5, D5, E5, G5, A5, C6 = 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5
MELODY = [
    E5, G5, A5, G5, E5, D5, C5, D5,
    E5, G5, A5, C6, A5, G5, E5, D5,
    E5, G5, A5, G5, E5, D5, C5, D5,
    E5, D5, C5, D5, E5, 0, 0, 0,
]
ROOTS = [130.81, 110.0, 87.31, 98.0]
STEP = 0.6


def tone(freq, t, local):
    if freq == 0:
        return 0.0
    env = min(1.0, local / 0.015) * math.exp(-local * 2.6)
    return env * (
        0.20 * math.sin(2 * math.pi * freq * t)
        + 0.07 * math.sin(2 * math.pi * freq * 2 * t)
        + 0.03 * math.sin(2 * math.pi * freq * 3 * t)
    )


frames = []
for i in range(int(SR * DUR)):
    t = i / SR
    idx = int(t / STEP)
    local = t % STEP
    freq = MELODY[idx % len(MELODY)]
    root = ROOTS[(idx // 8) % len(ROOTS)]
    pad = 0.045 * math.sin(2 * math.pi * root * t) + 0.03 * math.sin(
        2 * math.pi * root * 1.5 * t
    )
    fade = min(1.0, t / 0.8, (DUR - t) / 2.5)
    value = (tone(freq, t, local) + pad) * fade
    frames.append(struct.pack("<h", int(max(-1.0, min(1.0, value)) * 32767)))

os.makedirs("public", exist_ok=True)
with wave.open("public/music.wav", "wb") as wav:
    wav.setnchannels(1)
    wav.setsampwidth(2)
    wav.setframerate(SR)
    wav.writeframes(b"".join(frames))

print("public/music.wav generated (60s lullaby)")
