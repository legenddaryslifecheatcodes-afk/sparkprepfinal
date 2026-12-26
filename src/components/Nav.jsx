import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { ParentMark, SparkPrepLogo } from "@/components/Logo";
import { usePricing, money } from "@/lib/pricing";

// heroLogo: the page shows the big SparkPrep logo itself (homepage hero, 2026-11-21), so the centered
// nav logo is skipped there to avoid showing it twice.
export default function Nav({ dark = true, heroLogo = false }) {
  const { user, logout } = useAuth();
  const pricing = usePricing();
  const location = useLocation();
  // The big SparkPrep logo hangs below the sticky bar, so it shows only at the very top of the page; once
  // scrolled it fades out and a smaller copy appears in the bar (tester feedback, 2026-11-16: it covered the
  // page). On phones the bar is not sticky at all (its links wrap, which covered a fifth of the screen).
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // Clicking "$X Audit" while already ON the audit page is a same-route Link,
  // which React Router treats as a no-op -- it looks like a broken button to
  // someone expecting it to start payment. The audit's first step is an
  // upload (the report is about that file), so point there instead.
  const onAuditClick = (e) => {
    if (location.pathname === "/audit") {
      e.preventDefault();
      document.querySelector('[data-testid="audit-drop"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
      toast("Upload your file in the box below to start.");
    }
  };
  const base = dark
    ? "border-b border-neutral-900 bg-black/90 backdrop-blur-xl"
    : "border-b border-neutral-200 bg-[#F7F7F5]/90 backdrop-blur-xl";
  const linkCls = dark ? "text-neutral-400 hover:text-white transition-colors" : "text-neutral-600 hover:text-neutral-900 transition-colors";
  return (
    <>
    <nav className={`relative md:sticky top-0 z-50 ${base}`} data-testid="top-nav">
      {/* Wide screens (xl+): a 3-column grid. The big SparkPrep logo gets its own middle column, so the menu
          links can never slide under it (it covered "Free Audit" at laptop widths, 2026-11-26); when space is
          short the links wrap instead. Below xl the logo sits on its own row under the links (see the end). */}
      <div className={`max-w-7xl mx-auto relative flex flex-wrap items-center justify-between gap-y-1 px-6 py-4 overflow-visible ${heroLogo ? "" : "xl:grid xl:grid-cols-[auto_minmax(216px,1fr)_auto] xl:gap-x-6"}`}>
        {/* The SparkPrep logo comes first and is the big one; the Legenddary parent mark is small beside it (owner,
            2026-12-25). Below xl it has its own centered row on top, so it never sits on the links. */}
        {!heroLogo && <Link to="/" className="xl:hidden order-first w-full flex justify-center pb-1" data-testid="nav-sparkprep-logo-mobile">
          <SparkPrepLogo height={112} dark={dark} />
        </Link>}
        <div className="contents xl:flex xl:items-center">
        <Link to="/" className="flex items-center gap-3" data-testid="nav-logo">
          {/* In the bar itself: always there on the homepage, and on every page once the big one has scrolled away. */}
          <span className={`${heroLogo ? "block" : "hidden md:block"} transition-opacity duration-300 ${heroLogo || scrolled ? "opacity-100" : "opacity-0 w-0 overflow-hidden"}`} aria-hidden={!heroLogo}>
            <SparkPrepLogo height={56} dark={dark} className="-my-2" />
          </span>
          <ParentMark dark={dark} />
        </Link>
        {/* "What is A.P.P.S.?" sits on the left, beside the brand (2026-11-21). */}
        <a href="/automated-publishing-production-system/" className={`${linkCls} order-last md:order-none w-full md:w-auto text-center md:text-left md:mr-auto md:ml-6 text-sm`} data-testid="nav-apps">What is A.P.P.S.?</a>
        </div>
        {/* Wide screens: the big SparkPrep logo, dead center in its own column. It hangs below the slim bar on purpose
            (the space under the bar at the end of this file keeps it off the page's own words), and it never catches
            clicks meant for the links beside it. */}
        {!heroLogo && <div className="hidden xl:block relative self-stretch">
          <Link
            to="/"
            className={`absolute left-1/2 -top-2 -translate-x-1/2 pointer-events-none transition-opacity duration-300 ${scrolled ? "opacity-0" : "opacity-100"}`}
            data-testid="nav-sparkprep-logo"
            data-shrunk={scrolled ? "true" : "false"}
          >
            <SparkPrepLogo height={176} dark={dark} />
          </Link>
        </div>}
        <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 text-sm">
          {user?.beta_active && (
            <Link to="/beta/feedback" className="font-mono-spec text-[10px] tracking-widest uppercase text-black bg-[#D8D8D8] px-2.5 py-1.5 hover:brightness-110 btn-industrial" data-testid="nav-beta-badge">
              BETA · Sign Off
            </Link>
          )}
          {user?.is_admin && (
            <Link to="/admin/insights" className="text-[#D8D8D8] hover:text-[#FFFFFF] transition-colors font-semibold" data-testid="nav-site-stats">
              Site stats
            </Link>
          )}
          {user?.is_admin && (
            <Link to="/admin/beta" className={`${linkCls} font-mono-spec text-[10px] tracking-widest uppercase border ${dark ? "border-neutral-700" : "border-neutral-300"} px-2 py-1`} data-testid="nav-admin">
              Admin
            </Link>
          )}
          <Link to="/audit" onClick={onAuditClick} className="font-mono-spec text-[10px] tracking-widest uppercase text-black bg-[#FFE033] px-2.5 py-1.5 hover:brightness-110 btn-industrial" data-testid="nav-audit">
            {pricing?.free_audit?.active ? "Free Audit" : pricing ? `${money(pricing.audit.price_cents)} Audit` : "Audit"}
          </Link>
          <Link to="/cover-studio" className={linkCls} data-testid="nav-cover-studio">Cover Studio</Link>
          <Link to="/interior-studio" className={linkCls} data-testid="nav-interior-studio">Interior Studio</Link>
          <Link to="/ebook-check" className={linkCls} data-testid="nav-ebook">Free Ebook Fix</Link>
          {/* Free Tools replaces Specs + Pricing in the menu (Trey, 2026-11-22): the tools hub groups every free tool
              (calculators, DPI checker, spec library, templates, guides), so one bright link gets them seen.
              The Specs and Pricing pages stay where they are; they're linked from the tools hub, the hero and footers. */}
          <a href="/tools/" className="font-display font-black text-sm md:text-base tracking-wide text-black px-3.5 py-1.5 rounded-md shadow-[0_0_16px_rgba(216,216,216,0.55)] hover:brightness-110 btn-industrial" style={{ background: "linear-gradient(180deg, #F0F0F0, #D8D8D8 60%, #9A9A9A)" }} data-testid="nav-free-tools">Free Tools</a>
          {/* Help & FAQ with the support email (Trey, 2026-11-27: "a place for them to reach out to"). */}
          <a href="/faq/" className={linkCls} data-testid="nav-help">Help</a>
          {user ? (
            <>
              <Link to="/dashboard" className={linkCls} data-testid="nav-dashboard">Dashboard</Link>
              <Link to="/studio" className="text-[#D8D8D8] hover:text-[#FFFFFF] transition-colors" data-testid="nav-studio">Author Studio</Link>
              <Link to="/account" className={linkCls} data-testid="nav-account">Account</Link>
              <button onClick={logout} className={`${linkCls} font-mono-spec text-xs tracking-widest uppercase`} data-testid="nav-logout">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className={linkCls} data-testid="nav-login">Log In</Link>
              <Link to="/register" className="px-4 py-2 btn-platinum font-mono-spec text-xs tracking-widest uppercase btn-industrial" data-testid="nav-signup">
                Go straight to repairs
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
    {!heroLogo && <div className="hidden xl:block h-20" aria-hidden="true" />}
    </>
  );
}
