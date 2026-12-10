#!/usr/bin/env python3
"""Upload output/short.mp4 to tmpfiles.org and record its link in public/story.json.

This step is optional. Any failure is printed and the script still exits 0,
so a bad upload can never break the daily render.
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
VIDEO = ROOT / "output" / "short.mp4"
STORY = ROOT / "public" / "story.json"
UPLOAD_URL = "https://tmpfiles.org/api/v1/upload"


def main() -> None:
    try:
        import requests

        if not VIDEO.exists():
            raise FileNotFoundError(f"{VIDEO} not found")

        with VIDEO.open("rb") as fh:
            res = requests.post(UPLOAD_URL, files={"file": (VIDEO.name, fh, "video/mp4")}, timeout=300)
        res.raise_for_status()
        payload = res.json()
        page_url = payload["data"]["url"]
        video_url = page_url.replace("tmpfiles.org/", "tmpfiles.org/dl/", 1)

        data = json.loads(STORY.read_text(encoding="utf-8"))
        data["video_url"] = video_url
        data["title"] = f"{data['title']} #Shorts"
        data.setdefault("description", "")
        data.setdefault("tags", [])
        STORY.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"video uploaded: {video_url}")
    except Exception as e:  # noqa: BLE001 - never fail the render
        print("Upload skipped:", e)


if __name__ == "__main__":
    main()
