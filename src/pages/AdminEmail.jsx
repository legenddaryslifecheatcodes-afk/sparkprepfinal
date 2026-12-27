import { useEffect, useState } from "react";
import { api, fmtErr } from "@/lib/api";
import Nav from "@/components/Nav";
import { toast } from "sonner";

// Owner-only: where the free Resend key is pasted so forgot-password emails can go out. The key is saved on the
// server (db.settings) and never sent back to the browser.
export default function AdminEmail() {
  const [status, setStatus] = useState(null);
  const [key, setKey] = useState("");
  const [from, setFrom] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/admin/email-settings")
      .then(({ data }) => { setStatus(data); setFrom(data.from_email || ""); })
      .catch((e) => toast.error(fmtErr(e.response?.data?.detail) || e.message));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { from_email: from };
      if (key.trim()) body.resend_api_key = key.trim();
      const { data } = await api.post("/admin/email-settings", body);
      setStatus(data);
      setKey("");
      toast.success(data.configured ? "Email settings saved." : "Saved, but no key is set yet.");
    } catch (err) {
      toast.error(fmtErr(err.response?.data?.detail) || err.message);
    } finally { setBusy(false); }
  };

  return (
    <div className="marketing min-h-screen">
      <Nav dark />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <span className="font-mono-spec text-[10px] tracking-widest uppercase text-[#D8D8D8]">[ Admin · Email ]</span>
        <h1 className="font-display font-black text-3xl sm:text-4xl tracking-tighter mt-1">Password reset emails</h1>
        <p className="mt-3 text-sm text-neutral-400">
          Forgot-password links go out with Resend's free plan. Paste your Resend API key here to turn them on.
          It is stored on your server and never shown again.
        </p>
        <div className="mt-6 marketing-surface p-5">
          <div className="text-sm" data-testid="email-status">
            Status: {status?.configured ? <span className="text-emerald-400 font-semibold">On</span>
              : <span className="text-red-400 font-semibold">Not set up</span>}
            {status?.source === "environment" ? " (from server settings)" : ""}
          </div>
          <form onSubmit={save} className="mt-4 space-y-4" data-testid="email-settings-form">
            <div>
              <label className="font-mono-spec text-[10px] tracking-widest uppercase text-neutral-500">Resend API key</label>
              <input type="password" value={key} onChange={(e) => setKey(e.target.value)}
                placeholder={status?.configured ? "Saved — paste a new key to replace it" : "re_..."}
                className="mt-2 w-full bg-transparent border border-neutral-700 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white transition-colors"
                data-testid="email-key" />
            </div>
            <div>
              <label className="font-mono-spec text-[10px] tracking-widest uppercase text-neutral-500">From address</label>
              <input type="text" value={from} onChange={(e) => setFrom(e.target.value)}
                className="mt-2 w-full bg-transparent border border-neutral-700 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white transition-colors"
                data-testid="email-from" />
            </div>
            <p className="text-xs text-neutral-500">
              Keep the address on your own domain, for example Legenddary SparkPrep &lt;support@legenddary.com&gt;.
              The domain must be verified in Resend first.
            </p>
            <button type="submit" disabled={busy}
              className="w-full sm:w-auto btn-gold px-5 py-3 font-mono-spec text-xs tracking-widest uppercase disabled:opacity-50 btn-industrial"
              data-testid="email-save">
              {busy ? "Saving…" : "Save email settings"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
