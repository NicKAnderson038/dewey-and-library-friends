#!/usr/bin/env python3
"""Generate pre-rendered British narration MP3s for Dewey.

Reads scripts/narration-lines.json (from scripts/narration-inventory.mjs),
synthesises each line with Piper British voices — en_GB-cori (female
characters) and en_GB-alan (male characters) — encodes mono 24 kbps MP3
under public/audio/{f,m}/, and writes public/audio/manifest.json mapping
each line template + gender to its file. Existing files are skipped, so
re-running after a copy change only renders new/changed lines.

Why Piper and not Kokoro: Kokoro (bf_emma/bm_george) was tried first and
works, but at ~14 chars/sec in this environment the full inventory
(~440k spoken chars) would take ~9 hours per voice; Piper renders the
same text at ~130 chars/sec with natural British voices. See README.

Setup:  pip install piper-tts lameenc   (or ffmpeg on PATH as encoder fallback)
Usage:  python3 scripts/generate-narration.py [--workers N]
Voice models (~61 MB each) download once into scripts/.voices/ (ignored).
"""
import argparse
import hashlib
import io
import json
import os
import subprocess
import sys
import urllib.request
import wave
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VOICES = {
    "female": ("en_GB-cori-medium", "en/en_GB/cori/medium"),
    "male": ("en_GB-alan-medium", "en/en_GB/alan/medium"),
}
BASE = "https://huggingface.co/rhasspy/piper-voices/resolve/main"


def ensure_voice(gender: str) -> Path:
    name, path = VOICES[gender]
    dest = ROOT / "scripts" / ".voices"
    dest.mkdir(parents=True, exist_ok=True)
    model = dest / f"{name}.onnx"
    for ext in ("onnx", "onnx.json"):
        f = dest / f"{name}.{ext}"
        if not f.exists() or f.stat().st_size < 1024:
            print(f"downloading {name}.{ext} ...", flush=True)
            urllib.request.urlretrieve(f"{BASE}/{path}/{name}.{ext}", f)
    return model


def file_for(template: str, gender: str) -> str:
    h = hashlib.sha256(f"{gender}\n{template}".encode()).hexdigest()[:20]
    return f"/audio/{gender[0]}/{h}.mp3"


_voice = None


def render(job):
    template, gender, spoken = job
    global _voice
    out = ROOT / "public" / file_for(template, gender).lstrip("/")
    if out.exists() and out.stat().st_size > 512:
        return (template, gender, "skip")
    if _voice is None or _voice[0] != gender:
        from piper import PiperVoice

        _voice = (gender, PiperVoice.load(str(ensure_voice(gender))))
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_suffix(".tmp.mp3")
    try:
        import lameenc

        pcm = b"".join(c.audio_int16_bytes for c in _voice[1].synthesize(spoken))
        enc = lameenc.Encoder()
        enc.set_bit_rate(24)
        enc.set_in_sample_rate(22050)
        enc.set_channels(1)
        enc.set_quality(5)
        tmp.write_bytes(enc.encode(pcm) + enc.flush())
    except ImportError:
        buf = io.BytesIO()
        with wave.open(buf, "wb") as w:
            _voice[1].synthesize_wav(spoken, w)
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", "pipe:0", "-ac", "1",
             "-ar", "22050", "-b:a", "24k", str(tmp)],
            input=buf.getvalue(), check=True,
        )
    tmp.replace(out)
    return (template, gender, "done")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--workers", type=int, default=3)
    args = ap.parse_args()
    lines = json.loads((ROOT / "scripts/narration-lines.json").read_text())
    for gender in VOICES:
        ensure_voice(gender)
    jobs = [(l["template"], l["gender"], l["spoken"]) for l in lines]
    # Group by gender so each worker loads one voice model.
    jobs.sort(key=lambda j: j[1])
    done = skipped = 0
    with ProcessPoolExecutor(max_workers=args.workers) as pool:
        for i, (_, _, status) in enumerate(pool.map(render, jobs, chunksize=8), 1):
            done += status == "done"
            skipped += status == "skip"
            if i % 250 == 0 or i == len(jobs):
                print(f"{i}/{len(jobs)} (rendered {done}, skipped {skipped})", flush=True)
    manifest = {
        "version": 1,
        "voices": {"female": "piper en_GB-cori-medium", "male": "piper en_GB-alan-medium"},
        "lines": [[l["template"], l["gender"], file_for(l["template"], l["gender"])] for l in lines],
    }
    dest = ROOT / "public/audio/manifest.json"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(json.dumps(manifest, separators=(",", ":")) + "\n")
    total = sum(p.stat().st_size for p in (ROOT / "public/audio").rglob("*.mp3"))
    count = len(list((ROOT / "public/audio").rglob("*.mp3")))
    print(f"manifest: {len(lines)} lines, {count} mp3 files, {total/1e6:.1f} MB total")
    return 0


if __name__ == "__main__":
    sys.exit(main())
