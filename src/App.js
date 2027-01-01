import { lazy, Suspense, useEffect, useState } from "react";
import SignUpFirst from "@/components/SignUpFirst";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { Toaster } from "sonner";
import ErrorBoundary from "@/components/ErrorBoundary";
import AssistantWidget from "@/components/AssistantWidget";
import RouteSeo from "@/components/RouteSeo";
import OpenHouseBanner from "@/components/OpenHouseBanner";
import NextStepPointer from "@/components/NextStepPointer";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Pricing from "@/pages/Pricing";
import SpecLibrary from "@/pages/SpecLibrary";
import AuditLanding from "@/pages/AuditLanding";
import AuditPreview from "@/pages/AuditPreview";
import AuditReport from "@/pages/AuditReport";
import Dashboard from "@/pages/Dashboard";
import Editor from "@/pages/Editor";
import Account from "@/pages/Account";
import PaymentSuccess from "@/pages/PaymentSuccess";
import PaymentCancel from "@/pages/PaymentCancel";
import BetaRedeem from "@/pages/BetaRedeem";
import BetaFeedback from "@/pages/BetaFeedback";
import AdminBeta from "@/pages/AdminBeta";
import AdminTraffic from "@/pages/AdminTraffic";
import AdminInsights from "@/pages/AdminInsights";
import AdminEmail from "@/pages/AdminEmail";
import AdminAiKey from "@/pages/AdminAiKey";
import OwnerReset from "@/pages/OwnerReset";

// The Cover Studio carries its own drawing engine, so it loads only when someone opens it.
const CoverStudio = lazy(() => import("@/pages/CoverStudio"));
const InteriorStudio = lazy(() => import("@/pages/InteriorStudio"));
// Legenddary SparkPrep Author Studio (members' workspace, 2026-11-25)
const FoundersWall = lazy(() => import("@/pages/FoundersWall"));
const EbookCheck = lazy(() => import("@/pages/EbookCheck"));
const StudioHome = lazy(() => import("@/pages/studio/StudioHome"));
const StudioBook = lazy(() => import("@/pages/studio/StudioBook"));
const StudioTemplates = lazy(() => import("@/pages/studio/StudioTemplates"));
const StudioLibrary = lazy(() => import("@/pages/studio/StudioLibrary"));
const studioWait = <div className="min-h-screen bg-[#0a0908] p-10 text-sm font-mono-spec text-neutral-500">Opening the Author Studio…</div>;

