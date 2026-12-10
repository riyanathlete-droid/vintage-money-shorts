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

PROMPT = """You write 40-second YouTube Shorts about 1930s finance and history, in a 1930s rubber-hose paper-cutout style.

Topics already used (do NOT repeat or closely resemble any of these): {used}

Return ONLY JSON with this shape:
{{
  "topic": "short topic name",
  "title": "SEO title under 70 characters that ends with #Shorts",
  "description": "2-3 sentence description that ends with #Shorts",
  "tags": ["tag one", "tag two"],
  "pinned_comment": "one-line debate-bait question",
  "beats": [
    {{"start": 0, "end": 2, "narration": "...", "expression": "panicking|scheming|shocked|smug|broke", "prop": "...", "on_screen": "EXACT NUMBER OR SHORT LABEL", "stamp": "red stamp text on beat 1 only, otherwise empty string"}}
  ]
}}

Rules:
- Exactly 5 beats. Start and end times are contiguous. Beat 1 runs 0 to 2 seconds. Beat 5 ends at 40.
- Beat 1 is a 2-second False-Belief Flip hook: it states a belief the viewer holds and flips it. Beat 1 must have a non-empty stamp.
- Use exact numbers in on_screen where possible.
- The narration of beat 5 must end mid-thought, on a word that grammatically flows into the first word of beat 1's narration, so the video loops. Do not end beat 5 with a period, question mark, or exclamation mark.
- Do not write any subscribe, follow, or outro line.
- Do not name real living or historical public figures. Say "the president" or "the government" instead.
- Total narration should read in about 40 seconds.
"""


def load_history() -> list[str]:
    if HISTORY.exists():
        return json.loads(HISTORY.read_text(encoding="utf-8"))
    return []


def validate(story: dict, used: list[str]) -> dict:
    beats = story.get("beats", [])
    if len(beats) != 5:
        raise ValueError(f"expected 5 beats, got {len(beats)}")
    if beats[0]["start"] != 0 or beats[0]["end"] != 2:
        raise ValueError("beat 1 must run 0 to 2 seconds")
    if not str(beats[0].get("stamp", "")).strip():
        raise ValueError("beat 1 needs a red stamp")
    if beats[-1]["end"] != TOTAL_SECONDS:
        raise ValueError("beat 5 must end at 40 seconds")
    for a, b in zip(beats, beats[1:]):
        if a["end"] != b["start"]:
            raise ValueError("beats must be contiguous")
    for beat in beats:
        if beat["expression"] not in EXPRESSIONS:
            raise ValueError(f"unknown expression: {beat['expression']}")
    last = beats[-1]["narration"].strip()
    if last[-1:] in {".", "!", "?"}:
        raise ValueError("beat 5 must end mid-thought, without terminal punctuation")
    if re.search(r"subscribe|follow|outro", " ".join(b["narration"] for b in beats), re.I):
        raise ValueError("found a subscribe/follow/outro line")
    if story.get("topic", "").strip().lower() in {t.lower() for t in used}:
        raise ValueError("topic repeats one already in history.json")
    return story


def generate_story(client: genai.Client, used: list[str]) -> dict:
    prompt = PROMPT.format(used=", ".join(used) if used else "none")
    last_error = None
    for attempt in range(1, ATTEMPTS + 1):
        response = client.models.generate_content(
            model=MODEL,
            contents=prompt,
            config={"response_mime_type": "application/json"},
        )
        try:
            return validate(json.loads(response.text), used)
        except (ValueError, KeyError, TypeError, json.JSONDecodeError) as error:
            last_error = error
            print(f"attempt {attempt} rejected: {error}", file=sys.stderr)
    raise SystemExit(f"could not generate a valid story: {last_error}")


async def make_voice(story: dict) -> None:
    full_text = " ".join(beat["narration"] for beat in story["beats"])
    await edge_tts.Communicate(full_text, VOICE, rate=RATE).save(str(PUBLIC / "voice.mp3"))


def write_story_json(story: dict) -> None:
    beats = []
    for beat in story["beats"]:
        entry = {
            "start": beat["start"],
            "end": beat["end"],
            "narration": beat["narration"],
            "expression": beat["expression"],
            "prop": beat["prop"],
            "on_screen": beat["on_screen"],
        }
        if str(beat.get("stamp", "")).strip():
            entry["stamp"] = beat["stamp"]
        beats.append(entry)
    out = {
        "title": story["title"],
        "description": story["description"],
        "tags": story["tags"],
        "pinned_comment": story["pinned_comment"],
        "topic": story["topic"],
        "fps": FPS,
        "durationInFrames": TOTAL_SECONDS * FPS,
        "beats": beats,
    }
    (PUBLIC / "story.json").write_text(json.dumps(out, indent=2, ensure_ascii=False), encoding="utf-8")


def main() -> None:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise SystemExit("GEMINI_API_KEY is not set")
    PUBLIC.mkdir(exist_ok=True)
    used = load_history()
    client = genai.Client(api_key=api_key)
    story = generate_story(client, used)
    write_story_json(story)
    asyncio.run(make_voice(story))
    HISTORY.write_text(json.dumps(used + [story["topic"]], indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"generated: {story['topic']}")


if __name__ == "__main__":
    main()
