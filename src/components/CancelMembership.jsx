import { useState } from "react";
import { api, fmtErr } from "@/lib/api";
import { fmtDay } from "@/lib/studio";
import { toast } from "sonner";

const BTN = "inline-block border border-[#d8d8d8] px-5 py-2 font-mono-spec text-[10px] tracking-widest uppercase hover:bg-white hover:text-black transition-colors disabled:opacity-50";

/** The member's own cancel button. The month already paid for keeps working; the Author Studio files stay
 * downloadable for `library_grace_days` after that (owner's rule, 2026-12-24). */
export default function CancelMembership({ books, onChange }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const days = books.library_grace_days;
  const ends = books.subscription?.cancel_at;
  // Three months paid: cancelling now still runs to the end of the third one, so the discount stays for life.
  const f = books.founder?.discount ? books.founder : null, kept = !!f?.stone_at, left = f ? f.months_needed - f.months_paid : 0;

  const send = async (path, msg) => {
    setBusy(true);
    try {
      const { data } = await api.post(path);
      onChange({ ...books, subscription: { ...books.subscription, cancel_at: data.cancel_at } });
      setAsking(false);
      toast.success(msg);
    } catch (e) {
      toast.error(fmtErr(e.response?.data?.detail));
    } finally {
      setBusy(false);
    }
  };

  if (ends) {
    return (
      <div className="mt-6 text-sm" data-testid="membership-ending">
        <p>Your membership ends <strong>{fmtDay(ends)}</strong>. You won't be charged again. After that you have {days} days to download your Author Studio files.</p>
        <button className={`${BTN} mt-4`} disabled={busy} onClick={() => send("/membership/keep", "Your membership will keep going.")} data-testid="membership-keep">Keep my membership</button>
      </div>
    );
  }
  if (asking) {
    return (
      <div className="mt-6 text-sm" data-testid="membership-cancel-confirm">
        <p className="font-semibold">Cancel your membership?</p>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          <li>You won't be charged again.</li>
          <li>You keep everything until the end of the month you paid for.</li>
          <li>After that, you can still open and download your Author Studio books and files for {days} days. Nothing else in the members' area will be open.</li>
          <li>Then those books and files are erased for good.</li>
          {f && (kept
            ? <li data-testid="cancel-keeps-founding"><strong>You're locked in for life: 20% off all Legenddary SparkPrep products and 10% off all Legenddary products, including ones not made yet.</strong> You keep it, and your stone on the wall.</li>
            : <li data-testid="cancel-loses-founding"><strong>You lose your founding member discount for good,</strong> even if you join again later. {left === 1 ? "One more paid month" : `${left} more paid months`} and it's yours for life.</li>)}
        </ul>
        <div className="flex flex-wrap gap-3 mt-4">
          <button className={BTN} disabled={busy} onClick={() => send("/membership/cancel", "Your membership is cancelled.")} data-testid="membership-cancel-go">{busy ? "Cancelling…" : "Yes, cancel"}</button>
          <button className={BTN} disabled={busy} onClick={() => setAsking(false)}>Never mind</button>
        </div>
      </div>
    );
  }
  return <button className="mt-6 text-sm underline block" onClick={() => setAsking(true)} data-testid="membership-cancel">Cancel membership</button>;
}
