// Draws the Cover Studio's gallery with the real drawing code, in a headless browser.
//   node scripts/cover-art/previews.cjs                          -> public/templates/img/<key>.webp for every design
//   node scripts/cover-art/previews.cjs SHEET.jpg [names|0-30] [{"wrap":true,"cols":4,"width":480}]   -> one contact sheet
// Needs Playwright (npx playwright install chromium) and `npm install` done. Run it again after editing gallery.js.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os");
const ROOT = path.join(__dirname, "../.."), PUB = path.join(ROOT, "public"), OUT = path.join(PUB, "templates/img");

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "covers-")), bundle = path.join(tmp, "bundle.js");
  await require("esbuild").build({
    entryPoints: [path.join(__dirname, "preview-entry.js")], bundle: true, outfile: bundle, loader: { ".js": "jsx" }, logLevel: "error",
    plugins: [{ name: "site", setup(b) {
      // No server needed: cover sizes fall back to the site's own copy of the printer numbers.
      b.onResolve({ filter: /^@\/lib\/api$/ }, () => ({ path: "api", namespace: "stub" }));
      b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: 'const off=()=>Promise.reject(new Error("offline"));export const api={get:off,post:off};export const fmtErr=String;' }));
      b.onResolve({ filter: /^@\// }, (a) => { for (const e of ["", ".js", ".jsx"]) { const p = path.join(ROOT, "src", a.path.slice(2)) + e; if (fs.existsSync(p) && fs.statSync(p).isFile()) return { path: p }; } });
    } }],
  });
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split("?")[0]);
    if (u === "/") { r.setHeader("content-type", "text/html"); return r.end('<!doctype html><body><script src="/bundle.js"></script>'); }
    const f = u === "/bundle.js" ? bundle : path.join(PUB, path.normalize(u));
    if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
    r.setHeader("content-type", f.endsWith("js") ? "text/javascript" : "image/webp");
    fs.createReadStream(f).pipe(r);
  }).listen(0);
  const [, , sheet, sel = "all", opt = "{}"] = process.argv, o = JSON.parse(opt);
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: "localhost" } : undefined;
  const b = await chromium.launch({ proxy });
  const open = async () => { const p = await b.newPage(); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction("window.READY"); return p; };
  const pages = await Promise.all([1, 2, 3, 4].map(open));
  let keys = await pages[0].evaluate("window.KEYS");
  if (/^\d+-\d+$/.test(sel)) keys = keys.slice(...sel.split("-").map(Number));
  else if (sel !== "all") keys = keys.filter((k) => sel.split(",").includes(k.slice(2)));
  const shots = {};
  let i = 0;
  const how = sheet ? o : { width: 360, type: "webp", quality: 0.8 };
  await Promise.all(pages.map(async (p) => {
    while (i < keys.length) {
      const k = keys[i++];
      try { shots[k] = await p.evaluate(([key, h]) => window.draw(key, h), [k, how]); } catch (e) { console.error("FAILED", k, e.message.split("\n")[0]); process.exitCode = 1; }
    }
  }));
  if (sheet) {
    const cols = o.cols || 8, w = o.width || 330, p = await b.newPage({ viewport: { width: cols * (w + 10) + 10, height: 800 } });
    await p.setContent(`<body style="margin:0;background:#2b2b2b;font:bold 13px sans-serif;color:#ff0;display:flex;flex-wrap:wrap;align-items:flex-start;gap:10px;padding:10px;box-sizing:border-box">${keys.filter((k) => shots[k]).map((k) => `<div style="width:${w}px"><img src="${shots[k]}" style="width:${w}px;display:block">${o.names === false ? "" : k.slice(2)}</div>`).join("")}`);
    await p.waitForTimeout(300);
    await p.screenshot({ path: sheet, fullPage: true, type: "jpeg", quality: 88 });
  } else {
    fs.mkdirSync(OUT, { recursive: true });
    for (const [k, url] of Object.entries(shots)) fs.writeFileSync(path.join(OUT, `${k}.webp`), Buffer.from(url.split(",")[1], "base64"));
  }
  console.log(`${Object.keys(shots).length} of ${keys.length} drawn`);
  await b.close(); srv.close(); fs.rmSync(tmp, { recursive: true });
})();
