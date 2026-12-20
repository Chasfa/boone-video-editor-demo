"""Generate the demo background music (15s WAV) from code.

Keeps the repository free of binary assets: the workflow runs this
before rendering, producing public/music.wav.
"""
import math
import os
import struct
import wave

SR = 44100
DUR = 15.0
NOTES = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63]  # C E G C G E

frames = []
for i in range(int(SR * DUR)):
    t = i / SR
    freq = NOTES[int(t / 0.5) % len(NOTES)]
    local = t % 0.5
    env = min(1.0, local / 0.03) * math.exp(-local * 2.2)
    bass = 130.81 if int(t / 2) % 2 == 0 else 98.0
    value = 0.22 * env * math.sin(2 * math.pi * freq * t) + 0.07 * math.sin(
        2 * math.pi * bass * t
    )
    fade = min(1.0, t / 0.4, (DUR - t) / 0.8)
    frames.append(struct.pack("<h", int(max(-1.0, min(1.0, value * fade)) * 32767)))

os.makedirs("public", exist_ok=True)
with wave.open("public/music.wav", "wb") as wav:
    wav.setnchannels(1)
    wav.setsampwidth(2)
    wav.setframerate(SR)
    wav.writeframes(b"".join(frames))

print("public/music.wav generated")
