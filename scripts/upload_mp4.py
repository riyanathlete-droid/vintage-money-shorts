"""Upload output/short.mp4 to tmpfiles.org and send the link + metadata to Make.

Never raises: any failure is printed and the script exits 0 so renders are never broken.
"""
import json
import os
import sys

import requests

MP4_PATH = "output/short.mp4"
STORY_PATH = "public/story.json"
TMPFILES_API = "https://tmpfiles.org/api/v1/upload"


def main() -> int:
    try:
        with open(STORY_PATH, encoding="utf-8") as f:
            data = json.load(f)

        with open(MP4_PATH, "rb") as f:
            resp = requests.post(TMPFILES_API, files={"file": ("short.mp4", f, "video/mp4")}, timeout=120)
        resp.raise_for_status()
        raw_url = resp.json()["data"]["url"]  # e.g. https://tmpfiles.org/12345/short.mp4
        mp4_url = raw_url.replace("https://tmpfiles.org/", "https://tmpfiles.org/dl/", 1)

        payload = {
            "video_url": mp4_url,
            "title": f"{data['title']} #Shorts",
            "description": data.get("description", ""),
            "tags": data.get("tags", []),
        }

        webhook = os.environ["MAKE_WEBHOOK_URL"]
        hook = requests.post(webhook, json=payload, timeout=60)
        hook.raise_for_status()
        print(f"Sent to Make: {mp4_url}")
    except Exception as exc:  # noqa: BLE001 - must never crash the render
        print(f"upload_mp4 skipped: {exc}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
