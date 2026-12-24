#!/usr/bin/env python3
"""Bundles source text the app can show offline, and records which pages allow framing.

Only openly licensed text is copied: Stack Exchange posts (CC BY-SA) and Wikipedia
articles (CC BY-SA 4.0), each with its authors and licence. Everything is reduced to
plain text blocks, so no HTML from the web ever reaches the app.

    python3 scripts/fetch-sources.py
"""
import gzip
import json
import pathlib
import re
import subprocess
import tempfile
import time
import sys
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
AGENT = "NimboStudyApp/1.0"
QUESTION_LIMIT, ANSWER_LIMIT, WIKI_LIMIT = 2200, 6500, 9000


def get_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": AGENT, "Accept-Encoding": "gzip"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                data = r.read()
                if r.headers.get("Content-Encoding") == "gzip":
                    data = gzip.decompress(data)
            return json.loads(data)
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == 3:
                raise
            time.sleep(min(90, int(e.headers.get("Retry-After") or 20 * (attempt + 1))))


def sources() -> list:
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["npx", "tsc", "src/content/index.ts", "--outDir", tmp, "--module", "commonjs",
                        "--target", "es2020", "--skipLibCheck", "--ignoreConfig"], cwd=ROOT, check=True, capture_output=True)
        js = f"const{{UNITS}}=require('{tmp}/content/index.js');console.log(JSON.stringify(UNITS.flatMap(u=>u.res)))"
        out = subprocess.run(["node", "-e", js], check=True, capture_output=True, text=True).stdout
    return list({r["u"]: r for r in json.loads(out)}.values())


def clean(text: str) -> str:
    """Stops plain text from being read as the app's own **bold** / `code` markers."""
    return text.replace("`", "’").replace("**", "∗∗")


