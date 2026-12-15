// Adds SparkPrep's own traffic counter (/track.js -> backend /api/pv) to every .html page in a built folder.
// Also applies the shortened page titles from src/lib/seoTitleOverrides.json to every built page,
// so the static pages, prerendered routes and the homepage all use the same 65-character-or-less titles.
// Works on the main site and the topic subdomain sites (the script is loaded from the main site by full URL).
// Usage: node scripts/inject-tracker.mjs <folder>
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const [dir] = process.argv.slice(2);
if (!dir) { console.error("usage: inject-tracker.mjs <folder>"); process.exit(1); }
const OVERRIDES = JSON.parse(readFileSync(new URL("../src/lib/seoTitleOverrides.json", import.meta.url), "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function pathFor(rel) {
  rel = rel.replace(/\\/g, "/");
  if (rel === "index.html") return "/";
  if (rel.endsWith("/index.html")) return "/" + rel.slice(0, -"index.html".length);
  return "/" + rel.replace(/\.html$/, "");
}

function applyTitle(html, title) {
  const t = esc(title);
  html = html.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, `<title>${t}</title>`);
  return html.replace(/<meta\b[^>]*>/gi, (tag) => {
    if (!/\b(?:property|name)=["'](?:og:title|twitter:title)["']/i.test(tag)) return tag;
    if (/\bcontent=["'][^"']*["']/i.test(tag)) return tag.replace(/\bcontent=["'][^"']*["']/i, `content="${t}"`);
    return tag.replace(/\s*\/?>$/, ` content="${t}" />`);
  });
}

const tag = `<script defer src="https://sparkprep.legenddary.com/track.js"></script>`;
let n = 0;
let titles = 0;
(function walk(d, prefix = "") {
  for (const name of readdirSync(d)) {
    const p = join(d, name);
    if (statSync(p).isDirectory()) { walk(p, prefix + name + "/"); continue; }
    if (!name.endsWith(".html")) continue;
    let html = readFileSync(p, "utf8");
    const title = OVERRIDES[pathFor(prefix + name)];
    if (title) {
      const next = applyTitle(html, title);
      if (next !== html) { html = next; writeFileSync(p, html); titles++; }
    }
    if (!html.includes("/track.js\"") && html.includes("</body>")) {
      writeFileSync(p, html.replace(/<\/body>(?![\s\S]*<\/body>)/, `${tag}</body>`));
      n++;
    }
  }
})(dir);
console.log(`tracker: added to ${n} page(s) in ${dir}`);
console.log(`seo titles: updated ${titles} page(s) in ${dir}`);
