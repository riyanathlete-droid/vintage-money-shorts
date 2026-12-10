import json
import os
import subprocess
import urllib.request
import urllib.error

VIDEO_PATH = "output/short.mp4"
STORY_PATH = "public/story.json"
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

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

    # 1. Upload MP4 to tmpfiles.org using curl with a browser User-Agent
    curl_cmd = [
        "curl", "-fsS",
        "-A", UA,
        "-F", f"file=@{VIDEO_PATH}",
        "https://tmpfiles.org/api/v1/upload",
    ]
    raw = subprocess.check_output(curl_cmd, text=True)
    resp = json.loads(raw)
    page_url = resp["data"]["url"]
    direct_url = page_url.replace("https://tmpfiles.org/", "https://tmpfiles.org/dl/", 1)
    print(f"Uploaded temp file: {direct_url}")

    # 2. POST metadata + direct download URL to Make webhook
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
        body = e.read().decode("utf-8", errors="ignore")
        raise RuntimeError(f"Make webhook HTTP {e.code}: {body}")

if __name__ == "__main__":
    main()
