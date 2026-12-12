#!/usr/bin/env python3
"""Draws every store and app icon from one SVG mascot, using headless Chrome.

    python3 scripts/make-icons.py
"""
import pathlib
import shutil
import subprocess
import tempfile

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = shutil.which("google-chrome") or shutil.which("chromium")
NAVY, MINT, INK, LIGHT = "#062456", "#12b3a5", "#062456", "#7ff0e4"

BODY = (
    '<circle cx="38" cy="64" r="22"/><circle cx="64" cy="48" r="27"/>'
    '<circle cx="88" cy="64" r="21"/><rect x="30" y="62" width="66" height="26" rx="13"/>'
)
CAP = "M36 28 L64 15 L92 28 L64 41 Z"
CAP_BASE = "M48 34 v10 c0 5 32 5 32 0 v-10"


def mascot() -> str:
    """The cloud with its graduation cap, in a 120x100 coordinate space."""
    return f"""
  <g fill="#fff" stroke="{INK}" stroke-width="2.4" stroke-linejoin="round">{BODY}</g>
  <g fill="#fff"><circle cx="38" cy="64" r="20.6"/><circle cx="64" cy="48" r="25.6"/>
    <circle cx="88" cy="64" r="19.6"/><rect x="31.4" y="63.4" width="63.2" height="23.2" rx="11.6"/></g>
  <circle cx="46" cy="70" r="5.5" fill="{MINT}" opacity=".3"/><circle cx="82" cy="70" r="5.5" fill="{MINT}" opacity=".3"/>
  <circle cx="53" cy="59" r="5" fill="{INK}"/><circle cx="77" cy="59" r="5" fill="{INK}"/>
  <circle cx="54.8" cy="57.2" r="1.7" fill="#fff"/><circle cx="78.8" cy="57.2" r="1.7" fill="#fff"/>
  <path d="M56 69 q9 10 18 0" stroke="{INK}" stroke-width="3.4" stroke-linecap="round" fill="none"/>
  <path d="{CAP_BASE}" fill="#0b8b80"/>
  <path d="{CAP}" fill="{MINT}" stroke="{INK}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M90 29 v15" stroke="{LIGHT}" stroke-width="3" stroke-linecap="round"/><circle cx="90" cy="46" r="3.8" fill="{LIGHT}"/>
"""


def silhouette() -> str:
    """One-colour version for Android themed icons: white shapes with the face cut out."""
    return f"""
  <mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="100">
    <rect width="120" height="100" fill="#fff"/>
    <circle cx="53" cy="59" r="5" fill="#000"/><circle cx="77" cy="59" r="5" fill="#000"/>
    <path d="M56 69 q9 10 18 0" stroke="#000" stroke-width="3.6" stroke-linecap="round" fill="none"/>
    <path d="{CAP}" stroke="#000" stroke-width="5" fill="none" stroke-linejoin="round"/>
    <path d="{CAP_BASE}" stroke="#000" stroke-width="4" fill="none"/>
  </mask>
  <g fill="#fff" mask="url(#m)">{BODY}</g>
  <path d="{CAP}" fill="#fff"/><path d="{CAP_BASE} l-16 -4 z" fill="#fff"/>
  <path d="M90 29 v15" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="90" cy="46" r="3.8" fill="#fff"/>
"""


def placed(inner: str, size: int, width: float) -> str:
    """Centres the drawing (about 93 units wide) in a square canvas."""
    s = width / 93
    tx, ty = size / 2 - 62.5 * s, size / 2 - 52 * s
    return f'<g transform="translate({tx:.1f} {ty:.1f}) scale({s:.4f})">{inner}</g>'


def app_icon(size: int) -> str:
    return f"""<rect width="{size}" height="{size}" fill="{NAVY}"/>
<circle cx="{size*.5}" cy="{size*.54}" r="{size*.40}" fill="#0b3a78" opacity=".55"/>
<path d="M{size*.22} {size*.84} H{size*.78}" stroke="{MINT}" stroke-width="{size*.012}" stroke-linecap="round" stroke-dasharray="1 {size*.04}"/>
<circle cx="{size*.22}" cy="{size*.84}" r="{size*.028}" fill="{LIGHT}"/>
<circle cx="{size*.5}" cy="{size*.84}" r="{size*.028}" fill="{MINT}"/>
<circle cx="{size*.78}" cy="{size*.84}" r="{size*.028}" fill="{LIGHT}"/>
{placed(mascot(), size, size * .74)}"""


