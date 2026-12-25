"""Sintetiza los efectos de sonido del video (sin samples externos)."""
import sys, wave, numpy as np

SR = 44100
OUT = sys.argv[1]
rng = np.random.default_rng(7)

def t(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=0.1):
    e = np.ones(n); na, nr = int(SR*a), int(SR*r)
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
def lowpass(x, k):
    return np.convolve(x, np.ones(k)/k, mode="same")
def save(name, x, gain=0.8):
    x = x / (np.max(np.abs(x)) + 1e-9) * gain
    with wave.open(f"{OUT}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

# whoosh: ruido con barrido de filtro y volumen en campana
d = 0.55; n = int(SR*d); noise = rng.standard_normal(n)
out = np.zeros(n); seg = 512
for i in range(0, n, seg):
    p = i / n; k = int(2 + 40 * (1 - np.sin(np.pi * p)))
    out[i:i+seg] = lowpass(noise[i:i+seg+k], k)[:len(out[i:i+seg])]
save("whoosh", out * np.sin(np.pi * np.linspace(0, 1, n)) ** 2, 0.6)

# pop: seno con caída rápida de tono
tt = t(0.12); f = 900 * np.exp(-tt * 30) + 200
save("pop", np.sin(2*np.pi*np.cumsum(f)/SR) * env(len(tt), 0.001, 0.08), 0.7)

# ding: campana (parciales inarmónicos)
tt = t(1.2)
x = sum(a*np.sin(2*np.pi*fr*tt)*np.exp(-tt*dc) for fr, a, dc in [(1320,1,3),(2640,.4,5),(3960,.2,7),(1760,.25,4)])
save("ding", x * env(len(tt), 0.002, 0.2), 0.55)

# boing: resorte (tono que oscila)
tt = t(0.6); f = 220 + 140*np.sin(2*np.pi*14*tt)*np.exp(-tt*5) + 120*np.exp(-tt*6)
save("boing", np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-tt*4) * env(len(tt), 0.002, 0.1), 0.6)

# tickle: trino rápido tipo "risita"
tt = t(0.9); f = 700 + 300*np.sin(2*np.pi*18*tt) + 400*tt
am = 0.5 + 0.5*np.sign(np.sin(2*np.pi*9*tt))
save("tickle", np.sin(2*np.pi*np.cumsum(f)/SR) * am * env(len(tt), 0.01, 0.2), 0.45)

# buzz: error / "no funciona"
tt = t(0.45); x = np.sign(np.sin(2*np.pi*110*tt)) * 0.6 + np.sign(np.sin(2*np.pi*116*tt)) * 0.4
save("buzz", lowpass(x, 6) * env(len(tt), 0.005, 0.08), 0.45)

# sparkle: arpegio ascendente brillante
x = np.zeros(int(SR*1.0))
for i, fr in enumerate([1047, 1319, 1568, 2093, 2637]):
    s = int(SR*0.07*i); tt = t(0.5)
    x[s:s+len(tt)] += np.sin(2*np.pi*fr*tt) * np.exp(-tt*8)
save("sparkle", x, 0.5)

# click: tic corto
tt = t(0.03); save("click", rng.standard_normal(len(tt)) * np.exp(-tt*300), 0.5)

# rise: tono que sube (tensión)
tt = t(0.8); f = 200 + 900*tt**2
save("rise", np.sin(2*np.pi*np.cumsum(f)/SR) * np.linspace(0.2, 1, len(tt)) * env(len(tt), 0.01, 0.05), 0.35)

# robot: bips cuadrados
x = np.concatenate([np.sign(np.sin(2*np.pi*fr*t(0.08))) * env(int(SR*0.08), 0.002, 0.02) for fr in [880, 660, 990, 0, 740]])
save("robot", lowpass(x, 4), 0.35)

