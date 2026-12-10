import json
import os
import subprocess
import urllib.request
import urllib.error

VIDEO_PATH = "output/short.mp4"
STORY_PATH = "public/story.json"
REPO = os.environ.get("GITHUB_REPOSITORY", "riyanathlete-droid/vintage-money-shorts")
TAG = "latest"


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

    # Create 'latest' release if it doesn't exist yet, then overwrite short.mp4
    subprocess.run(
        ["gh", "release", "create", TAG, "--title", "Latest Short", "--notes", "Automated Short"],
        check=False,
    )
    subprocess.check_call(
        ["gh", "release", "upload", TAG, VIDEO_PATH, "--clobber"]
    )

    direct_url = f"https://github.com/{REPO}/releases/download/{TAG}/short.mp4"
    print(f"Published direct MP4 URL: {direct_url}")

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
            "User-Agent": "Mozilla/5.0",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            print(f"Make webhook response ({r.status}): {r.read().decode('utf-8', errors='ignore')}")
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="ignore")
        raise RuntimeError(f"Make webhook HTTP {e.code}: {body}")


if __name__ == "__main__":
    main()