function Protected({ children }) {
  const { user, loading, openHouse, startGuest } = useAuth();
  const [guestFailed, setGuestFailed] = useState(false);
  // During the Open House nobody is sent to log in: a guest account is made for them instead.
  const makeGuest = !loading && !user && openHouse?.active && !guestFailed;
  useEffect(() => {
    if (makeGuest) startGuest().catch(() => setGuestFailed(true));
  }, [makeGuest]); // eslint-disable-line react-hooks/exhaustive-deps
  if (loading || makeGuest || (!user && openHouse === null)) return <div className="p-10 text-sm font-mono-spec text-neutral-500">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AdminOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-10 text-sm font-mono-spec text-neutral-500">Loading…</div>;
  // After logging in, come straight back to the owner page that was asked for (2026-11-28: the owner logged in from
  // /admin/insights and landed on My Books instead).
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(window.location.pathname)}`} replace />;
  if (!user.is_admin) {
    return (
      <div className="p-10 max-w-lg mx-auto text-sm" data-testid="admin-only-notice">
        <p className="font-semibold">This page is only for the site owner's account.</p>
        <p className="mt-2 text-neutral-600">You're logged in as {user.email}. Log out and log back in with the owner's account to see it.</p>
      </div>
    );
  }
  return children;
}

function CrashFallback() {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-6">
      <div className="text-center max-w-sm">
        <div className="font-display font-black text-xl mb-2">Something went wrong.</div>
        <p className="text-sm text-neutral-400 mb-6">
          This page hit an unexpected error. Your work is saved -- reloading should fix it.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="btn-gold px-6 py-3 font-mono-spec text-xs tracking-widest uppercase btn-industrial"
        >
          Reload
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary fallback={<CrashFallback />}>
    <AuthProvider>
      <BrowserRouter>
        <Toaster richColors position="top-center" />
        <AssistantWidget />
        <RouteSeo />
        <OpenHouseBanner />
        <NextStepPointer />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/reset-password" element={<OwnerReset />} />
          <Route path="/register" element={<Register />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/ebook-check" element={<Suspense fallback={<div className="min-h-screen bg-black" />}><EbookCheck /></Suspense>} />
          <Route path="/founders" element={<Suspense fallback={<div className="min-h-screen bg-black" />}><FoundersWall /></Suspense>} />
          <Route path="/specs" element={<SpecLibrary />} />
          <Route path="/cover-studio" element={<Suspense fallback={<div className="p-10 text-sm font-mono-spec text-neutral-500">Opening Cover Studio…</div>}><CoverStudio /></Suspense>} />
          <Route path="/interior-studio" element={<Suspense fallback={<div className="p-10 text-sm font-mono-spec text-neutral-500">Opening Interior Studio…</div>}><InteriorStudio /></Suspense>} />
          {/* Direct addresses for Google (Trey, 2026-12-31): the address itself is the tool, no landing page. */}
          <Route path="/coverdesigner" element={<Suspense fallback={<div className="p-10 text-sm font-mono-spec text-neutral-500">Opening the cover designer…</div>}><SignUpFirst path="/coverdesigner" tool="cover designer"><CoverStudio /></SignUpFirst></Suspense>} />
          <Route path="/bookeditor" element={<Suspense fallback={<div className="p-10 text-sm font-mono-spec text-neutral-500">Opening the book editor…</div>}><SignUpFirst path="/bookeditor" tool="book editor"><InteriorStudio /></SignUpFirst></Suspense>} />
          <Route path="/audit" element={<AuditLanding />} />
          <Route path="/audit/:id/preview" element={<AuditPreview />} />
          <Route path="/audit/:id/report" element={<AuditReport />} />
          <Route path="/beta/redeem" element={<BetaRedeem />} />
          <Route path="/beta/feedback" element={<Protected><BetaFeedback /></Protected>} />
          <Route path="/admin/beta" element={<AdminOnly><AdminBeta /></AdminOnly>} />
          <Route path="/admin/traffic" element={<AdminOnly><AdminTraffic /></AdminOnly>} />
          <Route path="/admin/insights" element={<AdminOnly><AdminInsights /></AdminOnly>} />
          <Route path="/admin/ai-key" element={<AdminOnly><AdminAiKey /></AdminOnly>} />
          <Route path="/admin/email" element={<AdminOnly><AdminEmail /></AdminOnly>} />
          <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
          <Route path="/editor/:id" element={<Protected><Editor /></Protected>} />
          <Route path="/account" element={<Protected><Account /></Protected>} />
          <Route path="/studio" element={<Protected><Suspense fallback={studioWait}><StudioHome /></Suspense></Protected>} />
          <Route path="/studio/book/:id" element={<Protected><Suspense fallback={studioWait}><StudioBook /></Suspense></Protected>} />
          <Route path="/studio/templates" element={<Protected><Suspense fallback={studioWait}><StudioTemplates /></Suspense></Protected>} />
          <Route path="/studio/library" element={<Protected><Suspense fallback={studioWait}><StudioLibrary /></Suspense></Protected>} />
          <Route path="/studio/library/:slug" element={<Protected><Suspense fallback={studioWait}><StudioLibrary /></Suspense></Protected>} />
          <Route path="/payment/success" element={<PaymentSuccess />} />
          <Route path="/payment/cancel" element={<PaymentCancel />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </ErrorBoundary>
  );
}
