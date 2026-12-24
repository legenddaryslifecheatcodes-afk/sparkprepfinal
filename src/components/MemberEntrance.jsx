import { useCallback, useEffect, useRef, useState } from "react";
import MemberBadge from "@/components/MemberBadge";

const CHARGE = 650, FLY = 1250, BUILD = 1700, REVEAL = 750;     // ms: badge shakes, blows apart, rebuilds, page shows
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 4));
const COLORS = ["#ffffff", "#d8d8d8", "#a6a6a6", "#f4f4f4", "#34d399"];

/** Points along the outlines of what is really on the members' page, so the pieces land where the page is. */
function pageOutline(root, max) {
  const boxes = [];
  root.querySelectorAll(".st-card, .st-btn, .st-tab, .st-member-badge, .st-rule, h1, h2, nav").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width > 8 && r.bottom > 0 && r.top < window.innerHeight) boxes.push({ x: r.left, y: r.top, w: r.width, h: r.height, text: /^H[12]$/.test(el.tagName) });
  });
  const total = boxes.reduce((s, b) => s + 2 * (b.w + b.h), 0) || 1;
  const pts = [];
  boxes.forEach((b) => {
    const n = Math.max(6, Math.round((max * 2 * (b.w + b.h)) / total));
    for (let i = 0; i < n; i++) {
      if (b.text) { pts.push([b.x + Math.random() * b.w, b.y + Math.random() * b.h]); continue; }
      let d = (i / n) * 2 * (b.w + b.h);
      if (d < b.w) pts.push([b.x + d, b.y]);
      else if ((d -= b.w) < b.h) pts.push([b.x + b.w, b.y + d]);
      else if ((d -= b.h) < b.w) pts.push([b.x + b.w - d, b.y + b.h]);
      else pts.push([b.x, b.y + b.h - (d - b.w)]);
    }
  });
  return pts;
}

async function badgePicture(svg, px) {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = c.height = px;
  c.getContext("2d").drawImage(img, 0, 0, px, px);
  return c;
}

/** The big entrance (owner, 2026-12-24): the new member presses Enter, their badge blows apart, and the pieces
 * fly back together as the members' area. One soft flash only (no strobing), a Skip button, and people who asked
 * their device for less motion just get a fade. */
export default function MemberEntrance({ badge, onDone }) {
  const [phase, setPhase] = useState("ready");                  // ready -> charge -> burst -> reveal
  const canvas = useRef(null), svg = useRef(null), btn = useRef(null), started = useRef(false), raf = useRef(0), timers = useRef([]);
  const done = useRef(onDone);
  done.current = onDone;
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);
    btn.current?.focus();
    return () => { document.body.style.overflow = before; cancelAnimationFrame(raf.current); timers.current.forEach(clearTimeout); };
  }, []);

  const finish = useCallback(() => { setPhase("reveal"); later(() => done.current(), REVEAL); }, []);

  const go = useCallback(async () => {
    if (started.current) return;
    started.current = true;
    const cv = canvas.current, ctx = cv?.getContext("2d");
    if (!ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return; }
    setPhase("charge");
    const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, W < 700 ? 1.5 : 2);
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.scale(dpr, dpr);
    const box = svg.current.getBoundingClientRect(), cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    let pic = null;
    try { pic = await badgePicture(svg.current, Math.round(box.width * 2)); } catch { /* plain pieces still work */ }
    const targets = pageOutline(document.querySelector(".studio-root") || document.body, W < 700 ? 900 : 1900);
    const grid = 22, piece = box.width / grid, bits = [];
    targets.forEach((t, i) => {
      const gx = i % grid, gy = Math.floor(i / grid) % grid;
      const x = box.left + (gx + 0.5) * piece, y = box.top + (gy + 0.5) * piece;
      const ang = Math.atan2(y - cy, x - cx) + (Math.random() - 0.5) * 0.9, power = (0.25 + Math.random()) * Math.max(W, H) * 0.62;
      bits.push({ x, y, dx: Math.cos(ang) * power, dy: Math.sin(ang) * power, z: Math.random() * 2.4, tx: t[0], ty: t[1], shard: !!pic && i < grid * grid,
        sx: gx, sy: gy, rot: Math.random() * 6.3, spin: (Math.random() - 0.5) * 14, wait: Math.random() * 0.35, size: 1.4 + Math.random() * 2.6, color: COLORS[i % COLORS.length] });
    });
    later(() => {
      setPhase("burst");
      const t0 = performance.now(), src = pic ? pic.width / grid : 0;
      let shown = false;
      const frame = (now) => {
        const t = now - t0;
        ctx.clearRect(0, 0, W, H);
        for (let k = 0; k < 3; k++) {                            // shock waves
          const p = (t - k * 130) / 900;
          if (p > 0 && p < 1) {
            ctx.beginPath(); ctx.arc(cx, cy, ease(p) * Math.max(W, H) * (0.75 - k * 0.12), 0, 6.3);
            ctx.strokeStyle = k === 1 ? `rgba(52,211,153,${0.8 * (1 - p)})` : `rgba(240,240,240,${0.7 * (1 - p)})`;
            ctx.lineWidth = 14 * (1 - p) + 1; ctx.stroke();
          }
        }
        const back = (t - FLY) / BUILD;
        for (const b of bits) {
          const out = ease(t / FLY), home = Math.max(0, Math.min(1, (back - b.wait) / 0.65)), h = home * home * (3 - 2 * home);
          const swirl = (1 - h) * Math.max(0, back) * 1.6, ox = b.dx * out, oy = b.dy * out;
          const fx = cx + (b.x - cx) + ox * Math.cos(swirl) - oy * Math.sin(swirl), fy = cy + (b.y - cy) + ox * Math.sin(swirl) + oy * Math.cos(swirl);
          const x = fx + (b.tx - fx) * h, y = fy + (b.ty - fy) * h, near = 1 + b.z * out * (1 - h);
          const s = b.shard ? piece * near * (1 - h) + b.size * h : b.size * (0.4 + 0.6 * near);
          ctx.save();
          ctx.translate(x, y); ctx.rotate(b.rot * out * (1 - h) + (b.spin * t * (1 - h)) / 2500);
          if (b.shard && h < 0.9) ctx.drawImage(pic, b.sx * src, b.sy * src, src, src, -s / 2, -s / 2, s, s);
          else { ctx.fillStyle = b.color; ctx.fillRect(-s / 2, -s / 2, s, s); }
          ctx.restore();
        }
        if (!shown && t > FLY + BUILD) { shown = true; finish(); }
        if (t < FLY + BUILD + REVEAL) raf.current = requestAnimationFrame(frame);
      };
      raf.current = requestAnimationFrame(frame);
    }, CHARGE);
  }, [finish]);

  useEffect(() => {
    const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [go]);

  const intro = phase === "ready" || phase === "charge";
  return (
    <div className={`me-root me-${phase}`} role="dialog" aria-modal="true" aria-label="Welcome to the members' area" data-testid="member-entrance">
      <style>{CSS}</style>
      <canvas ref={canvas} className="me-canvas" aria-hidden="true" />
      {intro && (
        <div className="me-stage">
          <div className="me-badge"><MemberBadge badge={badge} size={240} svgRef={svg} /></div>
          <div className="me-words">
            <h2>{badge.founding && badge.number ? `You're Founding Member No. ${badge.number}.` : "Welcome to the members' area."}</h2>
            <p>{badge.founding && badge.number ? "One of the first 100. This number is yours for good." : badge.number ? `You're member No. ${badge.number}. This badge is yours.` : "This is what your new members see."}</p>
            <button ref={btn} type="button" onClick={go} data-testid="member-entrance-go"><span className="me-key">Press Enter</span><span className="me-tap">Tap to enter</span></button>
          </div>
        </div>
      )}
      {phase === "burst" && <div className="me-flash" />}
      {phase !== "reveal" && <button type="button" className="me-skip" onClick={finish} data-testid="member-entrance-skip">Skip</button>}
    </div>
  );
}

