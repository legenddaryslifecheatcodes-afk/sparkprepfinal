// Runs right before Cloudflare publishes the Worker "sparkprepfinal" (see wrangler.jsonc). It adds what the old
// Cloudflare Pages project used to add on its own, so the site is the same in both places. Only touches build/.
import { appendFileSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const B = "build";
const TOKEN = "3ffad7fbd7ee42ff8644893a66ba9566"; // public: Cloudflare visitor counter, same one the site had
const BEACON = `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${TOKEN}"}'></script>`;

writeFileSync(join(B, "_headers"), `/*
  Access-Control-Allow-Origin: *
  Referrer-Policy: strict-origin-when-cross-origin
  X-Content-Type-Options: nosniff

# Google should only list the real address, not the workers.dev one.
https://:project.:account.workers.dev/*
  X-Robots-Tag: noindex
`);

// Permanent (not temporary) forwarding between /page/ and /page.
const rules = readFileSync(join(B, "_redirects"), "utf8");
const has = new Set(rules.split("\n").map((l) => l.trim().split(/\s+/)[0]));
const skip = new Set(["index", "404", "app"]);
const add = [];
const files = readdirSync(B, { withFileTypes: true, recursive: true }).filter((f) => f.isFile() && f.name.endsWith(".html"));
for (const f of files) {
  if (f.parentPath !== B) continue;
  const n = f.name.slice(0, -5);
  if (!skip.has(n) && !n.startsWith("google") && !has.has(`/${n}/`)) add.push(`/${n}/ /${n} 301`);
}
if (add.length) appendFileSync(join(B, "_redirects"), `\n${add.join("\n")}\n`);

let pages = 0;
for (const f of files) {
  const p = join(f.parentPath, f.name), html = readFileSync(p, "utf8"), end = html.lastIndexOf("</body>");
  if (end < 0 || html.includes(TOKEN)) continue;
  writeFileSync(p, html.slice(0, end) + BEACON + html.slice(end));
  pages++;
}
console.log(`cloudflare copy: headers written, ${add.length} forwards added, visitor counter on ${pages} page(s)`);
