import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

// Sign up first, then straight back in (owner, 2026-12-31). Used only on the Google landing addresses
// /bookeditor and /coverdesigner: the visitor lands inside the real tool, and their first click opens a
// free sign-up box. After signing up (or logging in) they come straight back to the same tool.
// Signed-in authors never see it. The studios themselves are unchanged.
export default function SignUpFirst({ path, tool, children }) {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const gated = !loading && !user;
  const next = encodeURIComponent(path);
  return (
    <div className="relative">
      {children}
      {gated && !open && (
        <button
          type="button"
          className="fixed inset-0 z-[60] cursor-pointer bg-transparent"
          aria-label={`Make your free account to use the ${tool}`}
          data-testid="signup-first-catch"
          onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(true); }}
          onClick={() => setOpen(true)}
        />
      )}
      {gated && open && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 px-4" role="dialog" aria-modal="true" aria-labelledby="signup-first-title" data-testid="signup-first">
          <div className="w-full max-w-md bg-[#0A0A0A] border border-[#D8D8D8]/50 rounded-2xl p-6 md:p-8 text-white shadow-[0_0_50px_rgba(216,216,216,0.25)]">
            <h2 id="signup-first-title" className="font-display font-black text-2xl md:text-3xl leading-tight">Make your free account to start</h2>
            <p className="mt-3 text-neutral-300">
              The {tool} is free. Sign up with your email, no card needed, and you'll come right back here to start.
            </p>
            <Link
              to={`/register?next=${next}`}
              className="mt-6 block w-full text-center font-display font-black text-lg uppercase tracking-wide text-black bg-[#FFE033] rounded-xl px-6 py-4 hover:brightness-110"
              data-testid="signup-first-register"
              data-next-step="Click to make your free account"
            >
              Make my free account
            </Link>
            <p className="mt-4 text-center text-sm text-neutral-400">
              Already have an account? <Link to={`/login?next=${next}`} className="text-white underline underline-offset-4" data-testid="signup-first-login">Log in</Link>
            </p>
            <button type="button" onClick={() => setOpen(false)} className="mt-3 block mx-auto text-xs text-neutral-500 underline" data-testid="signup-first-close">Just look around first</button>
          </div>
        </div>
      )}
    </div>
  );
}