def feature_graphic() -> str:
    nodes = ""
    for x, y, fill, mark in [(690, 385, MINT, "check"), (790, 320, MINT, "check"), (890, 385, "#ffffff", "play"), (960, 290, "#2a4466", "lock")]:
        nodes += f'<circle cx="{x}" cy="{y+7}" r="34" fill="#04132a"/><circle cx="{x}" cy="{y}" r="34" fill="{fill}"/>'
        if mark == "check":
            nodes += f'<path d="M{x-14} {y} l10 10 l19 -20" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
        elif mark == "play":
            nodes += f'<path d="M{x-9} {y-14} l24 14 l-24 14 z" fill="{NAVY}"/>'
        else:
            nodes += f'<rect x="{x-13}" y="{y-4}" width="26" height="20" rx="4" fill="#9db1c4"/><path d="M{x-8} {y-4} v-6 a8 8 0 0 1 16 0 v6" stroke="#9db1c4" stroke-width="4" fill="none"/>'
    return f"""<rect width="1024" height="500" fill="{NAVY}"/>
<circle cx="880" cy="90" r="230" fill="#0b3a78" opacity=".45"/>
<path d="M690 385 L790 320 L890 385 L960 290" stroke="{MINT}" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round" fill="none"/>
{nodes}
<g transform="translate(20 80) scale(3.1)">{mascot()}</g>
<text x="420" y="190" font-family="Poppins, sans-serif" font-weight="700" font-size="104" fill="#fff">Nimbo</text>
<text x="424" y="250" font-family="Poppins, sans-serif" font-weight="600" font-size="34" fill="{LIGHT}">Apprends le cloud,</text>
<text x="424" y="296" font-family="Poppins, sans-serif" font-weight="600" font-size="34" fill="{LIGHT}">étape par étape.</text>"""


def render(svg_body: str, w: int, h: int, out: pathlib.Path, opaque: bool) -> None:
    html = (
        '<!doctype html><meta charset="utf-8">'
        '<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;700&display=block" rel="stylesheet">'
        "<style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}svg{display:block}</style>"
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{svg_body}</svg>'
    )
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        page = pathlib.Path(tmp) / "i.html"
        page.write_text(html, encoding="utf-8")
        shot = pathlib.Path(tmp) / "i.png"
        subprocess.run(
            [CHROME, "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
             f"--user-data-dir={tmp}/profile", "--default-background-color=00000000",
             f"--window-size={w},{h}", "--virtual-time-budget=6000", f"--screenshot={shot}", page.as_uri()],
            check=True, capture_output=True, timeout=120,
        )
        img = Image.open(shot).convert("RGBA")
        if img.size != (w, h):
            raise SystemExit(f"{out.name}: got {img.size}, wanted {(w, h)}")
        if opaque:  # the App Store refuses icons with an alpha channel
            img = img.convert("RGB")
        img.save(out, optimize=True)
    print(f"{out.relative_to(ROOT)}  {w}x{h}")


def main() -> None:
    a, s = ROOT / "assets", ROOT / "store"
    render(app_icon(1024), 1024, 1024, a / "icon.png", True)
    render(placed(mascot(), 1024, 560), 1024, 1024, a / "android-icon-foreground.png", False)
    render(placed(silhouette(), 1024, 560), 1024, 1024, a / "android-icon-monochrome.png", False)
    render(placed(mascot(), 1024, 900), 1024, 1024, a / "splash-icon.png", False)
    render(app_icon(512), 512, 512, a / "favicon.png", True)
    render(app_icon(512), 512, 512, s / "play-icon-512.png", True)
    render(feature_graphic(), 1024, 500, s / "play-feature-1024x500.png", True)


if __name__ == "__main__":
    main()
