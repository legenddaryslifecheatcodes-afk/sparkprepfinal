import { useEffect, useState } from "react";
import { api, fmtErr } from "@/lib/api";
import { toast } from "sonner";
import { Loader2, RotateCcw } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const day = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

function timeLeft(iso) {
  const h = Math.ceil((new Date(iso).getTime() - Date.now()) / 3600000);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} left`;
  const d = Math.ceil(h / 24);
  return `${d} day${d === 1 ? "" : "s"} left`;
}

// The owner's paid-books list (2026-12-24): every book an author paid for and started, its time left, and the free
// reset for a book the printer sent back. Owner only: the server refuses everyone else.
export default function AdminPaidBooks() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [find, setFind] = useState("");
  const [picked, setPicked] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => api.get("/admin/books")
    .then((r) => { setData(r.data); setErr(""); })
    .catch((e) => setErr(fmtErr(e.response?.data?.detail)));
  useEffect(() => { load(); }, []);

  const reset = async () => {
    setBusy(true);
    try {
      const r = await api.post("/admin/books/reset", { project_id: picked.project_id });
      toast.success(`Done. "${picked.title}" now runs until ${day(r.data.ends_at)}.`);
      setPicked(null);
      await load();
    } catch (e) {
      toast.error(fmtErr(e.response?.data?.detail));
    } finally {
      setBusy(false);
    }
  };

  if (err) return <p className="text-sm text-red-400 mt-3">{err}</p>;
  if (!data) return <p className="text-sm text-neutral-500 mt-3">Loading…</p>;
  if (!data.books.length) return <p className="text-sm text-neutral-500 mt-3">No paid books yet. They show up here as soon as an author starts one.</p>;

  const q = find.trim().toLowerCase();
  const shown = data.books.filter((b) => !q || `${b.title} ${b.author} ${b.email}`.toLowerCase().includes(q));
  return (
    <div data-testid="paid-books">
      <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find by book, author or email" aria-label="Find a paid book"
        className="mt-3 w-full bg-black border border-neutral-700 px-3 py-2 text-sm text-white placeholder:text-neutral-500" />
      {!shown.length && <p className="text-sm text-neutral-500 mt-3">No paid book matches that.</p>}
      <ul className="mt-2 divide-y divide-neutral-800">
        {shown.map((b) => (
          <li key={b.project_id} className="py-3 flex items-center justify-between gap-3 flex-wrap" data-testid="paid-book">
            <div className="min-w-0 text-sm">
              <div className="font-semibold break-words">{b.title}{b.author ? <span className="text-neutral-400 font-normal"> by {b.author}</span> : null}</div>
              <div className="text-xs text-neutral-400 break-all">{b.email || "No email on file"}</div>
              <div className="text-xs mt-1">
                {b.active
                  ? <span className="text-emerald-400">{timeLeft(b.ends_at)} (until {day(b.ends_at)})</span>
                  : <span className="text-red-400">Time ran out {day(b.ends_at)}</span>}
                <span className="text-neutral-500"> · started {day(b.started_at)}{b.resets ? ` · reset ${b.resets} time${b.resets === 1 ? "" : "s"}, last ${day(b.last_reset_at)}` : ""}</span>
              </div>
              {b.files_erased && <div className="text-xs text-neutral-400 mt-1">Files already erased. After a reset, the author uploads them again.</div>}
            </div>
            <button onClick={() => setPicked(b)} className="px-3 py-2 btn-gold font-mono-spec text-[10px] tracking-widest uppercase btn-industrial flex items-center gap-1.5 shrink-0" data-testid="reset-book-btn">
              <RotateCcw className="w-3.5 h-3.5" /> Reset {data.window_days} days
            </button>
          </li>
        ))}
      </ul>
      <Dialog open={!!picked} onOpenChange={(o) => { if (!o && !busy) setPicked(null); }}>
        <DialogContent className="max-w-md" data-testid="reset-book-confirm">
          <DialogHeader>
            <DialogTitle className="font-display font-black text-2xl tracking-tighter">Give this book a fresh {data.window_days} days?</DialogTitle>
            <DialogDescription className="text-sm text-neutral-600">
              <span className="font-semibold text-black break-words">{picked?.title}</span>
              {picked?.email ? <span className="break-all"> ({picked.email})</span> : null} starts over with a full {data.window_days} days from right now. The author pays nothing.
              {picked?.files_erased ? " Their files were already erased, so ask them to upload again." : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <button onClick={reset} disabled={busy} className="flex-1 py-3 btn-gold font-mono-spec text-xs tracking-widest uppercase btn-industrial disabled:opacity-50 flex items-center justify-center gap-1.5" data-testid="reset-book-go">
              {busy && <Loader2 className="w-3 h-3 animate-spin" />} Yes, reset it
            </button>
            <button onClick={() => setPicked(null)} disabled={busy} className="flex-1 py-3 border border-neutral-400 font-mono-spec text-xs tracking-widest uppercase">Cancel</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
