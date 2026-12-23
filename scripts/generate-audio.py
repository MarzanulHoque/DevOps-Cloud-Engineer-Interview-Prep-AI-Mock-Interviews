"""Generate expressive neural MP3 reel narration clips using edge-tts.

Usage:
  python scripts/generate-audio.py
  python scripts/generate-audio.py --voice en-US-AriaNeural --rate +5%
  python scripts/generate-audio.py --force
"""

from __future__ import annotations

import argparse
import asyncio
import json
import re
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
SRC_PATH = ROOT / "scripts" / "data-src" / "reels-starter.json"
AUDIO_DIR = ROOT / "app" / "audio"
MANIFEST_PATH = ROOT / "app" / "data" / "audio-reels.json"


def clean_for_speech(text: str) -> str:
    """Strip Markdown formatting characters so TTS speaks naturally."""
    cleaned = text.replace("**", "").replace("`", "")
    cleaned = re.sub(r"(?<!\w)\*|\*(?!\w)", "", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


async def generate_one(
    item: dict,
    voice_override: str | None,
    rate_override: str | None,
    force: bool,
) -> dict:
    item_id = item["id"]
    voice = voice_override or "en-US-GuyNeural"
    rate = rate_override or item.get("rate") or "+6%"
    out_file = AUDIO_DIR / f"{item_id}.mp3"

    if force or not out_file.exists() or out_file.stat().st_size == 0:
        spoken_text = clean_for_speech(item["script"])
        last_err = None
        for attempt in range(1, 4):
            try:
                communicate = edge_tts.Communicate(
                    text=spoken_text,
                    voice=voice,
                    rate=rate,
                )
                await communicate.save(str(out_file))
                if out_file.exists() and out_file.stat().st_size > 0:
                    last_err = None
                    break
            except Exception as exc:
                last_err = exc
                print(f"  RETRY {item_id} (attempt {attempt}): {exc}")
                await asyncio.sleep(1.5 * attempt)
        if last_err is not None:
            raise last_err
        print(f"  OK  {item_id} -> {out_file.relative_to(ROOT)} ({out_file.stat().st_size // 1024} KB)")
    else:
        print(f"  SKIP {item_id} (already exists; use --force to regenerate)")

    words = len(item["script"].split())
    est_seconds = max(10, round(words / 2.65))

    return {
        "id": item_id,
        "audioUrl": f"./audio/{item_id}.mp3",
        "voice": voice,
        "rate": rate,
        "estimatedSeconds": est_seconds,
        "sizeBytes": out_file.stat().st_size,
        "hook": item["hook"],
        "analogy": item["analogy"],
        "example": item["example"],
        "takeaway": item["takeaway"],
        "script": item["script"],
    }


async def main() -> None:
    parser = argparse.ArgumentParser(description="Generate MP3 reel clips with edge-tts")
    parser.add_argument(
        "--src",
        nargs="+",
        default=None,
        help="One or more source reel JSON paths (defaults to all scripts/data-src/reels-*.json)",
    )
    parser.add_argument("--voice", default=None, help="Override edge-tts voice name")
    parser.add_argument("--rate", default=None, help="Override speech rate (e.g. +5%%, +0%%)")
    parser.add_argument("--concurrency", type=int, default=3, help="Max concurrent TTS requests (default: 3)")
    parser.add_argument("--force", action="store_true", help="Regenerate existing MP3 files")
    args = parser.parse_args()

    if args.src:
        src_files = [Path(p) for p in args.src]
    else:
        src_files = sorted((ROOT / "scripts" / "data-src").glob("reels-*.json"))

    items: list[dict] = []
    seen_ids: set[str] = set()
    for src_path in src_files:
        batch = json.loads(src_path.read_text(encoding="utf-8"))
        for entry in batch:
            if entry["id"] in seen_ids:
                raise ValueError(f"Duplicate reel id '{entry['id']}' in {src_path}")
            seen_ids.add(entry["id"])
            items.append(entry)

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(max(1, args.concurrency))

    async def run_item(item: dict) -> dict:
        async with sem:
            return await generate_one(item, args.voice, args.rate, args.force)

    print(f"Generating/syncing {len(items)} expressive reel audio clips from {len(src_files)} source file(s) (concurrency={args.concurrency})...")
    results = await asyncio.gather(*(run_item(item) for item in items))
    reels: dict[str, dict] = {entry["id"]: entry for entry in results}

    manifest = {
        "version": 1,
        "engine": "edge-tts",
        "count": len(reels),
        "reels": reels,
    }
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote manifest: {MANIFEST_PATH.relative_to(ROOT)} ({len(reels)} clips)")


if __name__ == "__main__":
    asyncio.run(main())
