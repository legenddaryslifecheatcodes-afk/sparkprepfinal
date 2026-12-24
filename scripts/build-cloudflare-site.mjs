// Prepares one of the smaller sites for Cloudflare (list in cloudflare/README.md) in out/<name>.
// Usage: node scripts/build-cloudflare-site.mjs <name>
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const TOPICS = {
  "sparkprep-landing": "landing",
  "sparkprep-landing-fix": "fix",
  "sparkprep-landing-covers": "covers",
  "sparkprep-landing-errors": "errors",
  "sparkprep-landing-new-author": "newauthor",
};
const HOSTS = { landing: "sparkpreplanding", fix: "sparkpreplandingfix", covers: "sparkpreplandingcovers", errors: "sparkpreplandingerrors", newauthor: "sparkpreplandingnewauthor" };
const FOLDERS = ["legenddary-home", "legenddary-shop"];

const name = process.argv[2];
const topic = TOPICS[name];
if (!topic && !FOLDERS.includes(name)) { console.error(`unknown site: ${name}`); process.exit(1); }
const run = (...a) => execFileSync(process.execPath, a, { stdio: "inherit" });

if (topic) {
  run("scripts/build-landing-sites.mjs");
  run("scripts/check-landing-sites.mjs");
}
const out = join("out", name);
rmSync(out, { recursive: true, force: true });
mkdirSync("out", { recursive: true });
cpSync(topic ? join("sites", topic) : name, out, { recursive: true });

if (topic) {
  run("scripts/inject-analytics.mjs", out, `${HOSTS[topic]}.legenddary.com`);
  run("scripts/inject-tracker.mjs", out);
}
if (name === "legenddary-shop") {
  const email = process.env.ORDER_EMAIL;
  if (!email) { console.error("ORDER_EMAIL is not set, so shop orders would go nowhere. Stopped."); process.exit(1); }
  const p = join(out, "index.html"), html = readFileSync(p, "utf8");
  if (!html.includes("__ORDER_EMAIL__")) { console.error("the shop page has no __ORDER_EMAIL__ spot"); process.exit(1); }
  writeFileSync(p, html.replaceAll("__ORDER_EMAIL__", email));
}

writeFileSync(join(out, "_headers"), `/*
  Access-Control-Allow-Origin: *
  Referrer-Policy: strict-origin-when-cross-origin
  X-Content-Type-Options: nosniff

# Google should only list the real address, not the workers.dev one.
https://:project.:account.workers.dev/*
  X-Robots-Tag: noindex
`);
// Permanent (not temporary) forwarding from /page to /page/.
const dirs = readdirSync(out, { withFileTypes: true, recursive: true })
  .filter((f) => f.isFile() && f.name === "index.html")
  .map((f) => relative(out, f.parentPath).replaceAll("\\", "/"))
  .filter(Boolean);
if (existsSync(join(out, "_redirects"))) { console.error("_redirects already there; add it by hand"); process.exit(1); }
if (dirs.length) writeFileSync(join(out, "_redirects"), dirs.map((d) => `/${d} /${d}/ 301`).join("\n") + "\n");
console.log(`${name}: ready in ${out} (${dirs.length} forwards)`);
