import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, fmtErr } from "@/lib/api";
import { toast } from "sonner";
import { Sparkles, ImageIcon } from "lucide-react";
import AiCreditsNote from "@/components/ai/AiCreditsNote";
import { refreshAiCredits } from "@/lib/aiCredits";

export default function AICoverDialog({ open, onOpenChange, projectId, onGenerated }) {
  const [prompt, setPrompt] = useState("");
  const [genre, setGenre] = useState("");
  const slot = "full_wrap";
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(null);   // "credits" once the server says the AI credits ran out
  const [blockedMsg, setBlockedMsg] = useState("");

  const generate = async () => {
    if (!prompt.trim()) { toast.error("Describe the cover art you want first"); return; }
    setBusy(true);
    try {
      const { data } = await api.post(`/projects/${projectId}/ai-cover`, { prompt, genre: genre || null, slot });
      toast.success("AI cover generated — run Auto-Fix to prep it for print.");
      refreshAiCredits();
      onGenerated?.(data);
      onOpenChange(false);
    } catch (e) {
      const d = e.response?.data?.detail;
      if (e.response?.status === 402) { setBlocked("credits"); setBlockedMsg(typeof d === "object" && d?.msg ? d.msg : ""); refreshAiCredits(); }
      toast.error(fmtErr(d));
    }
    finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl" data-testid="ai-cover-dialog">
        <DialogHeader>
          <DialogTitle className="font-display font-black text-2xl tracking-tighter flex items-center gap-2">
            <ImageIcon className="w-5 h-5" /> AI Cover Generation
          </DialogTitle>
          <DialogDescription className="text-xs text-neutral-500 font-mono-spec tracking-widest uppercase">
            Generates artwork only — no title text baked in, so it composites cleanly with your title/spine.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 mt-2">
          {/* Owner, 2026-12-27: free accounts use this on their free AI credits (25 a picture, the cover editor's credits). */}
          <AiCreditsNote pool="cover" blocked={blocked} message={blockedMsg} />
          <div>
            <Label className="font-mono-spec text-[10px] tracking-widest uppercase text-neutral-500">Describe the cover art</Label>
            <Textarea rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} className="mt-1" placeholder="A lone lighthouse on a storm-lit cliff, moody teal and orange palette, oil painting style" data-testid="ai-cover-prompt" />
          </div>
          <div>
            <Label className="font-mono-spec text-[10px] tracking-widest uppercase text-neutral-500">Genre (optional)</Label>
            <Input value={genre} onChange={(e) => setGenre(e.target.value)} className="mt-1" placeholder="Literary Thriller" data-testid="ai-cover-genre" />
            <p className="text-[11px] text-neutral-500 mt-2">Generated as a full cover wrap (back, spine and front), sized exactly to your book.</p>
          </div>
        </div>
        <button
          onClick={generate}
          disabled={busy}
          className="mt-4 w-full bg-black text-white py-3 font-mono-spec text-xs tracking-widest uppercase hover:bg-neutral-800 disabled:opacity-50 flex items-center justify-center gap-2 btn-industrial"
          data-testid="ai-cover-generate"
        >
          <Sparkles className="w-4 h-4" /> {busy ? "Generating…" : "Generate Cover Art · 25 AI credits"}
        </button>
      </DialogContent>
    </Dialog>
  );
}
