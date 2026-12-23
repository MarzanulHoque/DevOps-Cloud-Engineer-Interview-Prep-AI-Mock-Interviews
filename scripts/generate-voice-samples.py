import asyncio
from pathlib import Path
import edge_tts

OUT_DIR = Path(__file__).resolve().parent.parent / "app" / "audio" / "voice-samples"
TEXT = (
    "Wait — why do some teams ship updates ten times a day, while others panic over one Friday release? "
    "Picture a restaurant kitchen where chefs and waiters actually talk to each other instead of throwing tickets through a wall. "
    "That's DevOps! Simple, fast, and way less stressful."
)
VOICES = [
    "en-US-AriaNeural",
    "en-US-GuyNeural",
    "en-US-JennyNeural",
    "en-GB-SoniaNeural",
    "en-GB-RyanNeural",
    "en-IN-NeerjaExpressiveNeural",
    "en-IN-NeerjaNeural",
    "en-IN-PrabhatNeural",
]


async def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for voice in VOICES:
        target = OUT_DIR / f"{voice}.mp3"
        try:
            await edge_tts.Communicate(TEXT, voice, rate="+6%").save(str(target))
            print(f"OK  {voice} -> {target.name} ({target.stat().st_size // 1024} KB)")
        except Exception as exc:
            print(f"SKIP {voice} ({exc})")


if __name__ == "__main__":
    asyncio.run(main())
