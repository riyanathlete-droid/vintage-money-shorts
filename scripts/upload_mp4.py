"""Upload output/short.mp4 to catbox.moe and send the direct link + metadata to Make.

Never raises: any failure is printed and the script exits 0 so renders are never broken.
"""
import json
import os
import subprocess
import sys
import urllib.request
import urllib.error

VIDEO_PATH = "output/short.mp4"
STORY_PATH = "public/story.json"
CATBOX_API = "https://catbox.moe/user/api.php"
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"


def upload_to_catbox(path: str) -> str:
    # Catbox returns the direct file URL as plain text, e.g. https://files.catbox.moe/abc123.mp4
    out = subprocess.check_output(
        [
            "curl", "-fsS",
            "-A", UA,
            "--form-string", "reqtype=fileupload",
            "-F", f"fileToUpload=@{path}",
            CATBOX_API,
        ],
        text=True,
        timeout=300,
    ).strip()
    if not out.startswith("https://"):
        raise RuntimeError(f"Catbox returned unexpected response: {out[:200]}")
    return out


def main() -> int:
    try:
        webhook_url = os.environ.get("MAKE_WEBHOOK_URL", "").strip()
        if not webhook_url:
            print("MAKE_WEBHOOK_URL is not set; skipping upload.")
            return 0
        if not os.path.exists(VIDEO_PATH):
            print(f"Video not found at {VIDEO_PATH}; skipping upload.")
            return 0

        with open(STORY_PATH, "r", encoding="utf-8") as f:
            story = json.load(f)

        video_url = upload_to_catbox(VIDEO_PATH)
        print(f"Uploaded to catbox: {video_url}")

        payload = json.dumps({
            "video_url": video_url,
            "title": f"{story.get('title', '1930s History of Money')} #Shorts",
            "description": story.get("description", ""),
            "tags": story.get("tags", ["history", "money", "1930s", "shorts"]),
            "topic": story.get("topic", ""),
        }).encode("utf-8")

        req = urllib.request.Request(
            webhook_url,
            data=payload,
            headers={"Content-Type": "application/json", "User-Agent": UA},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=60) as r:
            print(f"Make webhook response ({r.status}): {r.read().decode('utf-8', errors='ignore')}")
    except Exception as exc:  # noqa: BLE001 - must never crash the render
        print(f"upload_mp4 skipped: {exc}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
