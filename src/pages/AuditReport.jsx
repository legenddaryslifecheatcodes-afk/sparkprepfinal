import { useEffect, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { api, fmtErr, API_URL } from "@/lib/api";
import Nav from "@/components/Nav";
import { toast } from "sonner";
import { Check, AlertTriangle, XCircle, MapPin, BookOpen, Wrench, CheckCircle2 } from "lucide-react";
import { usePricing, money, isBookModel } from "@/lib/pricing";
import ScreenOnlyGuard from "@/components/ScreenOnlyGuard";
import { BOOK10_CODE, BOOK10_ENDS, BOOK10_ENDS_LABEL, BOOK10_OFF_CENTS, book10Active } from "@/lib/book10";

const sevIcon = (s) => s === "pass" ? <Check className="w-4 h-4" /> : s === "warning" ? <AlertTriangle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />;
const sevClass = (s) => s === "pass" ? "text-emerald-400 border-emerald-400/30 bg-emerald-500/10" : s === "warning" ? "text-amber-400 border-amber-400/30 bg-amber-500/10" : "text-red-400 border-red-400/30 bg-red-500/10";

// Live countdown to the real BOOK10 deadline (the same moment the Stripe code expires).
function Book10Offer({ pricing }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (!book10Active(now)) return null;
  const left = Math.max(0, BOOK10_ENDS - now);
  const h = Math.floor(left / 3600000), m = Math.floor((left % 3600000) / 60000), sec = Math.floor((left % 60000) / 1000);
  const pad = (n) => String(n).padStart(2, "0");
  const book = pricing?.book;
  return (
    <div className="mt-5 border border-dashed border-[#E5C158] bg-black/40 p-4 md:p-5" data-testid="book10-offer">
      <div className="font-display font-black text-2xl md:text-3xl text-[#E5C158] tracking-tight">$10 off your book. 72 hours only.</div>
      <p className="text-neutral-200 mt-2">
        Type <span className="font-mono-spec text-white bg-white/10 px-2 py-0.5 border border-white/30" data-testid="book10-code">{BOOK10_CODE}</span> in the promotion code box at checkout.
        {book && <> One book becomes {money(book.price_cents - BOOK10_OFF_CENTS)}, or {money(book.member_price_cents - BOOK10_OFF_CENTS)} with the membership.</>}
      </p>
      <div className="mt-3 font-mono-spec text-xs tracking-widest uppercase text-neutral-300" data-testid="book10-countdown">
        Ends {BOOK10_ENDS_LABEL} · <span className="text-white">{h}h {pad(m)}m {pad(sec)}s left</span>
      </div>
    </div>
  );
}

export default function AuditReport() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const [status, setStatus] = useState(sessionId ? "verifying" : "loading");
  const [audit, setAudit] = useState(null);
  const pricing = usePricing();

  useEffect(() => {
    (async () => {
      if (sessionId) {
        // Poll verify
        for (let i = 0; i < 20; i++) {
          try {
            const { data: v } = await api.get(`/audit/${id}/verify`, { params: { session_id: sessionId } });
            if (v.paid) break;
          } catch {}
          await new Promise((r) => setTimeout(r, 1500));
        }
      }
      try {
        const { data } = await api.get(`/audit/${id}`);
        setAudit(data);
        setStatus(data.paid ? "paid" : "unpaid");
      } catch { setStatus("error"); }
    })();
  }, [id, sessionId]);

  if (status === "loading" || status === "verifying") {
    return (
      <div className="marketing min-h-screen">
        <Nav dark />
        <div className="max-w-lg mx-auto px-6 py-24 text-center">
          <div className="animate-pulse font-mono-spec text-xs tracking-widest text-neutral-400 uppercase">
            {status === "verifying" ? "Verifying payment with Stripe…" : "Loading…"}
          </div>
        </div>
      </div>
    );
  }
  if (status === "unpaid") {
    return (
      <div className="marketing min-h-screen">
        <Nav dark />
        <div className="max-w-lg mx-auto px-6 py-24 text-center">
          <h1 className="font-display font-black text-4xl tracking-tighter">Payment not confirmed</h1>
          <p className="text-neutral-400 mt-4">If you just paid, wait 30 seconds and refresh. Otherwise:</p>
          <Link to={`/audit/${id}/preview`} className="mt-6 inline-block border border-white px-5 py-2.5 font-mono-spec text-xs tracking-widest uppercase hover:bg-white hover:text-black transition-colors">Back to Preview</Link>
        </div>
      </div>
    );
  }

  const findings = audit?.full_report || [];
  const s = audit?.summary || {};
  const creditCta = isBookModel(pricing) && audit?.paid;
  const advanced = audit?.level === "advanced";
  // Free Holiday Audit: results on screen only, no PDF (the server refuses it too).
  const screenOnly = !!audit?.free_audit && !advanced;
  const upgradeCents = pricing?.advanced_audit && pricing?.audit ? pricing.advanced_audit.price_cents - pricing.audit.price_cents : null;
  const upgrade = async () => {
    try {
      const { data } = await api.post(`/audit/${id}/checkout`, { origin_url: window.location.origin, level: "advanced" });
      window.location.href = data.checkout_url;
    } catch (e) { toast.error(fmtErr(e.response?.data?.detail) || "Checkout failed"); }
  };

  return (
    <div className="marketing min-h-screen noise-overlay">
      <Nav dark />
      <div className="max-w-4xl mx-auto px-5 md:px-6 py-10 md:pt-24 md:pb-12">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="font-mono-spec text-[10px] tracking-widest uppercase text-emerald-400" data-testid="paid-badge">
            {advanced ? "[ Paid · Advanced Audit · Every Page Checked ]" : audit?.free_audit ? "[ Free Holiday Audit · Unlocked ]" : "[ Paid · Audit Unlocked ]"}
          </span>
        </div>
        <h1 className="font-display font-black text-4xl md:text-6xl tracking-tighter" data-testid="report-title">Your print failure report.</h1>
        <p className="text-neutral-400 mt-3 leading-relaxed break-words">
          <span className="font-mono-spec text-white">{audit?.platform_name}</span> · trim <span className="font-mono-spec text-white">{audit?.trim_label}</span> · file <span className="font-mono-spec text-white">{audit?.file_metadata?.original_filename}</span>
        </p>
        {audit?.paid && !screenOnly && (
          <a
            href={`${API_URL}/audit/${id}/report`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block border border-white px-5 py-2.5 font-mono-spec text-xs tracking-widest uppercase hover:bg-white hover:text-black transition-colors"
            data-testid="audit-report-pdf"
          >
            Download PDF Report
          </a>
        )}

        <ScreenOnlyGuard active={screenOnly} email={audit?.claimed_email}>
        {/* Overall banner */}
        <div className="mt-8 marketing-surface p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="font-mono-spec text-[10px] tracking-widest uppercase text-neutral-500">Overall</div>
              <div className="font-display font-black text-3xl tracking-tight mt-1">
                {s.rejection_risk === "high" ? "High risk of rejection" : s.rejection_risk === "medium" ? "Medium risk" : s.rejection_risk === "low" ? "Low risk" : "Minimal risk"}
              </div>
            </div>
            <div className="flex gap-6 font-mono-spec text-[10px] tracking-widest uppercase text-neutral-500">
              <div><div>Critical</div><div className="text-red-400 text-2xl font-display">{s.critical_failures ?? 0}</div></div>
              <div><div>Warnings</div><div className="text-amber-400 text-2xl font-display">{s.warnings ?? 0}</div></div>
            </div>
          </div>
        </div>

        {/* The one big next step, right after the results (Holiday Free Audit, Nov 2026). */}
        {findings.length > 0 && (
          <div className="mt-6 border-2 border-[#D4AF37] bg-[#D4AF37]/10 p-6 md:p-8 text-center" data-testid="fix-all-now">
            <div className="font-display font-black text-3xl md:text-4xl tracking-tighter text-white">
              Fix all of this now.
            </div>
            <p className="text-neutral-300 mt-3 max-w-2xl mx-auto">
              SparkPrep fixes {findings.length === 1 ? "this problem" : `these ${findings.length} problems`} for you and gives you print-ready files.
              {pricing?.book && pricing?.membership && <> One book is {money(pricing.book.price_cents)}, or {money(pricing.book.member_price_cents)} with a {money(pricing.membership?.price_cents)}/month membership.</>}
            </p>
            {!(audit?.credit_cents > 0) && <Book10Offer pricing={pricing} />}
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <Link to={`/pricing?audit=${id}`} className="btn-gold px-8 py-4 font-mono-spec text-sm tracking-widest uppercase btn-industrial" data-testid="fix-all-now-btn" data-next-step="Fix it all">
                Fix All of This Now
              </Link>
            </div>
          </div>
        )}

        {!advanced && ["interior", "combined"].includes(audit?.file_type) && (
          <p className="mt-4 text-xs text-neutral-500" data-testid="audit-page-one-note">
            For interiors, this audit checks <span className="text-neutral-300">page 1</span> of the file. The Advanced Audit checks every page (up to 300), and so does a SparkPrep book.
          </p>
        )}
        {audit?.can_upgrade && upgradeCents > 0 && (
          <div className="mt-4 border border-neutral-700 p-4 flex items-center justify-between gap-4 flex-wrap" data-testid="audit-upgrade">
            <div className="text-sm text-neutral-300">
              <span className="font-display font-bold text-white">Check every page.</span> Upgrade to the Advanced Audit — you pay only the {money(upgradeCents)} difference, and it's all credited toward your book.
            </div>
            <button onClick={upgrade} className="px-4 py-2 border border-white text-white hover:bg-white hover:text-black font-mono-spec text-[10px] tracking-widest uppercase btn-industrial" data-testid="audit-upgrade-btn">
              Upgrade — {money(upgradeCents)}
            </button>
          </div>
        )}

        {creditCta && findings.length > 0 && (
          <div className="mt-4 border border-emerald-700/60 bg-emerald-950/30 p-5 flex items-center justify-between gap-4 flex-wrap" data-testid="audit-credit-cta">
            <div>
              <div className="font-display font-black text-xl text-white">SparkPrep can fix {findings.length === 1 ? "this issue" : "these issues"} for you right now.</div>
              <p className="text-sm text-emerald-200 mt-1">
                No need to go anywhere else.{audit?.credit_cents > 0 && <> Your {money(audit.credit_cents)} audit is credited in full toward your book — {money(pricing.book.price_cents - audit.credit_cents)} for one book, cover, interior, or both.</>}
              </p>
            </div>
            <Link to={`/pricing?audit=${id}`} className="bg-white text-black px-5 py-3 font-mono-spec text-xs tracking-widest uppercase hover:bg-neutral-200 btn-industrial" data-testid="audit-credit-btn">
              Use My Credit
            </Link>
          </div>
        )}

        {/* Detailed findings */}
        {findings.length > 0 && (
          <h2 className="mt-12 font-display font-black text-2xl md:text-3xl tracking-tight text-white" data-testid="findings-heading">
            What we found <span className="text-neutral-500">({findings.length})</span>
          </h2>
        )}
        <div className="mt-4 space-y-5" data-testid="findings-list">
          {findings.map((f, i) => (
            <div key={i} className="marketing-surface p-5 md:p-7 scroll-mt-28" data-testid={`finding-${i}`}>
              <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                <div className={`self-start shrink-0 px-2 py-0.5 border font-mono-spec text-[10px] tracking-widest uppercase inline-flex items-center gap-1 ${sevClass(f.severity)}`}>
                  {sevIcon(f.severity)} {f.severity}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-xl md:text-2xl leading-snug tracking-tight text-white break-words">{f.title}</h3>
                  <p className="text-base text-neutral-300 mt-2 leading-relaxed max-w-prose">{f.why_it_fails}</p>
                </div>
              </div>

              {/* Publisher rule */}
              <div className="mt-6 pl-4 border-l-2 border-neutral-700">
                <div className="flex items-center gap-2 font-mono-spec text-[10px] tracking-widest uppercase text-neutral-500">
                  <BookOpen className="w-3 h-3" /> Publisher Rule
                </div>
                <p className="text-[15px] text-neutral-200 mt-1.5 leading-relaxed max-w-prose break-words">{f.publisher_rule}</p>
              </div>

              {/* Pinpoint */}
              {f.pinpoint && (
                <div className="mt-5 pl-4 border-l-2 border-neutral-700">
                  <div className="flex items-center gap-2 font-mono-spec text-[10px] tracking-widest uppercase text-neutral-500">
                    <MapPin className="w-3 h-3" /> Where in your file
                  </div>
                  <div className="text-sm text-neutral-200 mt-1.5 font-mono-spec leading-relaxed break-words">
                    {f.pinpoint.region ? <>Region: <span className="text-white">{f.pinpoint.region}</span></> : <span className="text-neutral-400">See the explanation above</span>}
                    {f.pinpoint.actual_dpi != null && <> · Actual DPI: <span className="text-red-300">{f.pinpoint.actual_dpi}</span> / Required: <span className="text-white">{f.pinpoint.required_dpi || 300}</span></>}
                    {f.pinpoint.actual_pixels && <> · Actual: <span className="text-red-300">{f.pinpoint.actual_pixels[0]}×{f.pinpoint.actual_pixels[1]}px</span></>}
                    {f.pinpoint.required_pixels && <> · Required: <span className="text-white">{f.pinpoint.required_pixels[0]}×{f.pinpoint.required_pixels[1]}px</span></>}
                    {f.pinpoint.actual_inches && <> · Actual: <span className="text-red-300">{f.pinpoint.actual_inches[0]}×{f.pinpoint.actual_inches[1]}"</span></>}
                    {f.pinpoint.expected_inches && <> · Expected: <span className="text-white">{f.pinpoint.expected_inches[0]}×{f.pinpoint.expected_inches[1]}"</span></>}
                    {f.pinpoint.actual && f.pinpoint.required && <> · <span className="text-red-300">{f.pinpoint.actual}</span> → <span className="text-white">{f.pinpoint.required}</span></>}
                  </div>
                </div>
              )}

              {/* The audit detects; SparkPrep's book fixes. No repair tutorial here (owner's rule). */}
              {f.one_click_fix && (
                <div className="mt-5 pt-4 border-t border-neutral-800 font-mono-spec text-[10px] tracking-widest uppercase text-emerald-400 flex items-center gap-1.5">
                  <Wrench className="w-3 h-3" /> SparkPrep fixes this for you automatically
                </div>
              )}
            </div>
          ))}
          {findings.length === 0 && (
            <div className="marketing-surface p-8 text-center">
              <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-400" />
              <p className="font-display font-bold text-2xl mt-4 text-white">Your file passes every check.</p>
              <p className="text-neutral-400 text-sm mt-2">Ready for submission. Thank you for using SparkPrep!</p>
            </div>
          )}
        </div>

        </ScreenOnlyGuard>
        {screenOnly && (
          <p className="mt-4 text-xs text-neutral-500" data-testid="screen-only-note">Your free audit is shown on screen only. A printable PDF report comes with a paid audit or a SparkPrep book.</p>
        )}

        {/* Upsell to the product: the audit only finds problems; the book fixes them */}
        {findings.length > 0 && (
          <div className="mt-10 marketing-surface p-6 text-center">
            <span className="font-mono-spec text-[10px] tracking-widest uppercase text-neutral-500">[ Want us to fix it? ]</span>
            <h3 className="font-display font-black text-2xl md:text-3xl tracking-tighter mt-3">Skip the manual work.</h3>
            <p className="text-neutral-400 mt-3 max-w-xl mx-auto text-sm">SparkPrep can fix every issue above for you right now — no need to go anywhere else. With a SparkPrep book, Repair Bay fixes your files and exports them print-ready (CMYK, 300 DPI, flattened, PDF/X-1a).</p>
            <Link to={creditCta ? `/pricing?audit=${id}` : "/register"} className="mt-6 inline-block bg-white text-black px-6 py-3 font-mono-spec text-xs tracking-widest uppercase hover:bg-neutral-200 btn-industrial" data-testid="upsell-signup">
              {creditCta ? "Fix It With SparkPrep" : "Start Free Account"}
            </Link>
          </div>
        )}

        <div className="mt-10 pt-6 border-t border-neutral-800 flex flex-wrap gap-4 text-xs text-neutral-500">
          <Link to="/" className="hover:text-white transition-colors">What is SparkPrep?</Link>
          <Link to="/pricing" className="hover:text-white transition-colors">Pricing</Link>
          <Link to="/audit" className="hover:text-white transition-colors">Run Another Check</Link>
          <Link to="/specs" className="hover:text-white transition-colors">Spec Library</Link>
          <Link to="/guides/what-is-preflight-first-time-authors/" className="hover:text-white transition-colors">What is Preflight?</Link>
        </div>
      </div>
    </div>
  );
}
