import { useEffect, useState } from "react";
import { api, fmtErr } from "@/lib/api";
import Nav from "@/components/Nav";

// Owner-only: one box for the AI key that runs the chat box and the AI writing/cover tools. The server tests the key
// before saving it and never sends it back.
export default function AdminAiKey() {
  const [on, setOn] = useState(null);
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null);

  useEffect(() => {
    api.get("/admin/ai-key").then(({ data }) => setOn(data.configured))
      .catch(() => setNote({ ok: false, text: "This page couldn't load. Refresh it and try again." }));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    try {
      const { data } = await api.post("/admin/ai-key", { key });
      setOn(true);
      setKey("");
      setNote(data.needs_money
        ? { ok: false, text: "Key saved, but the AI account is out of money. Tell Claude in your chat before adding any." }
        : { ok: true, text: "It works. Your key is saved. You're done here." });
    } catch (err) {
      setNote({ ok: false, text: fmtErr(err.response?.data?.detail) || "That didn't go through. Try again." });
    } finally { setBusy(false); }
  };

  return (
    <div className="marketing min-h-screen">
      <Nav dark />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display font-black text-3xl sm:text-4xl tracking-tighter">Paste your AI key</h1>
        <p className="mt-3 text-base text-neutral-300">Paste it in the box and press Save. That's all.</p>
        <form onSubmit={save} className="mt-6 marketing-surface p-5" data-testid="ai-key-form">
          <label htmlFor="ai-key" className="text-sm text-neutral-300">
            {on ? "A key is saved. Paste a new one only if you want to replace it." : "Your key starts with sk-ant-"}
          </label>
          <input id="ai-key" type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)}
            className="mt-2 w-full bg-transparent border border-neutral-600 px-3 py-4 text-base text-white focus:outline-none focus:border-white" />
          <button type="submit" disabled={busy || !key.trim()} data-next-step={key.trim() ? "Click to save" : undefined}
            className="mt-4 w-full btn-gold px-5 py-4 font-semibold text-base disabled:opacity-50">
            {busy ? "Testing your key…" : "Save"}
          </button>
          {note && (
            <p role="status" className={`mt-4 text-base font-semibold ${note.ok ? "text-emerald-400" : "text-red-400"}`}>
              {note.text}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
