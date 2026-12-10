import json
import os
import subprocess
import urllib.request
import urllib.error

VIDEO_PATH = "output/short.mp4"
STORY_PATH = "public/story.json"
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"


def upload_video() -> str:
    # 1. Try Litterbox (24h direct MP4 link, works from GitHub Actions IPs)
    try:
        out = subprocess.check_output(
            [
                "curl", "-fsS",
                "-A", UA,
                "-F", "reqtype=fileupload",
                "-F", "time=24h",
                "-F", f"fileToUpload=@{VIDEO_PATH}",
                "https://litterbox.catbox.moe/resources/internals/api.php",
            ],
            text=True,
        ).strip()
        if out.startswith("https://"):
            return out
    except Exception as e:
        print(f"Litterbox upload failed ({e}), trying uguu.se fallback...")

    # 2. Fallback: uguu.se (direct binary MP4 URL)
    raw = subprocess.check_output(
        [
            "curl", "-fsS",
            "-A", UA,
            "-F", f"files[]=@{VIDEO_PATH}",
            "https://uguu.se/upload",
        ],
        text=True,
    ).strip()
    data = json.loads(raw)
    url = data["files"][0]["url"]
    if not url.startswith("https://"):
        raise RuntimeError(f"Unexpected uguu.se response: {raw}")
    return url


def main():
    webhook_url = os.environ.get("MAKE_WEBHOOK_URL", "").strip()
    if not webhook_url:
        print("MAKE_WEBHOOK_URL is not set; skipping upload.")
        return
    if not os.path.exists(VIDEO_PATH):
        print(f"Video not found at {VIDEO_PATH}; skipping upload.")
        return

    with open(STORY_PATH, "r", encoding="utf-8") as f:
        story = json.load(f)

    direct_url = upload_video()
    print(f"Uploaded direct MP4: {direct_url}")

    payload = json.dumps({
        "video_url": direct_url,
        "title": story.get("title", "1930s History of Money #Shorts"),
        "description": story.get("description", ""),
        "tags": story.get("tags", ["history", "money", "1930s", "shorts"]),
        "topic": story.get("topic", ""),
    }).encode("utf-8")

    req = urllib.request.Request(
        webhook_url,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "User-Agent": UA,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            print(f"Make webhook response ({r.status}): {r.read().decode('utf-8', errors='ignore')}")
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors='ignore')
        raise RuntimeError(f"Make webhook HTTP {e.code}: {body}")


if __name__ == "__main__":
    main()
