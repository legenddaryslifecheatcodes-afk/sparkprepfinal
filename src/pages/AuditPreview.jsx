import { useEffect, useState } from "react";
import { Link, useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { api, fmtErr } from "@/lib/api";
import { toast } from "sonner";
import Nav from "@/components/Nav";
import { Check, Sparkles, Gift } from "lucide-react";
import { usePricing, money, isBookModel, specialNote, savePercent } from "@/lib/pricing";
import { FIRST10_CODE, first10Active } from "@/lib/first10";

// Owner's rule: one defined audit, no free preview. Before paying, the customer sees only the honest total --
// never which issues, their severity, or a rejection risk. The server enforces this too (audit_get).
export default function AuditPreview() {
  const { id } = useParams();
  const [audit, setAudit] = useState(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const nav = useNavigate();
  const pricing = usePricing();
  const { user } = useAuth();
  const [params] = useSearchParams();
  // Holiday Free Audit: no sign-up (Trey, 2026-11-10). The author just types the email their results go to;
  // one free audit per email. Signed-in authors still use their account (one per account).
  const freeAudit = !!pricing?.free_audit?.active;
  const [freeUsed, setFreeUsed] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [email, setEmail] = useState("");
  const canFree = freeAudit && !freeUsed;

  useEffect(() => {
    if (!user || !freeAudit) return;
    api.get("/free-audit/status").then(({ data }) => setFreeUsed(!!data.used)).catch(() => {});
  }, [user, freeAudit]);

  const claimFree = async () => {
    if (!user && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Type the email you'd like your results sent to.");
      return;
    }
    setClaiming(true);
    try {
      if (user) await api.post(`/audit/${id}/claim-free`);
      else await api.post(`/audit/${id}/claim-free-email`, { email: email.trim() });
      nav(`/audit/${id}/report`);
    } catch (e) {
      if (e.response?.status === 409 || e.response?.status === 410) setFreeUsed(true);
      toast.error(fmtErr(e.response?.data?.detail) || "Could not unlock your free audit");
      setClaiming(false);
    }
  };

  // Back from sign-up with ?claim=1: unlock it straight away.
  useEffect(() => {
    if (params.get("claim") === "1" && user && audit && canFree && !claiming) claimFree();
  }, [user, audit, canFree]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    api.get(`/audit/${id}`).then(({ data }) => {
      if (data.paid) nav(`/audit/${id}/report`, { replace: true });
      else setAudit(data);
    }).catch(() => nav("/audit"));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const unlock = async (level = "standard") => {
    setCheckingOut(level);
    try {
      const { data } = await api.post(`/audit/${id}/checkout`, { origin_url: window.location.origin, level });
      window.location.href = data.checkout_url;
    } catch (e) {
      toast.error(fmtErr(e.response?.data?.detail) || "Checkout failed");
      setCheckingOut(false);
    }
  };

  if (!audit) return <div className="marketing min-h-screen"><Nav dark /><div className="p-10 font-mono-spec text-xs text-neutral-500">Loading…</div></div>;
  const total = audit.summary?.total_issues ?? 0;
  const isInterior = audit.file_type === "interior";
  const price = pricing ? money(pricing.audit.price_cents) : "";
  // Came from a "Check every page" link (?plan=advanced): show the Advanced Audit offer first, not last.
  const advancedFirst = params.get("plan") === "advanced" && isInterior && !!pricing?.advanced_audit;
  const advancedOffer = isInterior && pricing?.advanced_audit ? (
    <div className={`mt-5 border p-4 ${advancedFirst ? "border-[#D4AF37] bg-[#D4AF37]/10" : "border-neutral-700"}`} data-testid="advanced-audit-offer">
      <div className="font-display font-bold text-white">Advanced Audit — every page</div>
      <p className="text-sm text-neutral-400 mt-1">The same audit on every page of your interior (up to {pricing.advanced_audit.max_pages}), not just page 1.</p>
      <button
        onClick={() => unlock("advanced")}
        disabled={!!checkingOut}
        className={`mt-3 w-full px-6 py-3 font-mono-spec text-xs tracking-widest uppercase disabled:opacity-50 btn-industrial ${advancedFirst ? "btn-gold" : "border border-white text-white hover:bg-white hover:text-black"}`}
        data-testid="unlock-advanced-btn"
      >
        {checkingOut === "advanced" ? "Redirecting…" : `Advanced Audit — ${money(pricing.advanced_audit.price_cents)}`}
      </button>
      {first10Active() && (
        <p className="mt-2 text-center text-xs text-[#D4AF37]" data-testid="first10-note">
          First 10 authors: type code <span className="font-mono-spec font-bold text-white">{FIRST10_CODE}</span> at checkout and it's free. We just ask for an honest review afterward.
        </p>
      )}
      {specialNote(pricing, "advanced_audit") && (
        <div className="mt-2 text-center text-xs text-emerald-300">
          {specialNote(pricing, "advanced_audit")}{savePercent(pricing, "advanced_audit") ? ` — save ${savePercent(pricing, "advanced_audit")}%` : ""}
        </div>
      )}
    </div>
  ) : null;

  return (
    <div className="marketing min-h-screen noise-overlay">
      <Nav dark />
      <div className="max-w-3xl mx-auto px-5 md:px-6 py-10 md:pt-24 md:pb-12">
        <span className="font-mono-spec text-[10px] tracking-widest uppercase text-neutral-500">[ Audit {id.slice(0, 8)} ]</span>
        <p className="text-neutral-400 mt-3">
          Checked against <span className="font-mono-spec text-white">{audit.platform_name}</span> · trim <span className="font-mono-spec text-white">{audit.trim_label}</span> · file <span className="font-mono-spec text-white">{audit.file_metadata?.original_filename}</span>
        </p>

        {total > 0 ? (
          <div className="mt-8 marketing-surface p-8 border-white/30" data-testid="unlock-cta">
            <h1 className="font-display font-black text-3xl md:text-4xl tracking-tighter" data-testid="preview-title">
              SparkPrep found {total} issue{total === 1 ? "" : "s"} that may stop this file from being accepted.
            </h1>
            {advancedFirst && advancedOffer}
            <ul className="mt-6 space-y-2 text-sm text-neutral-300">
              <li className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-white" /> Exactly where each problem is</li>
              <li className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-white" /> What failed and why it gets rejected</li>
              <li className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-white" /> The publisher requirement it breaks</li>
              {!canFree && <li className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-white" /> A downloadable PDF of your audit</li>}
            </ul>
            {canFree && (
              <form data-testid="free-audit-offer" onSubmit={(e) => { e.preventDefault(); claimFree(); }}>
                {!user && (
                  <label className="mt-7 block">
                    <span className="block font-display font-bold text-lg text-white">Type your email to see your results</span>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-2 w-full bg-black border border-neutral-600 focus:border-[#D4AF37] outline-none px-4 py-3 text-white text-base"
                      data-testid="free-audit-email"
                    />
                  </label>
                )}
                <button
                  type="submit"
                  disabled={claiming || !!checkingOut}
                  className={`${user ? "mt-7" : "mt-3"} w-full btn-gold px-6 py-4 font-mono-spec text-xs tracking-widest uppercase disabled:opacity-50 btn-industrial flex items-center justify-center gap-2`}
                  data-testid="free-audit-btn"
                  data-next-step="See what to fix, free"
                >
                  <Gift className="w-4 h-4" /> {claiming ? "Unlocking…" : "See My Results Free"}
                </button>
                <div className="mt-2 text-center text-xs text-emerald-300">
                  Holiday gift: your first audit is free{pricing?.free_audit?.regular_cents ? ` (regular price ${money(pricing.free_audit.regular_cents)} from January)` : ""}. No sign-up, no card. {(pricing?.free_audit?.per_account || 1) > 1 ? `${pricing.free_audit.per_account} free audits per email: try the practice file, then check your own book.` : "One free audit per email."}
                </div>
              </form>
            )}
            {!canFree && <button
              onClick={() => unlock("standard")}
              disabled={!!checkingOut}
              className="mt-7 w-full bg-white text-black px-6 py-4 font-mono-spec text-xs tracking-widest uppercase hover:bg-neutral-200 disabled:opacity-50 btn-industrial"
              data-testid="unlock-btn"
              data-next-step="See what to fix"
            >
              {checkingOut === "standard" ? "Redirecting…" : `See My Results${price ? ` — ${price}` : ""}${isInterior ? " · page 1" : ""}`}
            </button>}
            {!canFree && specialNote(pricing, "audit") && (
              <div className="mt-2 text-center text-xs text-emerald-300" data-testid="audit-special-note">
                {specialNote(pricing, "audit")}{savePercent(pricing, "audit") ? ` — save ${savePercent(pricing, "audit")}%` : ""}
              </div>
            )}
            {!advancedFirst && advancedOffer}
            <div className="mt-4 text-center text-xs text-neutral-400">
              {canFree ? "Free audit: no sign-up, no card. We never sell your email. Paid audits are secure via Stripe." : <>{isBookModel(pricing) && "Whatever you pay is credited in full toward your SparkPrep book. "}Secure via Stripe · No account needed.</>}
            </div>
            <p className="mt-6 text-sm text-neutral-400">Then let SparkPrep fix it for you — no need to go anywhere else.</p>
          </div>
        ) : (
          <div className="mt-8 marketing-surface p-8 text-center" data-testid="audit-clean">
            <Check className="w-10 h-10 mx-auto text-emerald-400" />
            <p className="font-display font-bold text-2xl mt-4 text-white">
              {isInterior ? "No issues found on page 1 of your interior." : "No issues found."}
            </p>
            <p className="text-neutral-400 text-sm mt-2">Your file passed SparkPrep's checks. Thank you for trying SparkPrep!</p>
            {advancedOffer && <div className="text-left">{advancedOffer}</div>}
          </div>
        )}

        {isInterior && (
          <p className="mt-6 text-xs text-neutral-500 leading-relaxed" data-testid="audit-page-one-note">
            For interiors, the standard audit checks <span className="text-neutral-300">page 1</span> of your file. The Advanced Audit checks every page (up to 300), and so does a SparkPrep book.
          </p>
        )}
        <div className="mt-8 pt-6 border-t border-neutral-800 flex flex-wrap gap-4 text-xs text-neutral-500">
          <Link to="/" className="hover:text-white transition-colors">What is SparkPrep?</Link>
          <Link to="/pricing" className="hover:text-white transition-colors">Pricing</Link>
          <Link to="/guides/what-is-preflight-first-time-authors/" className="hover:text-white transition-colors">What is Preflight?</Link>
        </div>
      </div>
    </div>
  );
}
