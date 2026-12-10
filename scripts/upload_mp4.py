import json
import os
import urllib.request

def main():
    try:
        webhook_url = os.environ.get("MAKE_WEBHOOK_URL")
        if not webhook_url or not os.path.exists("output/short.mp4"):
            return

        boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
        with open("output/short.mp4", "rb") as f:
            file_data = f.read()

        body = (
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="file"; filename="short.mp4"\r\n'
            f"Content-Type: video/mp4\r\n\r\n"
        ).encode("utf-8") + file_data + f"\r\n--{boundary}--\r\n".encode("utf-8")

        req = urllib.request.Request(
            "https://tmpfiles.org/api/v1/upload",
            data=body,
            headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        )
        with urllib.request.urlopen(req, timeout=60) as resp:
            res = json.loads(resp.read().decode("utf-8"))

        raw_url = res["data"]["url"]
        dl_url = raw_url.replace("tmpfiles.org/", "tmpfiles.org/dl/")

        title = "1930s History of Money #Shorts"
        description = "#shorts #history #money #1930s"
        tags = ["history", "money", "1930s", "shorts"]
        if os.path.exists("public/story.json"):
            with open("public/story.json", "r", encoding="utf-8") as sf:
                meta = json.load(sf)
                title = f"{meta.get('title', '1930s History of Money')} #Shorts"[:100]
                description = meta.get("description", description)
                tags = meta.get("tags", tags)

        payload = json.dumps({
            "video_url": dl_url,
            "title": title,
            "description": description,
            "tags": tags,
        }).encode("utf-8")

        hook_req = urllib.request.Request(
            webhook_url,
            data=payload,
            headers={"Content-Type": "application/json"},
        )
        urllib.request.urlopen(hook_req, timeout=30)
    except Exception as e:
        print(f"Upload skipped/failed safely: {e}")

if __name__ == "__main__":
    main()

