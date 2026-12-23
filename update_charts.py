"""Reads YouTube's own numbers for the Fellowship charts and writes them to one file.

Run: YOUTUBE_API_KEY=... python update_charts.py charts-data.json
It uses about 55 of the 10,000 free units a day. The rules of the YouTube API (developers.google.com/youtube/terms/developer-policies)
decide what this script may do, so keep it like this:
- show YouTube's numbers as they are: no totals over several makers, no growth scores
- replace the numbers at least every 30 days and don't keep old ones, so don't commit the file to the main branch
- no scraping: without a key there are no charts"""
import datetime, json, os, pathlib, sys, time, urllib.error, urllib.parse, urllib.request

MAKERS = pathlib.Path(__file__).parent / "charts" / "makers.json"
PLAYLIST = "PLZc0aQXOYoTE"
KEY = os.environ.get("YOUTUBE_API_KEY", "").strip()


def api(what, **q):
    req = urllib.request.Request(f"https://www.googleapis.com/youtube/v3/{what}?" + urllib.parse.urlencode(q), headers={"X-goog-api-key": KEY})
    for wait in (0, 3, 10):
        time.sleep(wait)
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            error = f"YouTube answered {e.code} for {what}"
            if e.code < 500:
                break
        except (urllib.error.URLError, TimeoutError):
            error = f"no answer for {what}"
    raise SystemExit(error)


def read(makers):
    ids, page = {}, ""
    while page is not None:
        d = api("playlistItems", part="snippet", playlistId=PLAYLIST, maxResults=50, pageToken=page)
        for i in d["items"]:
            ids[i["snippet"]["resourceId"]["videoId"]] = 1
        page = d.get("nextPageToken")
    want, videos, channels = list(ids), [], []
    for i in range(0, len(want), 50):
        for v in api("videos", part="snippet,statistics,status", id=",".join(want[i:i + 50]))["items"]:
            if not v["status"].get("embeddable", True):
                # our player stops for good at such a video, so it has to leave the playlist
                print("::warning title=Blocked on other sites::https://youtu.be/" + v["id"], " ".join(v["snippet"]["title"].split()), "by", " ".join(v["snippet"]["channelTitle"].split()))
            if v["snippet"]["channelId"] in makers and "viewCount" in v["statistics"]:
                videos.append(dict(id=v["id"], title=v["snippet"]["title"], channel=v["snippet"]["channelId"], views=int(v["statistics"]["viewCount"])))
    for i in range(0, len(makers), 50):
        for c in api("channels", part="statistics", id=",".join(list(makers)[i:i + 50]), maxResults=50)["items"]:
            s = c["statistics"]
            channels.append(dict(id=c["id"], subscribers=None if s.get("hiddenSubscriberCount") else int(s.get("subscriberCount", 0)), views=int(s.get("viewCount", 0))))
    return videos, channels


def main(out):
    if not KEY:
        raise SystemExit("There is no YOUTUBE_API_KEY, so there are no charts. MAINTAINING.md tells you how to get one.")
    makers = {m["channel"]: m for m in json.loads(MAKERS.read_text("utf-8"))}
    videos, channels = read(makers)
    if not videos:
        raise SystemExit("YouTube gave no videos, so the old charts stay.")
    videos.sort(key=lambda v: (-v["views"], v["id"]))
    channels.sort(key=lambda c: (-(c["subscribers"] or 0), c["id"]))
    now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")
    pathlib.Path(out).write_text(json.dumps(dict(updated=now, videos=videos, channels=channels), ensure_ascii=False), "utf-8", newline="\n")
    print(len(videos), "videos and", len(channels), "channels")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "charts-data.json")
