// Films the Cover Studio for the feature pages: real screens, real clicks, no sound.
//   npx craco build && node scripts/prerender-seo.mjs      (makes build/)
//   API=http://localhost:8123 node scripts/cover-art/film.cjs templates|maker [outDir]
// templates -> public/media/cover-templates-demo.mp4 + features/cover-template-designer/img
// maker     -> public/media/cover-maker-demo.mp4     + features/ai-book-cover-maker/img
// API is a practice copy of the backend (never film against customers' data). Needs ffmpeg.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "../.."), B = path.join(ROOT, "build");
const API = process.env.API || "http://localhost:8123";
const which = process.argv[2] || "templates";
const PUB = process.argv[3] || path.join(ROOT, "public");
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2" };

const site = http.createServer((q, r) => {
  const u = decodeURI(q.url.split("?")[0]); let f = path.join(B, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = fs.existsSync(path.join(B, u, "index.html")) && u !== "/" ? path.join(B, u, "index.html") : path.join(B, "app.html");
  r.setHeader("content-type", T[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(r);
}).listen(0);

// A drawn arrow, because a browser screenshot never shows the real one. The chat bubble stays out of the shot.
const pointer = () => {
  const put = () => {
    const s = document.createElement("style"); s.textContent = ".sp-hint-pop,[data-testid=assistant-launcher]{display:none!important}"; document.head.append(s);
    const d = document.createElement("div"); d.id = "film-pointer";
    d.style.cssText = "position:fixed;left:-60px;top:-60px;width:26px;height:26px;z-index:2147483647;pointer-events:none";
    d.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 2l15 11.5-6.6.9 3.8 7-3 1.6-3.7-7.1L4.6 21z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    document.body.append(d);
    addEventListener("mousemove", (e) => { d.style.left = e.clientX - 4 + "px"; d.style.top = e.clientY - 2 + "px"; }, true);
  };
  document.body ? put() : addEventListener("DOMContentLoaded", put);
};

(async () => {
  const O = `http://localhost:${site.address().port}`;
  const b = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: "localhost" } : undefined });
  const open = async (viewport, film) => {
    const c = await b.newContext({ viewport, deviceScaleFactor: 1 }); const p = await c.newPage();
    p.on("pageerror", (e) => console.log("page error:", e.message.slice(0, 200)));
    if (film) await c.addInitScript(pointer);
    await c.route(/107-173-86-88|workers\.dev|googletag|cloudflareinsights|clarity\.ms/, async (rt) => {
      const q = rt.request(), u = new URL(q.url()); if (!u.hostname.startsWith("107")) return rt.abort();
      const cors = { "access-control-allow-origin": O, "access-control-allow-credentials": "true", "access-control-allow-headers": "authorization,content-type,x-requested-with", "access-control-allow-methods": "*" };
      if (q.method() === "OPTIONS") return rt.fulfill({ status: 204, headers: cors });
      const h = { ...q.headers() }; delete h.host; delete h.origin;
      try { const x = await fetch(API + u.pathname + u.search, { method: q.method(), headers: h, body: q.postDataBuffer() || undefined }); await rt.fulfill({ status: x.status, headers: { ...cors, "content-type": x.headers.get("content-type") || "application/json" }, body: Buffer.from(await x.arrayBuffer()) }); } catch { try { await rt.abort(); } catch { /* page closed */ } }
    });
    return p;
  };
  const $ = (k) => `[data-testid=studio-${k}]`;
  const boxes = (p) => p.locator(`${$("words")} input, ${$("words")} textarea`);
  const settle = async (p, ms = 900) => { await p.waitForFunction(() => [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.width && r.top < innerHeight && r.bottom > 0; }).every((i) => i.complete) && ![...document.querySelectorAll("[data-testid^=studio-template-g-]")].some((t) => { const r = t.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && !t.querySelector("img"); }), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(ms); };
  const quiet = (p) => p.addStyleTag({ content: "[data-sonner-toaster],.sp-hint-pop,[data-testid=assistant-launcher]{display:none!important}" });

  // ---- the film: still pictures with a length each, so nothing on screen is sped up or faked
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "film-")); const cut = [];
  let at = [700, 760], p;
  const frame = async (sec) => { const f = path.join(dir, `${String(cut.length).padStart(5, "0")}.png`); await p.screenshot({ path: f }); cut.push([f, sec]); };
  const hold = (sec) => frame(sec);
  const glide = async (x, y, n = 11) => { const [a, c] = at; for (let i = 1; i <= n; i++) { const t = i / n, e = t * t * (3 - 2 * t); await p.mouse.move(a + (x - a) * e, c + (y - c) * e); await frame(1 / 24); } at = [x, y]; };
  const mid = async (loc) => { const r = await loc.boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const tap = async (loc, wait = 1000) => { await loc.scrollIntoViewIfNeeded(); await glide(...await mid(loc)); await frame(0.18); await p.mouse.down(); await p.mouse.up(); await settle(p, wait); };
  const type = async (loc, text) => { await loc.fill(""); const n = Math.min(10, text.length); for (let i = 1; i <= n; i++) { await loc.fill(text.slice(0, Math.ceil((text.length * i) / n))); await p.waitForTimeout(60); await frame(0.08); } };
  const list = async (id, name) => { await tap(p.locator($(id)), 250); await hold(0.4); await tap(p.getByRole("option", { name }).first(), 1300); };
  const make = (name, poster) => {
    const lines = cut.flatMap(([f, s]) => [`file '${f}'`, `duration ${s}`]).concat(`file '${cut[cut.length - 1][0]}'`);
    fs.writeFileSync(path.join(dir, "cut.txt"), lines.join("\n")); fs.mkdirSync(path.join(PUB, "media"), { recursive: true });
    execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", path.join(dir, "cut.txt"), "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-movflags", "+faststart", path.join(PUB, `media/${name}.mp4`)]);
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", poster, "-q:v", "3", path.join(PUB, `media/${name}-poster.jpg`)]);
    console.log(name, cut.length, "pictures,", cut.reduce((a, [, s]) => a + s, 0).toFixed(1), "seconds");
  };
  const start = async (viewport, film, genre, words) => {
    const q = await open(viewport, film); await q.goto(`${O}/cover-studio?genre=${genre}`); await q.waitForSelector(`${$("free-designs")} img`, { timeout: 30000 });
    if (words) { await q.click($("tab-words")); for (let i = 0; i < words.length; i++) await boxes(q).nth(i).fill(words[i]); await q.waitForTimeout(500); await q.click($("tab-templates")); }
    await settle(q, 1200); return q;
  };
  const chip = (q, name) => q.locator($("templates")).getByRole("button", { name, exact: true });
  const shots = (folder) => { const d = path.join(PUB, "features", folder, "img"); fs.mkdirSync(d, { recursive: true }); return (q, n, clip) => q.screenshot({ path: path.join(d, n), quality: 84, type: "jpeg", ...(clip ? { clip } : {}) }); };
  const BIG = { width: 1440, height: 900 }, FILM = { width: 1280, height: 800 };

  if (which === "templates") {
    const W = ["Quiet Money", "Simple habits for a calmer budget", "Dana Reyes", "Money can be boring. That's the good news.", "You don't need a finance degree to stop worrying. Dana Reyes shares ten small habits that helped readers spend calmly, save steadily and sleep better."];
    const film = async () => {
      p = await start(FILM, true, "business", W); await p.mouse.move(...at); await hold(2.6);
      await tap(chip(p, "Romance"), 1200); await hold(2.6);
      await tap(chip(p, "Business"), 1200); await hold(1.2);
      await tap(p.locator($("template-g-paper-hills")), 900); await hold(3); const poster = cut[cut.length - 1][0];
      await tap(p.locator($("template-g-clean-desk")), 900); await hold(3);
      await tap(p.locator($("tab-specs")), 700); await hold(1.4);
      await list("spec-trim", /^5" ?x 8"|^5 x 8|5.? x 8"/); await hold(3.4);
      await tap(p.locator($("tab-templates")), 900); await tap(p.locator($("template-g-first-light")), 900); await hold(3.2);
      make("cover-templates-demo", poster);
    };
    const stills = async () => {
      const q = await start(BIG, false, "business", W), snap = shots("cover-template-designer"); await quiet(q);
      await q.click($("template-g-first-light")); await settle(q); await snap(q, "1-your-title-on-every-template.jpg");
      await chip(q, "Romance").click(); await settle(q, 1300); await snap(q, "2-change-genre.jpg");
      await chip(q, "Business").click(); await q.click($("template-g-paper-hills")); await settle(q, 1300); await snap(q, "3-full-wrap-cover.jpg");
      await q.click($("template-g-clean-desk")); await settle(q, 1300); await snap(q, "4-swap-keeps-words.jpg");
      await q.click($("tab-specs")); await q.click($("spec-trim")); await q.getByRole("option", { name: /^5" ?x 8"|^5 x 8|5.? x 8"/ }).first().click(); await settle(q, 1600); await snap(q, "5-new-size-refits.jpg");
      console.log((await q.locator($("spec-summary")).innerText()).replace(/\s+/g, " ")); console.log((await q.locator($("checks")).first().innerText()).split("\n")[1]);
    };
    await Promise.all([film(), stills()]);
  } else {
    const W = ["The Ember Crown", "", "R. J. Ashford", "One crown. No more lies.", "A young blacksmith finds a crown that burns anyone who lies. To save her fallen kingdom, she must wear it, and tell the truth to the one person who wants her dead."];
    const LOOK = "template-g-broken-sky";
    const film = async () => {
      p = await start(FILM, true, "fantasy"); await p.click($("tab-words")); await p.mouse.move(...at); await hold(1);
      await tap(boxes(p).nth(0), 100); await type(boxes(p).nth(0), W[0]); await hold(0.5);
      await tap(boxes(p).nth(2), 100); await type(boxes(p).nth(2), W[2]); await boxes(p).nth(1).fill("");
      await tap(boxes(p).nth(3), 100); await type(boxes(p).nth(3), W[3]); await tap(boxes(p).nth(4), 100); await type(boxes(p).nth(4), W[4]); await settle(p, 400); await hold(1.2);
      await tap(p.locator($("tab-templates")), 1300); await hold(1.2);
      await tap(p.locator($(LOOK)), 1000); await hold(2.6); const poster = cut[cut.length - 1][0];
      await tap(p.locator($("tab-specs")), 700); await hold(0.8);
      await tap(p.locator($("spec-pages")), 100); await p.fill($("spec-pages"), "450"); await p.keyboard.press("Enter"); await settle(p, 1400); await hold(2.4);
      const y = await titleAt(p, 1.014); await glide(...y); await p.mouse.down(); await glide(y[0] + 95, y[1] + 4, 16); await p.mouse.up(); await settle(p, 400); await hold(0.4); await away(p); await hold(3);
      await glide(y[0] + 95, y[1] + 4, 9); await p.mouse.down(); await glide(y[0], y[1], 16); await p.mouse.up(); await settle(p, 400); await away(p); await hold(2.8);
      make("cover-maker-demo", poster);
    };
    // where the title sits on this design: the middle of the 6 x 9 front, 66% of the way down
    const titleAt = async (q, spine) => { const r = await q.locator($("canvas")).boundingBox(); return [r.x + r.width * (1 - 3.125 / (12.25 + spine)), r.y + r.height * 0.66]; };
    // click the empty back cover, so the print check comes back into view
    const away = async (q, film = true) => { const r = await q.locator($("canvas")).boundingBox(), to = [r.x + r.width * 0.2, r.y + r.height * 0.6]; if (film) await glide(...to, 9); else await q.mouse.move(...to); await q.mouse.down(); await q.mouse.up(); await q.keyboard.press("Escape"); await settle(q, 500); };
    const stills = async () => {
      const q = await start(BIG, false, "fantasy", W), snap = shots("ai-book-cover-maker"); await quiet(q);
      await snap(q, "2-fantasy-templates.jpg");
      await q.click($(LOOK)); await settle(q, 1300); await snap(q, "3-template-applied.jpg");
      await q.click($("tab-ai")); await q.locator($("ai-title")).fill(W[0]); await q.locator($("ai-about")).fill("A young blacksmith finds a crown that burns anyone who lies. Epic fantasy with dragons, a fallen kingdom and a fight to take it back."); await settle(q, 500); await snap(q, "1-ai-designer-idea.jpg");
      await q.click($("tab-specs")); await settle(q, 500); await snap(q, "4-book-specs.jpg");
      const y = await titleAt(q, 0.451); await q.mouse.move(...y); await q.mouse.down(); await q.mouse.move(y[0] + 60, y[1] + 3, { steps: 6 }); await q.mouse.move(y[0] + 110, y[1] + 4, { steps: 6 }); await q.mouse.up(); await away(q, false); await snap(q, "5-print-check-warning.jpg");
      console.log((await q.locator($("checks")).first().innerText()).split("\n").slice(1, 3).join(" ")); await q.click($("undo")); await settle(q, 600);
      await q.getByRole("button", { name: /3D preview/i }).click(); await q.waitForTimeout(2500); const r = await q.getByRole("dialog").boundingBox(); await snap(q, "6-3d-preview.jpg", r); console.log("3d", r);
    };
    await Promise.all([film(), stills()]);
  }
  await b.close(); site.close(); fs.rmSync(dir, { recursive: true, force: true }); process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
