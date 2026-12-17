import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import Nav from "@/components/Nav";
import { api, fmtErr } from "@/lib/api";

// One-time "set a new password" page. Works for a link emailed by /api/auth/forgot-password (any user, works once,
// for 1 hour) and for the owner's one-time link armed on the server. The token is taken off the address bar
// straight away so it stays out of screenshots and history.
export default function OwnerReset() {
  const [token, setToken] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const h = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const t = q.get("t") || h.get("t") || "";
    setToken(t);
    if (t) window.history.replaceState(null, "", "/reset-password");
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (pw.length < 8) return toast.error("Use at least 8 characters.");
    if (pw !== pw2) return toast.error("The two passwords don't match. Type them again.");
    setBusy(true);
    try {
      const { data } = await api.post("/auth/reset-password", { token, password: pw });
      if (data.token) localStorage.setItem("sp_token", data.token);
      toast.success("Password saved. You're signed in.");
      // A full page load (not in-app navigation) so the next page starts fresh.
      window.location.assign(data.user?.is_admin ? "/admin/insights" : "/dashboard");
    } catch (err) {
      toast.error(fmtErr(err.response?.data?.detail) || err.message);
      setBusy(false);
    }
  };

  return (
    <div className="marketing min-h-screen">
      <Nav dark />
      <div className="max-w-md mx-auto px-6 py-24">
        <span className="font-mono-spec text-xs tracking-widest uppercase text-neutral-500">[ Password reset ]</span>
        <h1 className="font-display font-black text-4xl md:text-5xl tracking-tighter mt-4">Set a new password.</h1>
        {!token ? (
          <p className="mt-8 text-neutral-400">
            This page only works from a one-time link. Open the link in your email, or{" "}
            <Link to="/login" className="text-white underline">ask for a new one</Link> on the log in page.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-10 space-y-5" data-testid="owner-reset-form">
            <div>
              <label className="font-mono-spec text-[10px] tracking-widest uppercase text-neutral-500">New password</label>
              <input type="password" autoComplete="new-password" required minLength={8} value={pw} onChange={e=>setPw(e.target.value)} className="mt-2 w-full bg-transparent border border-neutral-700 px-4 py-3 text-white focus:outline-none focus:border-white transition-colors" data-testid="owner-reset-password" />
            </div>
            <div>
              <label className="font-mono-spec text-[10px] tracking-widest uppercase text-neutral-500">Type it again</label>
              <input type="password" autoComplete="new-password" required minLength={8} value={pw2} onChange={e=>setPw2(e.target.value)} className="mt-2 w-full bg-transparent border border-neutral-700 px-4 py-3 text-white focus:outline-none focus:border-white transition-colors" data-testid="owner-reset-password2" />
            </div>
            <p className="text-xs text-neutral-500">At least 8 characters. Your phone or browser may offer to save it.</p>
            <button type="submit" disabled={busy} className="w-full btn-gold py-3.5 font-mono-spec text-xs tracking-widest uppercase disabled:opacity-50 btn-industrial" data-testid="owner-reset-submit" data-next-step="Click to save">
              {busy ? "Saving…" : "Save and sign in"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
