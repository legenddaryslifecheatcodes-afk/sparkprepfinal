#!/usr/bin/env python3
"""Fill /tools/ og:description and shorten 7 Twitter card descriptions to 200 characters or less."""
import html
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
PUBLIC = ROOT / "public"

TOOLS_DESC = (
    "Free tools for authors: KDP cover size, spine width, margin and bleed calculators, "
    "an image DPI checker, page count calculator, cover templates and IngramSpark rejection fixes."
)
GUIDE_DESC = {
    "why-ingramspark-rejects-covers": (
        "IngramSpark rejected your cover? See the 8 most common reasons covers fail, with real "
        "rejection wording: wrong spine width, no bleed, ink over 240%, template leftovers, "
        "ISBN mismatch and more."
    ),
    "how-to-format-a-book-interior-for-print": (
        "Format the inside pages of a printed book: trim size, margins by page count, bleed, fonts, "
        "pictures, page numbers, chapter starts and export a print-ready PDF for KDP or IngramSpark."
    ),
    "kdp-paperback-cover-requirements": (
        'Every Amazon KDP paperback cover rule in plain English: one PDF, 0.125" bleed, cover size '
        "formula, spine width by paper, 300 DPI, spine text over 79 pages, and common rejections."
    ),
}
INTERIOR_DESC = (
    "Write or import your Word manuscript and watch real printed pages build beside you: 11 book "
    "styles, AI spelling and wording help, and margins set to KDP, IngramSpark, Barnes & Noble or Lulu rules."
)
APPS_DESC = (
    "Formatters, preflight checkers and cover apps each do one job. An Automated Publishing Production "
    "System (A.P.P.S.) makes, checks, fixes and double-checks your book in one place."
)
EVOLUTION_DESC = (
    "Self-publishing went from print shops to home computers to print on demand. Next is the Automated "
    "Publishing Production System (A.P.P.S.). SparkPrep is the first one. Here's what that means."
)

ALL_NEW = [TOOLS_DESC, *GUIDE_DESC.values(), INTERIOR_DESC, APPS_DESC, EVOLUTION_DESC]
for desc in ALL_NEW:
    assert 0 < len(desc) <= 200, (len(desc), desc)


def must_replace(path: Path, old: str, new: str, count: int = 1) -> None:
    text = path.read_text(encoding="utf-8")
    found = text.count(old)
    assert found == count, f"{path}: expected {count} of {old!r}, found {found}"
    path.write_text(text.replace(old, new), encoding="utf-8")


# 1) Guides: update description in the source JSON.
for slug, new_desc in GUIDE_DESC.items():
    path = ROOT / "content/guides" / f"{slug}.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    old_desc = data["description"]
    assert len(old_desc) > 200, (slug, len(old_desc))
    old_seg = '"description": ' + json.dumps(old_desc, ensure_ascii=False)
    new_seg = '"description": ' + json.dumps(new_desc, ensure_ascii=False)
    must_replace(path, old_seg, new_seg)
    data = json.loads(path.read_text(encoding="utf-8"))
    assert data["description"] == new_desc

