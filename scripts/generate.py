import asyncio
import json
import os
import random
import re
import subprocess
import time
import urllib.parse
import urllib.request

import edge_tts
from google import genai
from google.genai import types

HISTORY_PATH = "history.json"
STORY_PATH = "public/story.json"
VOICE = "en-US-ChristopherNeural"
RATE = "+18%"
FPS = 30
NUM_BEATS = 8
MODELS = ["gemini-3.5-flash-lite", "gemini-3-flash"]

STYLE_PREFIX = (
    "1930s vintage rubber hose cartoon animation frame, Fleischer Studios Cuphead style, "
    "hand-drawn black ink outlines on warm aged cream paper (#F3E8D2), pie-cut eyes, "
    "expressive rubbery limbs, subtle crimson red (#B81D13) accents, vintage halftone shading, "
    "no text, no words, no letters, no watermarks, vertical 9:16 composition, "
)

TOPIC_POOL = [
    "Executive Order 6102: How FDR made owning gold illegal in 1933",
    "Tenino Wooden Nickels: The town that printed money on spruce wood in 1931",
    "The 4-Day National Bank Holiday of March 1933 when every bank locked its doors",
    "Worgl Stamp Scrip: The shrinking money experiment that wiped out unemployment in 1932",
    "Why the US Government confiscated all private silver in 1934",
    "Depression Scrip: How American cities printed fake money that expired every week",
    "Black Tuesday Margin Calls: How 10% down payments bankrupted millionaires overnight",
    "The 1933 Glass-Steagall Act that split Wall Street banks in two",
    "Why people buried cash in Mason jars and lost millions to termites in the 1930s",
    "The 1935 Social Security Number trick that Americans thought was a government tattoo",
    "How Al Capone's soup kitchens fed Chicago while banks collapsed in 1931",
    "The 1933 Gold Clause Cases: How Congress cancelled gold debts with one vote",
    "Why the US stopped minting $20 Saint-Gaudens gold coins in 1933",
    "The 1934 Gold Reserve Act that devalued the US dollar by 41% overnight",
    "How FDR's first Fireside Chat stopped a nationwide bank panic in 60 seconds",
    "Company Scrip Towns: Why 1930s coal miners were paid in fake store tokens",
    "The 1930 Smoot-Hawley Tariff that accidentally crushed global trade",
    "How Switzerland invented secret numbered bank accounts in 1934",
    "The Bonus Army of 1932: 43,000 veterans marching on Washington for promised cash",
    "Why pennies and nickels became worth more than paper checks in 1933",
    "The 1933 Agricultural Adjustment Act that paid farmers to destroy crops",
    "How gangster John Dillinger became a folk hero by burning bank mortgage records",
    "The 1934 SEC creation: How Wall Street's biggest insider trader became its first cop",
    "Why Britain abandoned the Gold Standard in 1931 and shocked the world",
    "The 1933 FDIC creation: How a $2,500 guarantee saved the American banking system",
]


def load_history() -> list[str]:
    if not os.path.exists(HISTORY_PATH):
        return []
    try:
        with open(HISTORY_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, list) else data.get("used_topics", [])
    except Exception:
        return []


def save_history(used: list[str]) -> None:
    with open(HISTORY_PATH, "w", encoding="utf-8") as f:
        json.dump(used[-200:], f, indent=2)


def get_client() -> genai.Client:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is missing!")
    return genai.Client(api_key=api_key)


def invent_new_topic(client: genai.Client, used: list[str]) -> str:
    """Pool exhausted: ask Gemini for a brand-new 1930s money topic."""
    avoid = "\n".join(f"- {t}" for t in used[-60:]) or "None"
    prompt = (
        "Suggest ONE specific, surprising 1930s money / Great Depression history topic for a "
        "40-second YouTube Short. It must NOT resemble any of these:\n"
        f"{avoid}\n\nReturn only the topic as one plain sentence, no quotes."
    )
    for model_name in MODELS:
        try:
            resp = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(temperature=1.0),
            )
            topic = (resp.text or "").strip().strip('"').splitlines()[0].strip()
            if topic and topic.lower() not in {u.lower() for u in used}:
                return topic
        except Exception as e:
            print(f"Topic model {model_name} failed: {e}")
    raise RuntimeError("Could not invent a fresh topic and the topic pool is exhausted")


def pick_fresh_topic(client: genai.Client, used: list[str]) -> str:
    used_lower = {u.lower() for u in used}
    unused = [t for t in TOPIC_POOL if t.lower() not in used_lower]
    if unused:
        return random.choice(unused)
    return invent_new_topic(client, used)