const CSS = `
.me-root{position:fixed;inset:0;z-index:200;background:radial-gradient(circle at 50% 42%,#1b1b1b 0,#000 62%);color:#f4f4f4;overflow:hidden;transition:background-color .7s ease}
.me-root.me-reveal{animation:me-out ${REVEAL}ms ease forwards;pointer-events:none}
.me-canvas{position:absolute;inset:0;width:100%;height:100%}
.me-stage{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:30px;padding:24px;text-align:center}
.me-badge{filter:drop-shadow(0 0 34px rgba(52,211,153,.45)) drop-shadow(0 0 70px rgba(255,255,255,.18));animation:me-float 3.2s ease-in-out infinite}
.me-words{transition:opacity .3s ease}
.me-words h2{font-family:Fraunces,Georgia,serif;font-weight:600;font-size:clamp(28px,5vw,46px);line-height:1.1;margin:0}
.me-words p{color:#b4b4b4;margin:12px 0 26px;font-size:17px}
.me-words button{border-radius:999px;border:2px solid #34d399;background:linear-gradient(180deg,#fff,#b8b8b8);color:#111;font-weight:700;font-size:17px;padding:15px 38px;box-shadow:0 0 34px -6px rgba(52,211,153,.8)}
.me-words button:focus-visible{outline:3px solid #fff;outline-offset:4px}
.me-tap{display:none}
@media (hover:none){.me-key{display:none}.me-tap{display:inline}}
.me-charge .me-words{opacity:0}
.me-charge .me-badge{animation:me-shake .09s linear infinite;filter:drop-shadow(0 0 60px rgba(52,211,153,.95)) drop-shadow(0 0 90px rgba(255,255,255,.6))}
.me-flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,rgba(255,255,255,.85),rgba(210,255,236,.25) 45%,transparent 75%);animation:me-out .7s ease-out forwards;pointer-events:none}
.me-skip{position:absolute;right:18px;bottom:16px;color:#8a8a8a;font-size:14px;padding:8px 12px}
.me-skip:hover{color:#fff}
@keyframes me-float{50%{transform:translateY(-9px)}}
@keyframes me-shake{0%{transform:translate(-3px,2px) scale(.96)}50%{transform:translate(3px,-2px) scale(.95)}100%{transform:translate(-2px,-3px) scale(.94)}}
@keyframes me-out{to{opacity:0}}
@media (prefers-reduced-motion:reduce){.me-badge{animation:none!important}}
`;