# 2) React route description in seoPages.json.
seo_path = ROOT / "src/lib/seoPages.json"
seo = json.loads(seo_path.read_text(encoding="utf-8"))
assert len(seo["/interior-studio"]["description"]) > 200
seo["/interior-studio"]["description"] = INTERIOR_DESC
seo_path.write_text(json.dumps(seo, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

# 3) Apps pages descriptions in their generator.
apps_script = ROOT / "scripts/build-apps-pages.py"
must_replace(
    apps_script,
    '''a_desc = ("Formatters, preflight checkers and cover apps each do one job. An Automated Publishing Production System (A.P.P.S.) "
          "makes, checks, fixes and double-checks your book in one place. Here's why that matters.")''',
    '''a_desc = ("Formatters, preflight checkers and cover apps each do one job. An Automated Publishing Production System (A.P.P.S.) "
          "makes, checks, fixes and double-checks your book in one place.")''',
)
must_replace(
    apps_script,
    '''e_desc = ("Self-publishing went from print shops to home computers to print on demand. The next step is the Automated "
          "Publishing Production System (A.P.P.S.), and SparkPrep is the first one. Here's what that means for your book.")''',
    '''e_desc = ("Self-publishing went from print shops to home computers to print on demand. Next is the Automated Publishing "
          "Production System (A.P.P.S.). SparkPrep is the first one. Here's what that means.")''',
)

# 4) Tools page: fill missing og:description and shorten description tags.
tools_path = PUBLIC / "tools/index.html"
tools = tools_path.read_text(encoding="utf-8")
old_dtools = (
    "Free tools for self-published authors: KDP cover size calculator, spine width calculator, "
    "margin and bleed calculator, image DPI checker, page count calculator, free cover templates "
    "and IngramSpark rejection fixes."
)
must_replace(tools_path, f'<meta name="description" content="{old_dtools}">',
             f'<meta name="description" content="{html.escape(TOOLS_DESC, quote=True)}">')
must_replace(
    tools_path,
    '<meta property="og:title" content="Free Self-Publishing Tools: Cover, Margin &amp; DPI Checkers">\n',
    '<meta property="og:title" content="Free Self-Publishing Tools: Cover, Margin &amp; DPI Checkers">\n'
    f'<meta property="og:description" content="{html.escape(TOOLS_DESC, quote=True)}">\n',
)
must_replace(
    tools_path,
    f'<meta name="twitter:description" content="{old_dtools}">',
    f'<meta name="twitter:description" content="{html.escape(TOOLS_DESC, quote=True)}">',
)

# 5) Rebuild only the generated pages whose source descriptions changed.
for cmd in [
    ["node", "scripts/build-guides.mjs"],
    ["python3", "scripts/build-apps-pages.py", "."],
]:
    print("run:", " ".join(cmd))
    subprocess.run(cmd, cwd=ROOT, check=True)

# 6) Verify local static pages and source JSON.
def get_meta(text: str, attr: str, name: str) -> str:
    pat = re.compile(rf'<meta\b[^>]*\b{attr}="{re.escape(name)}"[^>]*>', re.I)
    m = pat.search(text)
    if not m:
        return ""
    cm = re.search(r'\bcontent="([^"]*)"', m.group(0), re.I)
    return html.unescape(cm.group(1)) if cm else ""


long_pages = []
empty_og = []
for f in sorted(PUBLIC.rglob("*.html")):
    text = f.read_text(encoding="utf-8", errors="ignore")
    title_m = re.search(r"<title[^>]*>(.*?)</title>", text, re.S | re.I)
    if not title_m or "</head>" not in text:
        continue
    rel = f.relative_to(PUBLIC).as_posix()
    path = "/" if rel == "index.html" else "/" + rel[: -len("index.html")] if rel.endswith("/index.html") else "/" + rel[:-5]
    tw = get_meta(text, "name", "twitter:description")
    og = get_meta(text, "property", "og:description")
    if len(tw) > 200:
        long_pages.append((path, len(tw)))
    if not og:
        empty_og.append(path)
    if path == "/tools/":
        assert tw == TOOLS_DESC and og == TOOLS_DESC and get_meta(text, "name", "description") == TOOLS_DESC
print("local long card descriptions:", long_pages)
print("local missing og:description:", empty_og)
assert not long_pages and not empty_og
for slug, desc in GUIDE_DESC.items():
    page = PUBLIC / "guides" / slug / "index.html"
    text = page.read_text(encoding="utf-8")
    assert get_meta(text, "name", "twitter:description") == desc
    assert get_meta(text, "property", "og:description") == desc
assert get_meta((PUBLIC / "evolution-of-self-publishing/index.html").read_text(encoding="utf-8"), "name", "twitter:description") == EVOLUTION_DESC
assert get_meta((PUBLIC / "apps-vs-traditional-publishing-software/index.html").read_text(encoding="utf-8"), "name", "twitter:description") == APPS_DESC
seo = json.loads(seo_path.read_text(encoding="utf-8"))
assert seo["/interior-studio"]["description"] == INTERIOR_DESC
for desc in ALL_NEW:
    assert len(desc) <= 200

for rel in ["scripts/build-guides.mjs", "scripts/build-seo-pages.mjs", "scripts/inject-tracker.mjs"]:
    subprocess.run(["node", "--check", str(ROOT / rel)], check=True)
subprocess.run([sys.executable, "-m", "py_compile", str(apps_script)], check=True)
print("OK: 7 descriptions shortened to <=200 chars; /tools/ og:description filled")
