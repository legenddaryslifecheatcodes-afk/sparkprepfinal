#!/usr/bin/env python3
"""Move the SEO title fixes into the real source files and complete Twitter card tags."""
import html
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
OVERRIDES_PATH = ROOT / "src/lib/seoTitleOverrides.json"
OVERRIDES = json.loads(OVERRIDES_PATH.read_text(encoding="utf-8"))
assert len(OVERRIDES) == 106, len(OVERRIDES)

ESC_ATTR = lambda s: str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")
DEFAULT_IMAGE = "https://sparkprep.legenddary.com/brand/sparkprep-og.jpg"


def must_replace(path: Path, old: str, new: str, count: int = 1) -> None:
    text = path.read_text(encoding="utf-8")
    found = text.count(old)
    assert found == count, f"{path}: expected {count} of {old!r}, found {found}"
    path.write_text(text.replace(old, new), encoding="utf-8")


def replace_re(path: Path, pattern: str, new: str, flags=0, count: int = 1) -> None:
    text = path.read_text(encoding="utf-8")
    updated, n = re.subn(pattern, new, text, flags=flags)
    assert n == count, f"{path}: expected {count} match for {pattern!r}, found {n}"
    path.write_text(updated, encoding="utf-8")


public = ROOT / "public"
EXPECTED_SHORT = {
    "/book-formatting/": "Book Formatting: What It Is and Costs | Legenddary SparkPrep",
    "/faq/": "Questions & Help for First-Time Authors | Legenddary SparkPrep",
    "/features/ai-book-cover-maker/": "AI Book Cover Maker for KDP & IngramSpark | Legenddary SparkPrep",
    "/features/automated-book-preflight/": "Book Preflight Check for KDP & IngramSpark | Legenddary SparkPrep",
    "/features/book-editor-interior-formatter/": "Book Editor & Interior Formatter for KDP | Legenddary SparkPrep",
    "/guides/rgb-vs-cmyk-book-cover/": "RGB vs CMYK for Print, Explained | Legenddary SparkPrep",
    "/guides/what-is-bleed-in-book-printing/": "What Is Bleed in Printing? Simple Guide | Legenddary SparkPrep",
    "/video/": "SparkPrep Commercial: A Rejected Book File, Fixed (Video)",
}

# 1) Guides: write each shortened title into content/guides/<slug>.json
title_re = re.compile(r'("title"\s*:\s*)"(?:\\.|[^"\\])*"')
guide_files = 0
for path, title in OVERRIDES.items():
    if not path.startswith("/guides/") or path == "/guides/":
        continue
    slug = path.strip("/").split("/")[1]
    f = ROOT / "content/guides" / f"{slug}.json"
    assert f.is_file(), f"missing guide source {f}"
    text = f.read_text(encoding="utf-8")
    updated, n = title_re.subn(lambda m: m.group(1) + json.dumps(title, ensure_ascii=False), text, count=1)
    assert n == 1, f"no title field in {f}"
    json.loads(updated)
    f.write_text(updated, encoding="utf-8")
    guide_files += 1
print("updated guide source files:", guide_files)

# 2) React route titles
seo_pages_path = ROOT / "src/lib/seoPages.json"
seo_pages = json.loads(seo_pages_path.read_text(encoding="utf-8"))
for path in list(seo_pages):
    if path in OVERRIDES:
        seo_pages[path]["title"] = OVERRIDES[path]
