import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { api, fmtErr } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import Nav from "@/components/Nav";
import "./supporters-wall.css";

const day = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const usd = (cents) => `$${(cents / 100).toLocaleString("en-US")}`;

/** Founding Supporters (owner, 2026-12-24): the 30 people who gave $500 or more. Every plate is real and comes from
 * the server, and only appears after the payment is confirmed. Amounts are never shown. */
export default function SupportersWall() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [wall, setWall] = useState(null);
  const [failed, setFailed] = useState(false);
  const [engraving, setEngraving] = useState(null);
  const [mine, setMine] = useState(null);                 // the plate of someone who just paid
  const [waiting, setWaiting] = useState(!!params.get("session_id"));
  const [amount, setAmount] = useState(null);
  const [other, setOther] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const known = useRef(null), form = useRef(null);

  const load = useCallback(() => api.get("/supporters").then(({ data }) => {
    if (known.current != null && data.newest && data.newest !== known.current) setEngraving(data.newest);
    known.current = data.newest || 0;
    setWall(data);
  }).catch(() => setFailed(true)), []);

  useEffect(() => {
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 45000);
    return () => clearInterval(t);
  }, [load]);

  // The newest name is engraved when its plate first comes into view.
  useEffect(() => {
    const el = wall?.newest && document.getElementById(`plate-${wall.newest}`);
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setEngraving(wall.newest); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [wall?.newest]);

  // Back from paying: wait for the payment company's yes, then show them their plate.
  const sid = params.get("session_id");
  useEffect(() => {
    if (!sid) return undefined;
    let stop = false, tries = 0;
    const check = async () => {
      if (stop) return;
      try {
        const { data } = await api.get(`/payments/status/${sid}`);
        if (data.payment_status === "paid") {
          const { data: me } = await api.get(`/supporters/paid/${sid}`);
          await load();
          if (stop) return;
          setMine(me); setWaiting(false); setParams({}, { replace: true });
          setTimeout(() => document.getElementById(`plate-${me.number}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 900);
          return;
        }
      } catch { /* try again */ }
      if (++tries < 25) setTimeout(check, 2000);
      else setWaiting("slow");
    };
    check();
    return () => { stop = true; };
  }, [sid]); // eslint-disable-line react-hooks/exhaustive-deps

  const min = wall?.min_cents, presets = min ? [min, min * 2, min * 5] : [];
  const cents = amount === "other" ? Math.round(Number(other) * 100) || 0 : amount ?? min;
  const place = cents >= min;                             // smaller gifts are welcome, but only this much gets a nameplate
  const contribute = async (e) => {
    e.preventDefault();
    if (cents < wall.gift_min_cents) { toast.error("Please enter an amount."); return; }
    setBusy(true);
    try {
      const { data } = await api.post("/supporters/contribute", { amount_cents: cents, name: place ? name : "", origin_url: window.location.origin });
      window.location.href = data.checkout_url;
    } catch (err) { toast.error(fmtErr(err.response?.data?.detail)); setBusy(false); }
  };
  const ownerSet = async (number, now) => {
    const next = window.prompt(number ? `Name on plate No. ${number} (leave empty to take it off):` : "Name of someone who already gave $500 or more another way:", now || "");
    if (next === null || (!number && !next.trim())) return;
    try { await api.post(number ? `/supporters/${number}/name` : "/supporters/by-hand", { name: next }); await load(); } catch (err) { toast.error(fmtErr(err.response?.data?.detail)); }
  };

  const total = wall?.total || 30, by = Object.fromEntries((wall?.supporters || []).map((s) => [s.number, s]));
  const next = wall && wall.left > 0 ? total - wall.left + 1 : null;
  const toForm = () => form.current?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <div className="sw">
      <Nav />
      <main className="px-3 sm:px-6 pt-8 pb-20">
        <div className="sw-hall" data-testid="supporters-wall">
          <header className="sw-head">
            <svg className="sw-crest" viewBox="0 0 120 120" width="118" height="118" aria-hidden="true">
              <defs><linearGradient id="swm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".3" stopColor="#aeb3b8" /><stop offset=".52" stopColor="#fafbfb" /><stop offset=".75" stopColor="#8b9197" /><stop offset="1" stopColor="#eef0f1" /></linearGradient></defs>
              {Array.from({ length: 30 }, (_, i) => <rect key={i} x="59" y="2" width="2" height={i % 5 ? 7 : 12} fill="url(#swm)" transform={`rotate(${i * 12} 60 60)`} />)}
              <path d="M60 17 103 60 60 103 17 60Z" fill="#060606" stroke="url(#swm)" strokeWidth="3" />
              <path d="M60 26 94 60 60 94 26 60Z" fill="none" stroke="#34d399" strokeWidth="1.2" />
              <path d="M44 51l-3-13 9 6 10-12 10 12 9-6-3 13z" fill="url(#swm)" />
              <text x="60" y="76" textAnchor="middle" fill="url(#swm)" fontFamily="Cinzel, Georgia, serif" fontWeight="900" fontSize="24">{total}</text>
            </svg>
            <h1 className="sw-roman sw-title">Founding Supporters</h1>
            <div className="sw-rule"><i /></div>
            <p className="max-w-xl mx-auto text-lg leading-relaxed text-neutral-200">Thirty people who believed in Legenddary SparkPrep early enough to help build it. Their names stay here for life.</p>
            {wall && <p className="mt-4 font-semibold text-emerald-300" data-testid="supporters-left">{wall.left > 0 ? `${wall.left} of ${total} places are open.` : `All ${total} places are taken. Thank you.`}</p>}
            {waiting && <p className="mt-6 text-neutral-200" role="status">{waiting === "slow" ? "Your payment is taking longer than usual to confirm. If you paid, your nameplate will appear here by itself." : "Confirming your payment…"}</p>}
            {mine && <p className="mt-6 text-lg font-semibold" role="status" data-testid="supporter-thanks">{mine.number ? `Thank you. You are Founding Supporter No. ${mine.number}.` : "Thank you. Your contribution is truly appreciated."}</p>}
            {!mine && !waiting && wall?.left > 0 && <button type="button" onClick={toForm} className="btn-spark mt-7 px-8 py-4 font-semibold rounded" data-testid="supporter-start">Become a Founding Supporter</button>}
            {failed && !wall && <p className="mt-6 text-sm">The names couldn't load. Please refresh the page.</p>}
          </header>

          <div className="sw-plates">
            {Array.from({ length: total }, (_, k) => {
              const i = k + 1, s = by[i];
              if (!s) {
                return (
                  <div key={i} className={`sw-plate open ${i === next ? "next" : ""}`}>
                    <span className="sw-roman sw-num">{i}</span>
                    {i === next && <button type="button" onClick={toForm}>The next name goes here</button>}
                  </div>
                );
              }
              return (
                <div key={i} id={`plate-${i}`} data-testid={`plate-${i}`} className={`sw-plate set ${mine?.number === i ? "mine" : ""} ${engraving === i && s.name ? "engrave" : ""}`}>
                  <span className="sw-roman sw-num">No. {i}</span>
                  {s.name ? <span className={`sw-roman sw-name ${s.name.length > 18 ? "long" : ""}`}>{s.name}</span> : <span className="sw-roman sw-name quiet">Founding Supporter</span>}
                  {s.joined && <time className="sw-roman sw-date" dateTime={s.joined}>{day(s.joined)}</time>}
                  <span className="sw-beam" /><span className="sw-glint" />
                  {user?.is_admin && <button type="button" className="sw-edit" onClick={() => ownerSet(i, s.name)}>Edit</button>}
                </div>
              );
            })}
          </div>

          {wall?.left > 0 && (
            <form className="sw-form" ref={form} onSubmit={contribute} data-testid="supporter-form">
              <h2 className="sw-roman text-2xl font-bold text-center">Founding Supporter Contribution</h2>
              <p className="mt-2 text-center text-neutral-300">One time. Only the first {total} people get a place.</p>
              <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Amount">
                {presets.map((c) => <button key={c} type="button" className={`sw-amt ${amount !== "other" && cents === c ? "on" : ""}`} aria-pressed={amount !== "other" && cents === c} onClick={() => setAmount(c)}>{usd(c)}</button>)}
                <button type="button" className={`sw-amt ${amount === "other" ? "on" : ""}`} aria-pressed={amount === "other"} onClick={() => setAmount("other")}>Other</button>
              </div>
              {amount === "other" && <input className="mt-3" type="number" inputMode="decimal" min={wall.gift_min_cents / 100} max={wall.max_cents / 100} step="1" value={other} onChange={(e) => setOther(e.target.value)} placeholder="Amount in dollars" aria-label="Amount in dollars" autoFocus aria-describedby="sw-other-note" data-testid="supporter-other" />}
              {amount === "other" && <p id="sw-other-note" className="mt-3 text-sm leading-relaxed text-neutral-300" data-testid="supporter-other-note">All donations are accepted and appreciated. But to receive a place on this rare wall, with limited availability, where your name will be etched into history, the minimum supporting donation is {usd(min)}.</p>}
              {(place || !cents) && <>
              <label className="block mt-5 font-semibold" htmlFor="sw-name">Name for your nameplate</label>
              <input id="sw-name" className="mt-2" value={name} maxLength={32} onChange={(e) => setName(e.target.value)} placeholder="Your name, pen name or company" autoComplete="off" data-testid="supporter-name" />
              <p className="mt-2 text-sm text-neutral-400">Everyone who visits will see this name and the date. We never show the amount. Leave it blank to stay unnamed.</p>
              </>}
              {!place && cents > 0 && <p className="mt-4 text-sm font-semibold" data-testid="supporter-no-place">{usd(cents)} is a gift without a place on the wall.</p>}
              <button type="submit" disabled={busy} className="btn-spark w-full mt-6 py-4 font-semibold rounded disabled:opacity-50" data-testid="supporter-pay">{busy ? "Opening checkout…" : cents > 0 ? `Contribute ${usd(cents)}` : "Contribute"}</button>
              <p className="mt-4 text-sm text-neutral-400">Your money helps build and run SparkPrep. SparkPrep is a business, not a charity, so this isn't tax-deductible, and it doesn't buy a share of the company.</p>
            </form>
          )}
          {user?.is_admin && wall?.left > 0 && <p className="text-center mt-6 relative z-[1]"><button type="button" className="underline text-sm" onClick={() => ownerSet(null)} data-testid="supporter-by-hand">Owner: add someone who paid another way</button></p>}
        </div>
        <p className="text-center mt-10 text-neutral-400">See also <Link to="/founders" className="underline text-neutral-200">the Founders' Wall</Link>, for our first 100 members.</p>
      </main>
    </div>
  );
}
