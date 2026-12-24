import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { api, fmtErr } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { usePricing } from "@/lib/pricing";
import Nav from "@/components/Nav";
import "./founders-wall.css";

const day = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const STRIKE = 0.13;                                       // seconds between letters

/** A name on a stone. While `carving`, each letter is struck in one after another with chips falling. */
function CarvedName({ name, carving }) {
  const cls = `fw-roman fw-cut fw-name ${name.length > 18 ? "long" : ""}`;
  if (!carving) return <span className={cls}>{name}</span>;
  let n = 0;
  return (
    <span className={`${cls} fw-carving`} aria-label={name} role="text">
      {name.split(" ").map((word, w) => (
        <span key={w} aria-hidden="true">{w > 0 && " "}<span className="fw-word">
          {[...word].map((ch, c) => {
            const k = n++;
            return (
              <span key={c} className="fw-l" style={{ "--d": `${0.35 + k * STRIKE}s` }}>{ch}
                {[0, 1, 2, 3, 4].map((p) => <i key={p} style={{ "--x": `${((k * 7 + p * 13) % 45) - 22}px`, "--s": `${2 + ((k + p) % 4)}px` }} />)}
              </span>
            );
          })}
        </span></span>
      ))}
    </span>
  );
}

/** The Founders' Wall (owner, 2026-12-24): a public stone wall with a place for each of the first 100 members.
 * Every name and number is real and comes from the server. A name only appears if its owner put it there. */
