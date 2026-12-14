#!/usr/bin/env python3
"""
Generate high-quality Mandarin MP3 audio for all HSK 1 vocabulary words and
example sentences using Microsoft Edge TTS (edge-tts).

Outputs:
  public/audio/female/{id}.mp3     (zh-CN-XiaoxiaoNeural — word)
  public/audio/female/{id}_ex.mp3  (zh-CN-XiaoxiaoNeural — example sentence)
  public/audio/male/{id}.mp3       (zh-CN-YunxiNeural — word)
  public/audio/male/{id}_ex.mp3    (zh-CN-YunxiNeural — example sentence)
"""

import asyncio
import json
import os
import sys
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "src" / "data" / "hsk1.json"
OUT_BASE = ROOT / "public" / "audio"

VOICES = {
    "female": "zh-CN-XiaoxiaoNeural",
    "male": "zh-CN-YunxiNeural",
}

CONCURRENCY = 10
MAX_RETRIES = 4


async def synth_one(sem: asyncio.Semaphore, text: str, voice: str, out_path: Path, stats: dict):
    if out_path.exists() and out_path.stat().st_size > 256:
        stats["skipped"] += 1
        return

    async with sem:
        for attempt in range(1, MAX_RETRIES + 1):
            try:
                tmp_path = out_path.with_suffix(".mp3.tmp")
                communicate = edge_tts.Communicate(text=text, voice=voice, rate="+0%")
                await communicate.save(str(tmp_path))
                if tmp_path.exists() and tmp_path.stat().st_size > 256:
                    os.replace(tmp_path, out_path)
                    stats["created"] += 1
                    done = stats["created"] + stats["skipped"]
                    if done % 100 == 0 or done == stats["total"]:
                        print(f"[{done}/{stats['total']}] created={stats['created']} skipped={stats['skipped']} failed={stats['failed']}", flush=True)
                    return
            except Exception as exc:
                if attempt == MAX_RETRIES:
                    stats["failed"] += 1
                    print(f"FAILED {out_path.name} ({voice}): {exc}", file=sys.stderr, flush=True)
                else:
                    await asyncio.sleep(0.8 * attempt)


async def main():
    words = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    for gender in VOICES:
        (OUT_BASE / gender).mkdir(parents=True, exist_ok=True)

    tasks_spec = []
    for w in words:
        wid = w["id"]
        hanzi = (w.get("hanzi") or "").strip()
        ex_hanzi = (w.get("example_hanzi") or "").strip()
        for gender, voice in VOICES.items():
            if hanzi:
                tasks_spec.append((hanzi, voice, OUT_BASE / gender / f"{wid}.mp3"))
            if ex_hanzi:
                tasks_spec.append((ex_hanzi, voice, OUT_BASE / gender / f"{wid}_ex.mp3"))

    stats = {"total": len(tasks_spec), "created": 0, "skipped": 0, "failed": 0}
    print(f"Starting Edge TTS generation: {stats['total']} files (concurrency={CONCURRENCY})...", flush=True)
    sem = asyncio.Semaphore(CONCURRENCY)
    await asyncio.gather(*(synth_one(sem, t, v, p, stats) for t, v, p in tasks_spec))
    print(f"DONE! total={stats['total']} created={stats['created']} skipped={stats['skipped']} failed={stats['failed']}", flush=True)
    if stats["failed"] > 0:
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
