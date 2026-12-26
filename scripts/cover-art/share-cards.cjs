// Share pictures (what shows when a link is posted): real covers from the gallery on black and platinum.
//   node scripts/cover-art/share-cards.cjs      (after previews.cjs)
const { chromium } = require("playwright"); const fs = require("fs"), path = require("path");
const P = path.join(__dirname, "../../public"), uri = (f, t) => `data:image/${t};base64,${fs.readFileSync(path.join(P, f)).toString("base64")}`;
const cover = (k) => uri(`templates/img/g-${k}.webp`, "webp"), logo = uri("brand/sparkprep-logo-platinum-small.webp", "webp");
const CARDS = {
  "features/cover-template-designer/img/social-card.jpg": ["Free book cover<br>templates", "30 free for everybody. Sized to your book for<br>Amazon KDP, IngramSpark, B&amp;N Press and Lulu.", ["old-roses", "first-light", "coffee-first", "blood-moon", "clearing"]],
  "features/ai-book-cover-maker/img/social-card.jpg": ["Make your<br>book cover", "Front, spine and back, sized to your<br>printer's rules. A print check watches<br>while you design.", ["totality", "paper-hills", "broken-sky", "sleepy-moon", "in-the-mist"]],
};
(async () => {
  const b = await chromium.launch();
  for (const [out, [h, t, covers]] of Object.entries(CARDS)) {
    const p = await b.newPage({ viewport: { width: 1200, height: 628 } });
    await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{width:1200px;height:628px;background:radial-gradient(900px 600px at 78% 45%,#2b2d31,#0b0b0c 70%);font-family:Inter,Arial,sans-serif;color:#fff;overflow:hidden;position:relative}
      .l{position:absolute;left:60px;top:54px;width:560px}.l img{height:112px}h1{font-size:68px;line-height:1.04;letter-spacing:-2px;margin:34px 0 22px;background:linear-gradient(180deg,#fff,#b9bcc2);-webkit-background-clip:text;color:transparent;padding-bottom:6px}p{font-size:23px;line-height:1.45;color:#d6d8dc}.u{position:absolute;left:60px;bottom:46px;font-size:21px;color:#aeb2b9;letter-spacing:.4px}
      .c{position:absolute;border-radius:5px;box-shadow:0 22px 50px #000c,0 0 0 1px #ffffff22}</style>
      <div class="l"><img src="${logo}"><h1>${h}</h1><p>${t}</p></div><div class="u">sparkprep.legenddary.com</div>
      ${[[0, 612, 196, -13, 188], [4, 992, 196, 13, 188], [1, 690, 142, -7, 218], [3, 888, 142, 7, 218], [2, 771, 92, 0, 260]].map(([i, x, y, r, w]) => `<img class="c" src="${cover(covers[i])}" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${r}deg)">`).join("")}`);
    await p.waitForTimeout(300); await p.screenshot({ path: path.join(P, out), type: "jpeg", quality: 88 }); console.log(out);
  }
  await b.close();
})();