export default function FoundersWall() {
  const { user } = useAuth();
  const pricing = usePricing();
  const [wall, setWall] = useState(null);
  const [failed, setFailed] = useState(false);
  const [me, setMe] = useState(null);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [carving, setCarving] = useState(null);           // the stone being carved right now
  const known = useRef(null), box = useRef(null);

  const load = useCallback(() => api.get("/studio/wall").then(({ data }) => {
    const names = Object.fromEntries(data.founders.filter((f) => f.name).map((f) => [f.number, f.name]));
    // A name that appeared while someone is watching is carved in front of them.
    if (known.current) {
      const fresh = Object.keys(names).find((k) => known.current[k] !== names[k]);
      if (fresh) setCarving(Number(fresh));
    }
    known.current = names;
    setWall(data);
    return data;
  }).catch(() => setFailed(true)), []);

  useEffect(() => {
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 45000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    if (!user) { setMe(null); return; }
    api.get("/studio/wall/me").then(({ data }) => { setMe(data); setName(data.name || ""); }).catch(() => {});
  }, [user]);

  // The newest name is carved in when its stone first scrolls into view.
  useEffect(() => {
    const el = wall?.newest && document.getElementById(`stone-${wall.newest}`);
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setCarving(wall.newest); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [wall?.newest]);

  // Links like /founders#stone-7 go straight to that stone.
  const ready = !!wall;
  useEffect(() => {
    if (ready && /^#stone-\d+$/.test(window.location.hash)) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "center" });
  }, [ready]);

  const save = async (value) => {
    setBusy(true);
    try {
      const { data } = await api.post("/studio/wall/name", { name: value });
      setMe({ ...me, name: data.name }); setName(data.name || ""); setEditing(false); setCarving(null);
      await load();
      if (data.name) {
        document.getElementById(`stone-${data.number}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => setCarving(data.number), 700);
      } else toast.success("Your name is off the wall. Your stone is still yours.");
    } catch (e) {
      toast.error(fmtErr(e.response?.data?.detail));
    } finally {
      setBusy(false);
    }
  };
  const share = async () => {
    const url = `${window.location.origin}/founders#stone-${me.number}`;
    try {
      if (navigator.share) await navigator.share({ title: "My name is on the Founders' Wall", url });
      else { await navigator.clipboard.writeText(url); toast.success("Link copied."); }
    } catch { /* they closed the share box */ }
  };
  const clear = async (number) => {
    if (!window.confirm(`Take the name off stone No. ${number}?`)) return;
    try { await api.post(`/studio/wall/${number}/clear`); known.current = null; await load(); } catch (e) { toast.error(fmtErr(e.response?.data?.detail)); }
  };

  const torch = (e) => {
    const r = box.current.getBoundingClientRect();
    box.current.style.setProperty("--fx", `${e.clientX - r.left}px`);
    box.current.style.setProperty("--fy", `${e.clientY - r.top}px`);
  };

  const total = wall?.total || 100;
  const by = useMemo(() => Object.fromEntries((wall?.founders || []).map((f) => [f.number, f])), [wall]);
  const next = wall && wall.left > 0 ? total - wall.left + 1 : null;
  const offer = pricing?.founding;

  // Laid like real stonework: rows of five, then four with a half stone at each end, and No. 100 across the bottom.
  const stones = [];
  for (let i = 1; i <= total; i++) {
    const f = by[i], at = (i - 1) % 9, pos = { "--bx": `${(i * 173) % 700}px`, "--by": `${(i * 97) % 700}px` };
    if (at === 5 && i < total) stones.push(<div key={`a${i}`} className="fw-blank" style={pos} aria-hidden="true" />);
    stones.push(
      <div key={i} id={`stone-${i}`} data-testid={`stone-${i}`} style={{ ...pos, "--hits": f?.name ? Math.min(24, f.name.length) : 0 }}
           className={`fw-stone ${f ? "" : "open"} ${i === next ? "next" : ""} ${me?.number === i ? "mine" : ""} ${i === total ? "last" : ""} ${i === total - 1 ? "pair" : ""} ${carving === i && f?.name ? "struck" : ""}`}>
        <span className="fw-roman fw-num">{f ? `No. ${i}` : i}</span>
        {f?.name && <CarvedName key={`${f.name}${carving === i}`} name={f.name} carving={carving === i} />}
        {f?.name && f.joined && (
          <time key={`d${carving === i}`} dateTime={f.joined} className={`fw-roman fw-cut fw-date ${carving === i ? "fw-date-in" : ""}`}
                style={{ "--d": `${0.6 + f.name.length * STRIKE}s` }}>{day(f.joined)}</time>
        )}
        {f && !f.name && <span className="fw-roman fw-cut fw-unnamed">Founding Member</span>}
        {i === next && <Link to="/pricing">Next name goes here</Link>}
        {f?.name && me?.is_owner && <button type="button" className="fw-remove" onClick={() => clear(i)}>Remove</button>}
      </div>
    );
    if (at === 8) stones.push(<div key={`b${i}`} className="fw-blank" style={{ "--bx": pos["--by"], "--by": pos["--bx"] }} aria-hidden="true" />);
  }

  return (
    <div className="fw">
      <Nav />
      <main className="px-3 sm:px-6 pt-8 pb-20">
        <div className="fw-wall" ref={box} onPointerMove={torch} data-testid="founders-wall">
          <div className="fw-pillar l" /><div className="fw-pillar r" />
          <header className="fw-lintel">
            <h1 className="fw-roman fw-cut fw-title">The Founders' Wall</h1>
            <p className="fw-sub">The first {total} members of Legenddary SparkPrep, carved in stone. One stone each, in the order they joined, with the day they made history.</p>
            {wall && <p className="mt-4 font-semibold text-emerald-300" style={{ textShadow: "0 1px 4px #000" }} data-testid="wall-left">{wall.left > 0 ? `${wall.left} of ${total} stones are still open.` : `All ${total} stones are taken.`}</p>}
            {me?.number && (
              <div className="mt-7 mx-auto max-w-lg bg-black/75 border border-white/25 rounded-lg p-5" data-testid="wall-mine">
                {me.name && !editing ? (
                  <>
                    <p className="font-semibold">You're No. {me.number}. Your name is in the stone.</p>
                    <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm underline">
                      <a href={`#stone-${me.number}`}>See my stone</a>
                      <button type="button" onClick={share}>Share my stone</button>
                      <button type="button" onClick={() => setEditing(true)}>Change it</button>
                      <button type="button" disabled={busy} onClick={() => save("")}>Take it off</button>
                    </div>
                  </>
                ) : (
                  <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) save(name); }}>
                    <label htmlFor="wall-name" className="font-semibold block">Stone No. {me.number} is yours. What name should we carve?</label>
                    <div className="mt-3 flex flex-col sm:flex-row gap-2">
                      <input id="wall-name" value={name} maxLength={32} onChange={(e) => setName(e.target.value)} placeholder="Your name or pen name" autoComplete="off"
                             className="flex-1 bg-black border border-white/40 rounded px-4 py-3 text-white placeholder:text-neutral-500" data-testid="wall-name" />
                      <button type="submit" disabled={busy || !name.trim()} className="btn-spark px-6 py-3 font-semibold rounded disabled:opacity-50" data-testid="wall-carve">{busy ? "Carving…" : "Carve it"}</button>
                    </div>
                    <p className="mt-3 text-sm text-neutral-300">Everyone who visits this page will see it, with the day you joined under it. You can change it or take it off any time.</p>
                  </form>
                )}
              </div>
            )}
            {!me?.number && offer?.left > 0 && (
              <div className="mt-7">
                <Link to="/pricing" className="btn-spark inline-block px-8 py-4 font-semibold rounded" data-testid="wall-join">Get your name on the wall</Link>
                <p className="mt-3 text-sm text-neutral-200" style={{ textShadow: "0 1px 4px #000" }}>Founding members also get {offer.percent}% off everything on SparkPrep.<br />Stay {offer.stone_months} paid months and it's yours for life.</p>
              </div>
            )}
            {failed && !wall && <p className="mt-6 text-sm">The names couldn't load. Please refresh the page.</p>}
          </header>
          <div className="fw-stones">{stones}</div>
          <div className="fw-floor" />
        </div>
        <p className="text-center mt-10 text-neutral-400">See also our <Link to="/supporters" className="underline text-neutral-200">Founding Supporters</Link>, the 30 people who helped build SparkPrep.</p>
      </main>
    </div>
  );
}