seo_pages_path.write_text(json.dumps(seo_pages, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

# 3) Build scripts: guides hub, templates/free pages, answers, AEO pages, apps pages
build_guides = ROOT / "scripts/build-guides.mjs"
must_replace(
    build_guides,
    'const title = "Print Book Rejection Fixes: KDP, IngramSpark & Lulu Guides | Legenddary\'s SparkPrep";',
    'const title = "Print Book Rejection Fixes: KDP, IngramSpark & Lulu Guides";',
)
TW_OLD = '<meta name="twitter:card" content="summary">\n'
TW_OLD_LARGE = '<meta name="twitter:card" content="summary_large_image">\n'
TW_JS = (
    '<meta name="twitter:card" content="summary_large_image">\n'
    '<meta name="twitter:title" content="${esc(title)}">\n'
    '<meta name="twitter:description" content="${esc(description)}">\n'
    '<meta name="twitter:image" content="${SITE}/brand/sparkprep-og.jpg">\n'
)
must_replace(build_guides, TW_OLD, TW_JS)

build_seo = ROOT / "scripts/build-seo-pages.mjs"
must_replace(
    build_seo,
    '  const nice = label;\n',
    '  const nice = label === "Non-fiction & Business" ? "Nonfiction & Business" : label === "Self-help & Faith" ? "Self-Help & Faith" : label;\n',
)
must_replace(
    build_seo,
    '  const title = `Free ${nice.replace(" & ", " and ")} Book Cover Design Templates: ${n} Print-Ready Layouts | Legenddary\'s SparkPrep`;',
    '  const title = `Free ${nice} Book Cover Templates: ${n} Layouts`;',
)
must_replace(
    build_seo,
    '  const title = `${TOTAL} Free Book Cover Templates for KDP & IngramSpark | Legenddary\'s SparkPrep`;',
    '  const title = `${TOTAL} Free Book Cover Templates for KDP & IngramSpark`;',
)
must_replace(
    build_seo,
    '  const title = "Free Book Formatting Guide for KDP & IngramSpark (Step by Step) | Legenddary\'s SparkPrep";',
    '  const title = "Free Book Formatting Guide for KDP & IngramSpark";',
)
must_replace(
    build_seo,
    '  const title = "Free Printable Manuscript Checklist: Grammar, Formatting & Print-Ready | Legenddary\'s SparkPrep";',
    '  const title = "Free Printable Manuscript Checklist for Print-Ready Books";',
)
must_replace(
    build_seo,
    '  const title = "Free Indie Author Templates: Book Covers, Interiors & Checklists | Legenddary\'s SparkPrep";',
    '  const title = "Free Indie Author Templates: Covers, Interiors & Checklists";',
)
must_replace(build_seo, TW_OLD, TW_JS)

build_answers = ROOT / "scripts/build-answers.py"
must_replace(
    build_answers,
    'title = "Self-Publishing File Questions, Answered in Plain English | Legenddary\'s SparkPrep"',
    'title = "Self-Publishing File Questions, Answered in Plain English"',
)
TW_PY_ANS = (
    '<meta name="twitter:card" content="summary_large_image">\n'
    '<meta name="twitter:title" content="{e(title)}">\n'
    '<meta name="twitter:description" content="{e(desc)}">\n'
    '<meta name="twitter:image" content="{B}/brand/sparkprep-og.jpg">\n'
)
must_replace(build_answers, TW_OLD, TW_PY_ANS)

build_aeo = ROOT / "scripts/build-aeo-pages.py"
must_replace(
    build_aeo,
    '"title": "How to Self Publish a Book in 2026: 7 Simple Steps for Beginners | " + BRAND,',
    '"title": "How to Self Publish a Book in 2026: 7 Steps for Beginners",',
)
TW_PY_AEO = (
    '<meta name="twitter:card" content="summary_large_image">\n'
    '<meta name="twitter:title" content="{e(p["title"])}">\n'
    '<meta name="twitter:description" content="{e(p["desc"])}">\n'
    '<meta name="twitter:image" content="{B}/brand/sparkprep-og.jpg">\n'
)
must_replace(build_aeo, TW_OLD_LARGE, TW_PY_AEO)

build_apps = ROOT / "scripts/build-apps-pages.py"
for old, new in [
    ('d_title = "What Is an Automated Publishing Production System (A.P.P.S.)? | Legenddary\'s SparkPrep"',
     'd_title = "What Is an Automated Publishing Production System (A.P.P.S.)?"'),
    ('a_title = "A.P.P.S. vs Traditional Publishing Software: What\'s Different | Legenddary\'s SparkPrep"',
     'a_title = "A.P.P.S. vs Traditional Publishing Software: What\'s Different"'),
    ('g_title = "Self-Publishing Glossary: A.P.P.S., Bleed, Trim Size and More | Legenddary\'s SparkPrep"',
     'g_title = "Self-Publishing Glossary: A.P.P.S., Bleed, Trim Size & More"'),
    ('e_title = "Why SparkPrep Is the Evolution of Self-Publishing: The First A.P.P.S. | Legenddary\'s SparkPrep"',
     'e_title = "Evolution of Self-Publishing: Why SparkPrep Is First A.P.P.S."'),
]:
    must_replace(build_apps, old, new)
must_replace(build_apps, '<meta property="og:title" content="{ogtitle}">', '<meta property="og:title" content="{title}">')
TW_PY_APPS = (
    '<meta name="twitter:card" content="summary_large_image">\n'
    '<meta name="twitter:title" content="{title}">\n'
    '<meta name="twitter:description" content="{desc}">\n'
    '<meta name="twitter:image" content="{B}/brand/sparkprep-og.jpg">\n'
)
must_replace(build_apps, TW_OLD_LARGE, TW_PY_APPS)

# 4) Remove the runtime/build override layer
(ROOT / "src/lib/seoTitleOverrides.json").unlink()
(ROOT / "src/components/RouteSeo.jsx").write_text('''import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import PAGES from "@/lib/seoPages.json";

// Per-page title, description and canonical for search engines. index.html only
// carries the homepage's, so without this every route looked like a copy of "/".
const SITE = "https://sparkprep.legenddary.com";

// Titles and descriptions live in seoPages.json so the build step (scripts/prerender-seo.mjs)
// can bake the same ones into each page's HTML for crawlers that don't run JavaScript.

// Private or one-off pages that should never show up in search results.
const NOINDEX = /^\\/(login|reset-password|dashboard|editor|account|admin|beta|payment|studio|audit\\/[^/]+\\/)/;

function setMeta(selector, attr, value) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(selector.startsWith("link") ? "link" : "meta");
    const [, key, name] = selector.match(/\\[(\\w+)="([^"]+)"\\]/);
    el.setAttribute(key, name);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

export default function RouteSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = PAGES[pathname];
    if (page) {
      document.title = page.title;
      setMeta('meta[name="description"]', "content", page.description);
      setMeta('meta[property="og:title"]', "content", page.title);
      setMeta('meta[property="og:description"]', "content", page.description);
      setMeta('meta[property="og:url"]', "content", SITE + pathname);
      setMeta('meta[name="twitter:title"]', "content", page.title);
      setMeta('meta[name="twitter:description"]', "content", page.description);
      setMeta('link[rel="canonical"]', "href", SITE + pathname);
    }
    setMeta('meta[name="robots"]', "content", NOINDEX.test(pathname) ? "noindex, nofollow" : "index, follow");
  }, [pathname]);

  return null;
}
''', encoding="utf-8")

(ROOT / "scripts/inject-tracker.mjs").write_text('''// Adds SparkPrep's own traffic counter (/track.js -> backend /api/pv) to every .html page in a built folder.
// Works on the main site and the topic subdomain sites (the script is loaded from the main site by full URL).
// Usage: node scripts/inject-tracker.mjs <folder>
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const [dir] = process.argv.slice(2);
if (!dir) { console.error("usage: inject-tracker.mjs <folder>"); process.exit(1); }
const tag = `<script defer src="https://sparkprep.legenddary.com/track.js"></script>`;
let n = 0;
(function walk(d) {
  for (const name of readdirSync(d)) {
    const p = join(d, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!name.endsWith(".html")) continue;
    const html = readFileSync(p, "utf8");
    if (html.includes("/track.js\\"") || !html.includes("</body>")) continue;
    writeFileSync(p, html.replace(/<\\/body>(?![\\s\\S]*<\\/body>)/, `${tag}</body>`));
    n++;
  }
})(dir);
console.log(`tracker: added to ${n} page(s) in ${dir}`);
''', encoding="utf-8")

# 5) Static HTML source pages: apply any remaining title override and add complete Twitter tags.
def path_for(f: Path) -> str:
    rel = f.relative_to(public).as_posix()
    if rel == "index.html":
        return "/"
    if rel.endswith("/index.html"):
        return "/" + rel[: -len("index.html")]
    return "/" + rel[:-5]


def get_meta_content(text: str, attr: str, value: str) -> str:
    for tag in re.findall(r"<meta\b[^>]*>", text, re.I):
        if re.search(rf'\b{attr}=["\']{re.escape(value)}["\']', tag, re.I):
            m = re.search(r'\bcontent="([^"]*)"', tag, re.I)
            return m.group(1) if m else ""
    return ""


def set_meta_content(text: str, attr: str, value: str, content: str) -> str:
    tag_re = re.compile(rf'<meta\b[^>]*\b{attr}=["\']{re.escape(value)}["\'][^>]*>', re.I)
    def repl(match):
        tag = match.group(0)
        if re.search(r'\bcontent="[^"]*"', tag, re.I):
            return re.sub(r'\bcontent="[^"]*"', f'content="{content}"', tag, count=1, flags=re.I)
        return tag[:-1].rstrip() + f' content="{content}">'
    return tag_re.sub(repl, text, count=1)


def add_twitter_tags(text: str, title: str, description: str, image: str) -> str:
    text = re.sub(r'[ \t]*<meta\b[^>]*\bname=["\']twitter:(?:card|title|description|image)["\'][^>]*>\r?\n?', "", text, flags=re.I)
    tags = (
        f'<meta name="twitter:card" content="summary_large_image">\n'
        f'<meta name="twitter:title" content="{ESC_ATTR(title)}">\n'
        f'<meta name="twitter:description" content="{ESC_ATTR(description)}">\n'
        f'<meta name="twitter:image" content="{ESC_ATTR(image)}">\n'
    )
    return text.replace("</head>", tags + "</head>", 1)


static_changed = 0
for f in sorted(public.rglob("*.html")):
    text = f.read_text(encoding="utf-8", errors="ignore")
    path = path_for(f)
    title_match = re.search(r"<title[^>]*>(.*?)</title>", text, re.S | re.I)
    if not title_match or "</head>" not in text:
        continue
    title = html.unescape(title_match.group(1).strip())
    if path in OVERRIDES:
        title = OVERRIDES[path]
        text = re.sub(
            r"<title[^>]*>.*?</title>",
            lambda m: f"<title>{ESC_ATTR(title)}</title>",
            text, count=1, flags=re.S | re.I,
        )
        if get_meta_content(text, "property", "og:title"):
            text = set_meta_content(text, "property", "og:title", ESC_ATTR(title))
    desc_raw = get_meta_content(text, "property", "og:description") or get_meta_content(text, "name", "description")
    desc = html.unescape(desc_raw)
    image_raw = get_meta_content(text, "property", "og:image") or DEFAULT_IMAGE
    image = html.unescape(image_raw)
    updated = add_twitter_tags(text, title, desc, image)
    if updated != f.read_text(encoding="utf-8", errors="ignore"):
        f.write_text(updated, encoding="utf-8")
        static_changed += 1
print("updated static HTML files:", static_changed)

# 6) Rebuild the generated static pages from their updated sources.
for cmd in [
    ["node", "scripts/build-guides.mjs"],
    ["node", "scripts/build-seo-pages.mjs"],
    ["python3", "scripts/build-answers.py", "."],
    ["python3", "scripts/build-aeo-pages.py", "."],
    ["python3", "scripts/build-apps-pages.py", "."],
]:
    print("run:", " ".join(cmd))
    subprocess.run(cmd, cwd=ROOT, check=True)

# 7) Verify every title is unchanged from the override result and every static page has full Twitter tags.
seen_titles = {}
for f in sorted(public.rglob("*.html")):
    text = f.read_text(encoding="utf-8", errors="ignore")
    m = re.search(r"<title[^>]*>(.*?)</title>", text, re.S | re.I)
    if not m or "</head>" not in text:
        continue
    path = path_for(f)
    title = html.unescape(m.group(1).strip())
    seen_titles[path] = title
    card = get_meta_content(text, "name", "twitter:card")
    t_title = get_meta_content(text, "name", "twitter:title")
    t_desc = get_meta_content(text, "name", "twitter:description")
    t_img = get_meta_content(text, "name", "twitter:image")
    assert card and t_title and t_desc and t_img, f"incomplete twitter tags: {f} {card!r} {t_title!r} {t_desc!r} {t_img!r}"

for path, expected in OVERRIDES.items():
    if path in seen_titles:
        assert seen_titles[path] == expected, f"title changed at {path}: {seen_titles[path]!r} != {expected!r}"
    else:
        assert path in seo_pages, f"override path missing from pages: {path}"
        assert seo_pages[path]["title"] == expected, f"seoPages title mismatch at {path}"

for path, expected in EXPECTED_SHORT.items():
    if path in seen_titles:
        assert seen_titles[path] == expected, f"short title changed at {path}: {seen_titles[path]!r} != {expected!r}"
    else:
        assert path in seo_pages and seo_pages[path]["title"] == expected, f"missing short page {path}"

for path in list(OVERRIDES) + list(EXPECTED_SHORT):
    title = seen_titles.get(path) or (seo_pages.get(path) or {}).get("title") or ""
    assert title and len(title) <= 65, f"title > 65 or missing: {path} ({len(title)}) {title}"

assert not OVERRIDES_PATH.exists()
for rel in ["src/components/RouteSeo.jsx", "scripts/inject-tracker.mjs"]:
    txt = (ROOT / rel).read_text(encoding="utf-8")
    assert "seoTitleOverrides" not in txt and "TITLE_OVERRIDES" not in txt and "OVERRIDES" not in txt, rel

for rel in ["scripts/inject-tracker.mjs", "scripts/build-guides.mjs", "scripts/build-seo-pages.mjs"]:
    subprocess.run(["node", "--check", str(ROOT / rel)], check=True)
for rel in ["scripts/build-answers.py", "scripts/build-aeo-pages.py", "scripts/build-apps-pages.py"]:
    subprocess.run([sys.executable, "-m", "py_compile", str(ROOT / rel)], check=True)

print(f"OK: {len(seen_titles)} static pages checked, {len(seo_pages)} React titles checked, all Twitter cards complete")
