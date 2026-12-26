// Runs in a headless browser (see previews.cjs): draws a gallery design with the Cover Studio's own code.
import { StaticCanvas } from "fabric";
import { makeObjects, fitOneLine, fitBox, settle, PPI } from "@/lib/coverStudio/engine";
import { buildTemplate } from "@/lib/coverStudio/templates";
import { GALLERY } from "@/lib/coverStudio/gallery";
import { loadFonts } from "@/lib/coverStudio/fonts";
import { loadGeometry, panelsOf } from "@/lib/coverStudio/specs";

window.KEYS = GALLERY.map((d) => d.key);
window.draw = async (key, { width = 330, wrap = false, specs = {}, words = null, quality = 0.9, type = "jpeg" } = {}) => {
  const geo = await loadGeometry({ platform: "kdp", binding: "paperback", trim_size: "6x9", paper_type: "white_50lb", page_count: 260, ...specs });
  const d = GALLERY.find((x) => x.key === key);
  const { objects, template } = buildTemplate(key, geo, words || {
    title: d.sample.title, subtitle: d.sample.subtitle, author: "Jordan Rivers", tagline: "Some doors should stay closed.",
    blurb: "When the letter came, she burned it. Then the second one came, and a third, each in the same careful hand.\n\nTwenty years after she left, the town still remembers her name, and somebody there still wants her back.",
    bio: "Jordan Rivers lives in California with two dogs and too many books.",
  });
  await loadFonts(template.fonts);
  const fc = geo.full_cover, c = new StaticCanvas(document.createElement("canvas"), { renderOnAddRemove: false, enableRetinaScaling: false });
  c.setDimensions({ width: fc.total_width * PPI, height: fc.total_height * PPI });
  const made = await makeObjects(objects, geo, { small: true });
  made.forEach((o) => { fitOneLine(o); fitBox(o); c.add(o); });
  settle(made);
  c.renderAll();
  const T = (geo.bleed || 0.125);
  const F = panelsOf(fc).find((p) => p.key === "front");
  // The front as the reader sees it: trimmed, without the bleed.
  const V = wrap ? { x: 0, y: 0, w: fc.total_width, h: fc.total_height } : { x: F.x, y: F.y + T, w: F.w - T, h: F.h - T * 2 };
  const url = c.toDataURL({ format: type, quality, enableRetinaScaling: false, left: V.x * PPI, top: V.y * PPI, width: V.w * PPI, height: V.h * PPI, multiplier: width / (V.w * PPI) });
  c.dispose();
  return url;
};
window.READY = true;