# drop: golpe grave (impacto)
tt = t(0.5); f = 120*np.exp(-tt*8) + 40
save("thud", np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-tt*7) * env(len(tt), 0.001, 0.1), 0.85)
# yawn: "aaah" grave con formantes que suben y bajan
d = 1.6; tt = t(d); f0 = 150 + 70*np.sin(np.pi*tt/d) - 40*(tt/d)
ph = 2*np.pi*np.cumsum(f0)/SR
saw = sum(np.sin(k*ph)/k for k in range(1, 25))
form = 700 + 300*np.sin(np.pi*tt/d)
x = saw * (0.6 + 0.4*np.sin(2*np.pi*np.cumsum(form)/SR / 6)) + 0.15*rng.standard_normal(len(tt))
x = lowpass(x, 18) * np.sin(np.pi*tt/d)**1.5
save("yawn", x, 0.6)

# drip: gota (chirp ascendente corto)
tt = t(0.18); f = 600 + 2200*tt/0.18
save("drip", np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-tt*30) * env(len(tt), 0.001, 0.05), 0.55)

# squish: esponja exprimida (ruido filtrado con burbujeo)
tt = t(0.5); x = lowpass(rng.standard_normal(len(tt)), 10) * (0.6 + 0.4*np.sin(2*np.pi*35*tt))
save("squish", x * np.sin(np.pi*tt/0.5) * env(len(tt), 0.01, 0.1), 0.55)

# splash: salpicadura
tt = t(0.7); x = rng.standard_normal(len(tt))
x = (x - lowpass(x, 3)) * np.exp(-tt*6) + lowpass(rng.standard_normal(len(tt)), 25) * np.exp(-tt*9) * 2
save("splash", x * env(len(tt), 0.002, 0.15), 0.6)
# --- terror ---
# engine: zumbido grave del motor (largo, para fondo)
d = 80; tt = t(d)
x = (np.sin(2*np.pi*48*tt + 0.3*np.sin(2*np.pi*0.7*tt)) * 0.6 + np.sin(2*np.pi*96*tt) * 0.25
     + lowpass(rng.standard_normal(len(tt)), 60) * 1.5)
x *= 0.8 + 0.2*np.sin(2*np.pi*0.23*tt)
save("engine", x * env(len(tt), 1.5, 2.0), 0.5)  # luego se convierte a engine.mp3 con ffmpeg

# drone: tensión disonante (para sustos sostenidos)
d = 6; tt = t(d)
x = sum(np.sin(2*np.pi*fr*tt) for fr in [55, 58.3, 82.4, 116.5]) * (0.6 + 0.4*np.sin(2*np.pi*0.5*tt))
save("drone", x * env(len(tt), 1.0, 1.5), 0.55)

# heartbeat: lub-dub x4
beat = np.zeros(int(SR*3.2))
for k in range(4):
    for off, a in [(0, 1.0), (0.22, 0.7)]:
        s0 = int(SR*(k*0.8 + off)); tt = t(0.18)
        beat[s0:s0+len(tt)] += a*np.sin(2*np.pi*(60*np.exp(-tt*6)+35)*tt)*np.exp(-tt*22)
save("heartbeat", beat, 0.85)

# sting: golpe de susto (impacto grave + chirrido metálico)
tt = t(1.6)
hit = np.sin(2*np.pi*np.cumsum(90*np.exp(-tt*4)+30)/SR) * np.exp(-tt*3)
screech = sum(np.sin(2*np.pi*fr*tt) for fr in [1840, 1905, 2610]) * np.exp(-tt*2.5) * 0.35
save("sting", (hit + screech + lowpass(rng.standard_normal(len(tt)), 3)*np.exp(-tt*8)*0.6) * env(len(tt), 0.002, 0.3), 0.9)

# static: estática de bocina
tt = t(1.2); x = rng.standard_normal(len(tt)) * (0.5 + 0.5*(rng.random(len(tt)) > 0.97))
save("static", (x - lowpass(x, 4)) * env(len(tt), 0.01, 0.2), 0.4)

# hiss: puerta neumática
tt = t(1.0); x = rng.standard_normal(len(tt)); x = x - lowpass(x, 2)
save("hiss", x * np.exp(-tt*2.2) * env(len(tt), 0.005, 0.2), 0.5)

# wind: viento frío entrando
d = 5; tt = t(d); x = lowpass(rng.standard_normal(len(tt)), 30)
x *= 0.5 + 0.5*np.sin(2*np.pi*0.4*tt + np.sin(2*np.pi*0.13*tt)*2)
save("wind", x * env(len(tt), 0.8, 1.0), 0.55)
print("ok")
