#!/usr/bin/env python3
"""Generate one 40-second 1930s money-history Short.

Writes public/story.json and public/voice.mp3, then appends the topic to history.json.
Requires GEMINI_API_KEY in the environment.
"""
import asyncio
import json
import os
import pathlib
import re
import sys
import time

import edge_tts
from google import genai

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
HISTORY = ROOT / "history.json"
MODELS = ["gemini-3.5-flash-lite", "gemini-2.5-flash-lite", "gemini-3-flash"]
VOICE = "en-US-ChristopherNeural"
RATE = "+6%"
FPS = 30
TOTAL_SECONDS = 40
ATTEMPTS = 3
EXPRESSIONS = {"panicking", "scheming", "shocked", "smug", "broke"}

PROMPT = """You write 40-second, fast-paced animated YouTube Shorts about 1930s money history (Great Depression, bank runs, gold confiscation, dust bowl finance, quirky currency laws). Think Oversimplified / Sam O'Nella: punchy, funny, visual, and the scene changes every few seconds.

Topics already used (do NOT repeat or closely resemble any of these):
{used}

Return ONLY valid JSON with this exact shape:
{{
  "topic": "short topic name",
  "title": "SEO title under 60 characters (do NOT include #Shorts, it is added automatically)",
  "description": "2-3 sentence description that ends with #1930s #History #Money #Shorts",
  "tags": ["1930s", "history", "money", "great depression", "shorts"],
  "beats": [
    {{
      "start": 0,
      "end": 4,
      "narration": "Hook line spoken in about 4 seconds.",
      "expression": "shocked",
      "prop": "bank",
      "on_screen": "9,000 BANKS",
      "stamp": "MYTH BUSTED"
    }}
  ]
}}

Rules:
- Create 8 to 10 beats covering seconds 0 to {total_seconds} continuously (beat[0].start == 0, each beat.start == previous beat.end, last beat.end == {total_seconds}).
- Each beat is 3 to 4 seconds long (about 8 to 12 spoken words). Short, punchy sentences. The visual scene must change every few seconds.
- Keep total narration around 95 to 115 words so it fits cleanly inside {total_seconds} seconds at a brisk pace.
- Beat 0 must be a scroll-stopping hook (a shocking fact or question). The final beat must loop back to the hook so the Short feels like it restarts.
- expression MUST be one of: panicking, scheming, shocked, smug, broke. Use at least 4 different expressions, and never the same expression on two consecutive beats.
- prop MUST be exactly one of these keywords: bank, gold, jar, stock, law, cash. Use at least 4 different props, and never the same prop on two consecutive beats.
- on_screen must be 1 to 3 punchy uppercase words or numbers (e.g. "$20.67", "0% INTEREST", "ILLEGAL GOLD").
- Include "stamp" ONLY on beat 0 (e.g. "TRUE STORY", "1933 BAN", "MYTH BUSTED"); omit "stamp" on all other beats.
"""


def load_history() -> list[str]:
    if not HISTORY.exists():
        return []
    try:
        data = json.loads(HISTORY.read_text(encoding="utf-8"))
        if isinstance(data, list):
            return [str(x) for x in data]
    except Exception:
        pass
    return []


def save_history(items: list[str]) -> None:
    HISTORY.write_text(json.dumps(items, indent=2) + "\n", encoding="utf-8")


def extract_json(raw: str) -> dict:
    cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw.strip(), flags=re.IGNORECASE)
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start != -1 and end != -1:
        cleaned = cleaned[start : end + 1]
    return json.loads(cleaned)


def normalize_story(story: dict) -> dict:
    beats = story.get("beats") or []
    if not beats:
        raise ValueError("Story returned no beats")

    total = float(TOTAL_SECONDS)
    raw_span = max(1.0, float(beats[-1].get("end", total)))
    scale = total / raw_span

    cursor = 0.0
    fixed_beats = []
    for idx, b in enumerate(beats):
        dur = max(2.0, (float(b.get("end", cursor + 4)) - float(b.get("start", cursor))) * scale)
        end_t = total if idx == len(beats) - 1 else round(cursor + dur, 2)
        expr = str(b.get("expression", "shocked")).lower().strip()
        if expr not in EXPRESSIONS:
            expr = "shocked"
        beat_obj = {
            "start": round(cursor, 2),
            "end": end_t,
            "narration": str(b.get("narration", "")).strip(),
            "expression": expr,
            "prop": str(b.get("prop", "cash")).strip(),
            "on_screen": str(b.get("on_screen", "1930s")).strip().upper(),
        }
        if idx == 0 and b.get("stamp"):
            beat_obj["stamp"] = str(b["stamp"]).strip().upper()
        fixed_beats.append(beat_obj)
        cursor = end_t

    story["beats"] = fixed_beats
    story["durationInFrames"] = int(TOTAL_SECONDS * FPS)
    return story


def generate_story(client: genai.Client, used: list[str]) -> dict:
    used_text = "\n".join(f"- {t}" for t in used[-60:]) if used else "- None yet"
    prompt = PROMPT.format(used=used_text, total_seconds=TOTAL_SECONDS)

    last_err = None
    for _ in range(ATTEMPTS):
        for model_name in MODELS:
            try:
                resp = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                )
                story = extract_json(resp.text or "")
                return normalize_story(story)
            except Exception as exc:
                last_err = exc
                msg = str(exc)
                if "503" in msg or "429" in msg or "UNAVAILABLE" in msg or "NOT_FOUND" in msg:
                    time.sleep(5)
                    continue
                time.sleep(2)
    raise RuntimeError(f"Failed to generate story after retries: {last_err}")


async def synthesize_voice(text: str, out_path: pathlib.Path) -> None:
    communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
    await communicate.save(str(out_path))


def main() -> None:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        print("GEMINI_API_KEY is missing", file=sys.stderr)
        sys.exit(1)

    PUBLIC.mkdir(parents=True, exist_ok=True)
    used = load_history()
    client = genai.Client(api_key=api_key)

    story = generate_story(client, used)
    full_narration = " ".join(b["narration"] for b in story["beats"]).strip()

    voice_path = PUBLIC / "voice.mp3"
    asyncio.run(synthesize_voice(full_narration, voice_path))

    story_path = PUBLIC / "story.json"
    story_path.write_text(json.dumps(story, indent=2) + "\n", encoding="utf-8")

    topic = str(story.get("topic", "")).strip()
    if topic and topic not in used:
        used.append(topic)
        save_history(used)

    print(f"Generated topic: {topic} ({len(story['beats'])} beats)")


if __name__ == "__main__":
    main()