def generate_story_json(client: genai.Client, topic: str, used: list[str]) -> dict:
    avoid_list = "\n".join(f"- {t}" for t in used[-15:]) or "None"

    prompt = f"""Write a viral, fast-paced 40-second YouTube Short script about this EXACT 1930s money history topic:
TOPIC: {topic}

Do NOT write about any of these previously covered topics:
{avoid_list}

Return ONLY valid JSON (no markdown fences) matching this exact schema:
{{
  "topic": "{topic}",
  "title": "Punchy curiosity title under 55 chars #Shorts",
  "description": "2-sentence curiosity hook about this specific 1930s money event. #Shorts #1930sHistory #HistoryOfMoney",
  "tags": ["1930s history", "history of money", "great depression", "financial history", "shorts"],
  "beats": [
    {{
      "narration": "Short punchy spoken sentence (10-14 words max).",
      "stamp": "2-3 WORD STAMP",
      "imagePrompt": "bowler-hatted 1930s banker sweating nervously beside giant gold bars and a locked bank vault"
    }}
  ]
}}

Rules:
- Create exactly {NUM_BEATS} beats. Each beat narration MUST be 10 to 14 words so it reads briskly in ~4.5 seconds.
- Beat 1 must be a shocking 3-second hook with specific numbers or dates from 1930-1939.
- Beat {NUM_BEATS} must end with a sharp twist or takeaway.
- "imagePrompt" must describe a vivid 1930s rubber-hose cartoon action scene with bowler-hat characters, coins, banks, scrolls, or vaults. Do NOT include any text or words inside imagePrompt.
"""

    last_err = None
    for model_name in MODELS:
        try:
            resp = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=1.0,
                    response_mime_type="application/json",
                ),
            )
            text = (resp.text or "").strip()
            text = re.sub(r"^```json\s*|\s*```$", "", text)
            data = json.loads(text)
            beats = data.get("beats") or []
            if len(beats) >= 6 and all(str(b.get("narration", "")).strip() for b in beats):
                data["beats"] = beats[:NUM_BEATS]
                return data
            print(f"Model {model_name} returned {len(beats)} usable beats; trying next model")
        except Exception as e:
            last_err = e
            print(f"Model {model_name} failed: {e}")
            time.sleep(3)

    raise RuntimeError(f"All Gemini models failed: {last_err}")


def make_placeholder_scene(out_path: str) -> bool:
    """Last-resort cream placeholder so one dead image never breaks the build."""
    try:
        subprocess.run(
            [
                "ffmpeg", "-y", "-f", "lavfi", "-i", "color=c=0xF3E8D2:s=768x1344",
                "-frames:v", "1", out_path,
            ],
            check=True,
            capture_output=True,
        )
        return os.path.exists(out_path)
    except Exception as e:
        print(f"Placeholder generation failed: {e}")
        return False


def download_rubber_hose_scene(image_prompt: str, out_path: str, seed: int) -> None:
    full_prompt = STYLE_PREFIX + image_prompt
    encoded = urllib.parse.quote(full_prompt)
    url = f"https://image.pollinations.ai/prompt/{encoded}?width=768&height=1344&nologo=true&seed={seed}&model=flux"

    for attempt in range(4):
        try:
            req = urllib.request.Request(
                url,
                headers={"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"},
            )
            with urllib.request.urlopen(req, timeout=90) as resp:
                img_bytes = resp.read()
                if len(img_bytes) > 10_000:
                    with open(out_path, "wb") as f:
                        f.write(img_bytes)
                    print(f"Downloaded {out_path} ({len(img_bytes) // 1024} KB)")
                    return
                print(f"Scene image attempt {attempt + 1}: response too small")
        except Exception as e:
            print(f"Scene image attempt {attempt + 1} failed for {out_path}: {e}")
        time.sleep(4 * (attempt + 1))

    # Fallback 1: copy any scene that already downloaded
    for prev in range(NUM_BEATS):
        candidate = f"public/scene_{prev}.png"
        if candidate != out_path and os.path.exists(candidate):
            with open(candidate, "rb") as src, open(out_path, "wb") as dst:
                dst.write(src.read())
            print(f"Used fallback copy {candidate} -> {out_path}")
            return

    # Fallback 2: plain vintage-paper placeholder
    if make_placeholder_scene(out_path):
        print(f"Used paper placeholder for {out_path}")
        return
    raise RuntimeError(f"Could not generate image for {out_path}")


async def synth_beat_audio(text: str, out_path: str) -> None:
    comm = edge_tts.Communicate(text, VOICE, rate=RATE)
    await comm.save(out_path)


def get_audio_duration(path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        text=True,
    ).strip()
    return float(out)


async def build_assets(beats: list[dict]) -> int:
    os.makedirs("public", exist_ok=True)
    for fn in os.listdir("public"):
        if (fn.startswith("beat_") and fn.endswith(".mp3")) or (
            fn.startswith("scene_") and fn.endswith(".png")
        ):
            os.remove(os.path.join("public", fn))

    base_seed = random.randint(1000, 999999)
    total_frames = 0
    for idx, beat in enumerate(beats):
        mp3_path = f"public/beat_{idx}.mp3"
        img_path = f"public/scene_{idx}.png"

        await synth_beat_audio(beat["narration"], mp3_path)
        dur_sec = get_audio_duration(mp3_path)
        frames = max(45, int(round(dur_sec * FPS)) + 3)

        download_rubber_hose_scene(beat.get("imagePrompt", ""), img_path, base_seed + idx)

        beat["audioFile"] = f"beat_{idx}.mp3"
        beat["imageFile"] = f"scene_{idx}.png"
        beat["durationFrames"] = frames
        beat["startFrame"] = total_frames
        total_frames += frames

    return total_frames


def main():
    used = load_history()
    client = get_client()
    topic = pick_fresh_topic(client, used)
    print(f"Selected fresh topic: {topic}")

    story = generate_story_json(client, topic, used)
    story["topic"] = topic
    total_frames = asyncio.run(build_assets(story["beats"]))
    story["fps"] = FPS
    story["totalFrames"] = total_frames

    with open(STORY_PATH, "w", encoding="utf-8") as f:
        json.dump(story, f, indent=2, ensure_ascii=False)

    used.append(topic)
    save_history(used)
    print(f"Saved {len(story['beats'])} rubber-hose scenes ({total_frames} frames) to {STORY_PATH}")


if __name__ == "__main__":
    main()
