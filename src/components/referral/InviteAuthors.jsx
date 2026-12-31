import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Copy } from "lucide-react";

// Referral credits (owner, 2026-12-31): each author's own invite link and what it has earned.
// The numbers come from GET /api/referral; nothing is promised here that the server doesn't give.
export default function InviteAuthors() {
  const [r, setR] = useState(null);
  useEffect(() => { api.get("/referral").then(({ data }) => setR(data)).catch(() => setR(null)); }, []);
  if (!r) return null;
  const link = `${window.location.origin}${r.path}&next=/interior-studio`;
  const copy = () => {
    navigator.clipboard?.writeText(link);
    toast.success("Invite link copied");
    window.spTrack?.("invite-link-copied");
  };
  return (
    <div className="bg-[#111111] border border-white/15 p-6 md:col-span-2" id="invite" data-testid="invite-authors">
      <div className="font-mono-spec text-[10px] tracking-widest uppercase text-neutral-400">Invite authors, earn AI credits</div>
      <p className="text-sm mt-3 text-neutral-300">
        Send this link to an author friend. When they sign up free and use an AI helper for the first time, you get{" "}
        <span className="text-white font-semibold">{r.credits_each} AI credits for the book editor and {r.credits_each} for the cover editor</span>.
        These credits never expire. Up to {r.max_per_month} authors a month.
      </p>
      <div className="mt-4 flex gap-2">
        <input readOnly value={link} className="flex-1 bg-transparent border border-neutral-700 px-3 py-2 text-xs text-neutral-200" data-testid="invite-link" />
        <button onClick={copy} className="border border-[#d8d8d8] px-4 py-2 font-mono-spec text-[10px] tracking-widest uppercase hover:bg-white hover:text-black transition-colors flex items-center gap-1.5" data-testid="invite-copy">
          <Copy className="w-3.5 h-3.5" /> Copy
        </button>
      </div>
      <div className="mt-3 text-xs text-neutral-400" data-testid="invite-stats">
        {r.joined} signed up with your link · {r.rewarded} used an AI helper · {r.credits_earned} credits earned in each editor
      </div>
    </div>
  );
}