class Blocks(HTMLParser):
    """Turns a post's HTML into [type, text] blocks: p, h, li, quote, code."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out, self.buf, self.kind, self.pre, self.quote, self.tick = [], [], "p", False, 0, False

    def flush(self, kind="p"):
        raw = "".join(self.buf)
        text = raw.strip("\n") if self.kind == "code" else re.sub(r"\s+", " ", raw).strip()
        if text.strip():
            k = "quote" if self.quote and self.kind == "p" else self.kind
            self.out.append([k, text])
        self.buf, self.kind = [], kind

    def handle_starttag(self, tag, attrs):
        if tag == "pre":
            self.flush("code")
            self.pre = True
        elif tag == "code" and not self.pre:
            self.buf.append("`")
            self.tick = True
        elif tag in ("p", "tr"):
            if not (self.kind == "li" and not "".join(self.buf).strip()):
                self.flush("p")
        elif tag == "li":
            self.flush("li")
        elif re.fullmatch(r"h[1-6]", tag):
            self.flush("h")
        elif tag == "blockquote":
            self.flush()
            self.quote += 1
        elif tag == "br":
            self.buf.append("\n" if self.pre else " ")
        elif tag in ("td", "th") and self.buf:
            self.buf.append(" · ")

    def handle_endtag(self, tag):
        if tag == "pre":
            self.flush()
            self.pre = False
        elif tag == "code" and self.tick:
            self.buf.append("`")
            self.tick = False
        elif tag in ("p", "li", "tr") or re.fullmatch(r"h[1-6]", tag):
            self.flush()
        elif tag == "blockquote":
            self.flush()
            self.quote -= 1

    def handle_data(self, data):
        self.buf.append(data if self.pre else clean(data))


def blocks(html: str, limit: int):
    p = Blocks()
    p.feed(html)
    p.flush()
    return cap(p.out, limit)


def cap(items: list, limit: int):
    out, used = [], 0
    for kind, text in items:
        if used + len(text) > limit and out:
            return out, True
        out.append([kind, text])
        used += len(text)
    return out, False


def stack(url: str) -> dict:
    host = urllib.parse.urlparse(url).netloc
    site = "stackoverflow" if host == "stackoverflow.com" else host.split(".")[0]
    qid = url.rstrip("/").split("/")[-1]
    api = "https://api.stackexchange.com/2.3/questions"
    q = get_json(f"{api}/{qid}?site={site}&filter=withbody")["items"][0]
    answers = get_json(f"{api}/{qid}/answers?site={site}&filter=withbody&sort=votes&order=desc&pagesize=1")
    time.sleep(max(0.3, answers.get("backoff", 0)))
    qb, qcut = blocks(q["body"], QUESTION_LIMIT)
    art = {
        "lang": "EN",
        "title": clean(unescape(q["title"])),
        "parts": [{"head": "La question", "by": unescape(q["owner"].get("display_name", "anonyme")), "blocks": qb, "cut": qcut}],
        "license": q.get("content_license", "CC BY-SA"),
        "credit": "Stack Exchange",
    }
    if answers["items"]:
        a = answers["items"][0]
        ab, acut = blocks(a["body"], ANSWER_LIMIT)
        art["parts"].append({"head": f"La réponse la mieux notée ({a['score']} votes)", "by": unescape(a["owner"].get("display_name", "anonyme")), "blocks": ab, "cut": acut})
    return art


def unescape(s: str) -> str:
    import html
    return html.unescape(s)


SKIP = {"notes et références", "références", "voir aussi", "liens externes", "bibliographie", "articles connexes",
        "annexes", "notes", "références et notes", "references", "external links", "see also", "further reading"}


def wiki(url: str) -> dict:
    u = urllib.parse.urlparse(url)
    title = urllib.parse.unquote(u.path.split("/wiki/", 1)[1])
    query = urllib.parse.urlencode({"action": "query", "prop": "extracts", "explaintext": 1, "exsectionformat": "wiki",
                                    "redirects": 1, "format": "json", "formatversion": 2, "titles": title})
    page = get_json(f"https://{u.netloc}/w/api.php?{query}")["query"]["pages"][0]
    items, skipping = [], 0
    for line in page["extract"].split("\n"):
        line = line.strip()
        head = re.fullmatch(r"(=+)\s*(.*?)\s*=+", line)
        if head:
            level = len(head.group(1))
            if skipping and level > skipping:
                continue
            skipping = level if head.group(2).lower() in SKIP else 0
            if not skipping:
                items.append(["h", clean(head.group(2))])
        elif line and not skipping and "{\\displaystyle" not in line:
            items.append(["p", clean(line)])
    b, cut = cap(items, WIKI_LIMIT)
    while b and b[-1][0] == "h":
        b.pop()
    time.sleep(2)
    return {"lang": "FR" if u.netloc.startswith("fr.") else "EN", "title": page["title"],
            "parts": [{"head": "L'article", "by": "les contributeurs de Wikipédia", "blocks": b, "cut": cut}],
            "license": "CC BY-SA 4.0", "credit": "Wikipédia"}


def frameable(url: str) -> bool:
    """True when the site lets another web page show it in a frame."""
    r = subprocess.run(["curl", "-s", "-L", "-m", "10", "-D", "-", "-o", "/dev/null", "-A", "Mozilla/5.0 (X11; Linux x86_64) " + AGENT, url],
                       capture_output=True, text=True, errors="replace")
    final = r.stdout.replace("\r", "").strip().split("\n\n")[-1].lower()
    if not re.match(r"http/[\d.]+ 200", final):
        return False
    if re.search(r"^x-frame-options:", final, re.M):
        return False
    for line in re.findall(r"^content-security-policy:(.*)$", final, re.M):
        m = re.search(r"frame-ancestors([^;,]*)", line)
        if m and "*" not in m.group(1).split():
            return False
    return True


def main() -> None:
    res = sources()
    out = ROOT / "src" / "content"
    store = out / "articles.json"
    # Keep what is already there; `--refresh` fetches everything again.
    articles = {} if "--refresh" in sys.argv or not store.exists() else json.loads(store.read_text(encoding="utf-8"))
    failed = []
    for r in res:
        url = r["u"]
        if url in articles:
            continue
        try:
            if r["k"] == "qa":
                articles[url] = stack(url)
            elif ".wikipedia.org/wiki/" in url:
                articles[url] = wiki(url)
        except Exception as e:  # a missing article only means the app shows the summary instead
            failed.append(f"{url}: {e}")
    print(f"{len(articles)} articles, {len(failed)} failed", *failed, sep="\n  ", flush=True)
    (out / "articles.json").write_text(json.dumps(articles, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    pages = [r["u"] for r in res if "youtube.com" not in r["u"] and not r["u"].endswith(".pdf")]
    with ThreadPoolExecutor(12) as pool:
        frames = [url for url, yes in zip(pages, pool.map(frameable, pages)) if yes]
    (out / "frames.json").write_text(json.dumps(frames, indent=1), encoding="utf-8")
    print(f"{len(frames)} pages allow framing, out of {len(res)} sources")
    print(f"articles.json: {(out / 'articles.json').stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
