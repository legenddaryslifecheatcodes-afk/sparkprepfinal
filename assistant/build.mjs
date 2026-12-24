// Updates the SparkPrep Assistant (Cloudflare Worker "sparkprep-assistant") without its original source:
//   node assistant/build.mjs live.js new.js
// live.js is the Worker's current code. Only the instructions it gives the AI change; chat, tools and settings stay.
// After this has been deployed once, the facts live in public/assistant-knowledge.txt: edit that file, put the site
// live, and the assistant follows within minutes. Prices are read from /api/pricing on every message.
import fs from "node:fs";
const [, , from, to] = process.argv;
let js = fs.readFileSync(from, "utf8");
if (js.includes("var BUNDLED_FACTS")) { console.log("already updated: facts come from the website now"); process.exit(0); }
const facts = fs.readFileSync(new URL("../public/assistant-knowledge.txt", import.meta.url), "utf8");
const start = js.lastIndexOf("var CHANGELOG = `");
const end = js.indexOf("var HISTORY_TTL_SECONDS", start);
const OLD = "system: SYSTEM_PROMPT,";
if (start < 0 || end < 0 || js.split(OLD).length !== 2) throw new Error("The live assistant isn't the version this was written for. Stop and look.");
const helper = `var BUNDLED_FACTS = ${JSON.stringify(facts)};
var FACTS_URL = "https://sparkprep.legenddary.com/assistant-knowledge.txt";
async function sparkprepGet(url, ttl) {
  const res = await fetch(url, { signal: AbortSignal.timeout(4000), cf: { cacheTtl: ttl, cacheEverything: true } });
  if (!res.ok) throw new Error(String(res.status));
  return res;
}
async function sparkprepFacts() {
  try {
    const text = await (await sparkprepGet(FACTS_URL, 300)).text();
    if (text.startsWith("SPARKPREP ASSISTANT KNOWLEDGE") && text.length > 2000) return text;
  } catch {}
  return BUNDLED_FACTS;
}
async function sparkprepPrices(base) {
  try {
    const p = await (await sparkprepGet(base + "/api/pricing", 60)).json();
    const usd = (c) => "$" + (c / 100).toFixed(2);
    const day = (d) => new Date(d).toLocaleDateString("en-US", { timeZone: "America/Los_Angeles", month: "long", day: "numeric", year: "numeric" });
    const out = [
      "One book: " + usd(p.book.price_cents) + ", or " + usd(p.membership.book_price_cents) + " for members. " + p.book.window_days + " days of unlimited downloads.",
      "Membership: " + usd(p.membership.price_cents) + " a month. No book included.",
      "Audit: " + usd(p.audit.price_cents) + ". Advanced Audit (every inside page, up to " + p.advanced_audit.max_pages + "): " + usd(p.advanced_audit.price_cents) + ".",
      p.free_audit?.active ? "The regular audit is FREE right now, " + p.free_audit.per_account + " per person, through " + day(p.free_audit.ends_at) + "." : "The free audit offer is over. The regular audit is paid.",
      "The ebook check and fix is always free.",
    ];
    if (p.special?.active) out.push("After the 99-Day Special ends on December 31, 2026, the audit is " + usd(p.audit.regular_cents) + " and the Advanced Audit is " + usd(p.advanced_audit.regular_cents) + ".");
    if (p.founding?.left > 0) out.push("Founding Member price: " + usd(p.founding.price_cents) + " a month and " + usd(p.founding.book_price_cents) + " a book. " + p.founding.left + " of " + p.founding.total + " places are open.");
    else out.push("All Founding Member places are taken.");
    return out.join("\\n");
  } catch {
    return "Prices can't be read right now. Don't quote any price. Send people to /pricing.";
  }
}
async function sparkprepSystem(env2) {
  const [facts, prices] = await Promise.all([sparkprepFacts(), sparkprepPrices(env2.SPARKPREP_API_BASE)]);
  const today = new Date().toLocaleDateString("en-US", { timeZone: "America/Los_Angeles", dateStyle: "full" });
  return facts + "\\n\\nLIVE PRICES (read just now; these beat any other price anywhere, including earlier in this chat)\\nToday is " + today + ".\\n" + prices;
}
`;
js = js.slice(0, start) + helper + js.slice(end);
js = js.replace(OLD, "system: await sparkprepSystem(this.env),");
fs.writeFileSync(to, js);
console.log("ok", facts.length, "characters of facts");
