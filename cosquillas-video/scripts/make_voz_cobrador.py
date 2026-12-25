"""Genera la narración de «El Cobrador» con Piper (voz offline) y la ensambla.

Uso: python make_voz_cobrador.py <piper_bin> <dir_voces> <dir_salida>
Escribe voz-cobrador.wav y cobrador-lineas.json (inicio/fin de cada frase en segundos).
"""
import json, subprocess, sys, wave, os, tempfile
import numpy as np

PIPER, VOICES, OUT = sys.argv[1:4]
SR = 22050

# (id, texto, voz, efecto, pausa_despues)
LINES = [
    ("dormido", "Te quedaste dormido en el último camión de la noche.", "n", "narr", 0.45),
    ("despiertas", "Despiertas, y todos los pasajeros se están tapando la boca.", "n", "narr", 0.7),
    ("frente", "Al frente está el Cobrador.", "n", "narr", 0.5),
    ("mide", "Mide más de dos metros, va encorvado contra el techo, y no tiene ojos ni boca.", "n", "narr", 0.4),
    ("oreja", "Solo una oreja enorme, donde debería ir la cara.", "n", "narr", 0.7),
    ("boletos", "No busca boletos.", "n", "narr", 0.35),
    ("cuenta", "Cuenta respiraciones.", "n", "narr", 0.7),
    ("doce", "Doce asientos pagados.", "n", "bocina", 0.45),
    ("trece", "Trece respirando.", "n", "bocina", 0.8),
    ("aguantas", "Aguantas el aire.", "n", "narr", 0.6),
    ("pasa", "Pasa junto a ti... se detiene...", "n", "narr", 0.6),
    ("sigue", "y sigue de largo.", "n", "narr", 0.4),
    ("salvaste", "Te salvaste.", "n", "narr", 0.7),
    ("senora", "Hasta que la señora de al lado te pellizca para que grites.", "n", "narr", 0.45),
    ("senalan", "Los demás empiezan a señalarte.", "n", "narr", 0.35),
    ("lleva", "Si te lleva a ti, ellos llegan a su casa.", "n", "narr", 0.6),
    ("voltea", "El Cobrador voltea.", "n", "narr", 0.8),
    ("chica", "Entonces, una chica te jala hacia la puerta de atrás.", "n", "narr", 0.3),
    ("salta", "Salta conmigo. Ya.", "g", "chica", 0.5),
    ("frio", "Hace tanto frío, que a todos les sale vapor de la boca.", "n", "narr", 0.6),
    ("ella", "A ella no.", "n", "narr", 1.0),
    ("haces", "¿Qué haces?", "n", "narr", 0.5),
    ("a", "A: saltas con la chica.", "n", "narr", 0.4),
    ("b", "B: te quedas, y le tapas la boca a la señora, para que ella sea la que falte.", "n", "narr", 0.6),
    ("comenta", "Comenta, y mañana subo lo que pasó.", "n", "narr", 0.4),
]

VOZ = {"n": ("es_MX-ald-medium", 0.88), "g": ("es_MX-claude-high", 0.95)}
PAUSE_K = 0.7
FX = {
    # más grave + eco corto de habitación
    "narr": "asetrate=22050*0.92,aresample=22050,atempo=1.12,aecho=0.8:0.5:40:0.18,highpass=f=70",
    # bocina vieja de camión: muy grave, banda estrecha, saturada y con eco metálico
    "bocina": "asetrate=22050*0.82,aresample=22050,atempo=1.08,highpass=f=350,lowpass=f=2800,acrusher=bits=8:mix=0.35,aecho=0.8:0.6:90|160:0.35|0.2,volume=1.6",
    # chica: susurro con reverberación amplia
    "chica": "asetrate=22050*1.03,aresample=22050,aecho=0.8:0.7:120|260:0.3|0.18,highpass=f=150",
}

tmp = tempfile.mkdtemp()
pieces, meta, t = [], [], 0.25
pieces.append(np.zeros(int(SR * 0.25), np.float32))
for lid, text, v, fx, pause in LINES:
    model, ls = VOZ[v]
    raw, proc = f"{tmp}/{lid}.wav", f"{tmp}/{lid}-fx.wav"
    subprocess.run([PIPER, "-m", f"{VOICES}/{model}.onnx", "--length-scale", str(ls), "-f", raw],
                   input=text.encode(), check=True, capture_output=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", FX[fx], "-ar", str(SR), "-ac", "1", proc], check=True)
    with wave.open(proc) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    # recorta silencio de los extremos
    idx = np.where(np.abs(x) > 0.02)[0]
    x = x[max(0, idx[0] - 200): idx[-1] + 2500]
    dur = len(x) / SR
    meta.append({"id": lid, "text": text, "start": round(t, 3), "end": round(t + dur, 3), "fx": fx})
    pieces.append(x)
    pause *= PAUSE_K
    pieces.append(np.zeros(int(SR * pause), np.float32))
    t += dur + pause

y = np.concatenate(pieces)
y = y / np.max(np.abs(y)) * 0.89
os.makedirs(OUT, exist_ok=True)
with wave.open(f"{OUT}/voz-cobrador.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((y * 32767).astype(np.int16).tobytes())
json.dump({"duration": round(len(y) / SR, 3), "lines": meta}, open(f"{OUT}/cobrador-lineas.json", "w"), ensure_ascii=False, indent=1)
print("total", round(len(y) / SR, 2))
for m in meta:
    print(f'{m["start"]:6.2f} {m["end"]:6.2f}  {m["id"]}')
