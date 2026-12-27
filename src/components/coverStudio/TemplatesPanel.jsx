import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { GENRES } from "@/lib/coverStudio/templates";
import { FREE_DESIGNS, MEMBER_DESIGNS, galleryFor } from "@/lib/coverStudio/gallery";
import { renderThumb } from "@/lib/coverStudio/thumbs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { money, usePricing } from "@/lib/pricing";
import { Lock } from "lucide-react";

const PAGE = 24;

function useThumb(tpl, geo, words, width) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!tpl) return undefined;
    let live = true;
    setUrl(null);
    renderThumb(tpl.key, geo, words, width).then((u) => { if (live) setUrl(u); }).catch(() => {});
    return () => { live = false; };
  }, [tpl, geo, words, width]);
  return url;
}

function Thumb({ tpl, geo, words, onPick, busy, locked }) {
  const url = useThumb(tpl, geo, words, 150);
  const ratio = geo.full_cover.panel_height / geo.full_cover.panel_width;
  return (
    <button
      onClick={() => onPick(tpl)}
      disabled={busy}
      className="group text-left disabled:opacity-60"
      data-testid={`studio-template-${tpl.key}`}
      title={locked ? `${tpl.name} (members)` : tpl.name}
    >
      <div className="relative w-full bg-neutral-200 border border-neutral-300 group-hover:border-black transition-colors overflow-hidden" style={{ paddingTop: `${ratio * 100}%` }}>
        {url ? <img src={url} alt={`${tpl.name} book cover template`} className="absolute inset-0 w-full h-full object-cover" /> : <div className="absolute inset-0 animate-pulse bg-neutral-200" />}
        {locked && <span className="absolute top-1 right-1 w-5 h-5 flex items-center justify-center bg-black/80 text-white" aria-hidden="true"><Lock className="w-3 h-3" /></span>}
      </div>
      <div className="mt-1 text-[10px] leading-tight text-neutral-600 truncate">{tpl.name}</div>
    </button>
  );
}

/** A members' design, drawn big with the author's own title on it, and a plain way to join. */
function MemberDesign({ tpl, geo, words, onClose }) {
  const url = useThumb(tpl, geo, words, 520);
  const pricing = usePricing();
  const price = (pricing?.founding?.left > 0 ? pricing.founding : pricing?.membership)?.price_cents;
  return (
    <Dialog open={!!tpl} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto" data-testid="studio-member-design">
        <div className="grid sm:grid-cols-2 gap-5 items-center">
          <div className="bg-neutral-200 shadow-xl max-w-[260px] sm:max-w-none mx-auto w-full">
            {url ? <img src={url} alt={`${tpl?.name} book cover template`} className="w-full block" /> : <div className="w-full animate-pulse" style={{ paddingTop: "150%" }} />}
          </div>
          <DialogHeader className="text-left space-y-3">
            <div className="font-mono-spec text-[10px] tracking-widest uppercase text-emerald-700">Members' design</div>
            <DialogTitle className="font-display font-black text-2xl">{tpl?.name}</DialogTitle>
            <DialogDescription className="text-sm text-neutral-700">
              This cover is for Legenddary SparkPrep members. Members get all {MEMBER_DESIGNS.length} of these designs, a lower price on every book, and their own book vault.
            </DialogDescription>
            <Link to="/pricing" className="block text-center py-3 btn-gold font-mono-spec text-xs tracking-widest uppercase btn-industrial" data-testid="studio-join" data-next-step="Join to use this cover">
              {price ? `Join for ${money(price)} a month` : "See membership"}
            </Link>
            <button onClick={onClose} className="w-full py-2 text-xs underline text-neutral-600">Keep looking. {FREE_DESIGNS.length} designs are free.</button>
            <p className="text-[11px] text-neutral-500">Your cover is saved in this browser, so it will be here when you come back. Any cover you make as a member stays yours.</p>
          </DialogHeader>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function TemplatesPanel({ geo, words, onPick, busy, genre, setGenre, isMember }) {
  const [shown, setShown] = useState(PAGE);
  const [look, setLook] = useState(null);
  const { free, member } = useMemo(() => {
    const all = galleryFor(genre);
    return { free: all.filter((t) => t.tier === "free"), member: all.filter((t) => t.tier === "member") };
  }, [genre]);
  useEffect(() => setShown(PAGE), [genre]);
  // Thumbnails show the author's own title, but re-draw only once they stop typing.
  const [thumbWords, setThumbWords] = useState(words);
  useEffect(() => {
    const t = setTimeout(() => setThumbWords({ title: words.title, author: words.author, subtitle: words.subtitle }), 600);
    return () => clearTimeout(t);
  }, [words.title, words.author, words.subtitle]);

  if (!geo) return null;
  const pick = (tpl) => (tpl.tier === "member" && !isMember ? setLook(tpl) : onPick(tpl.key));
  const grid = (list, locked) => (
    <div className="grid grid-cols-3 gap-2">
      {list.map((tpl) => <Thumb key={tpl.key} tpl={tpl} geo={geo} words={thumbWords} onPick={pick} busy={busy} locked={locked} />)}
    </div>
  );
  return (
    <div data-testid="studio-templates">
      <p className="text-[11px] text-neutral-600 mb-3">Real cover designs, sized to your book. Pick one, then change anything.</p>
      <div className="flex flex-wrap gap-1.5 mb-4">
        {GENRES.map(([k, label]) => (
          <button
            key={k}
            onClick={() => setGenre(k)}
            className={`px-2 py-1 text-[10px] font-mono-spec tracking-wider uppercase border ${genre === k ? "bg-black text-white border-black" : "bg-white border-neutral-300 hover:border-black"}`}
            data-testid={`studio-genre-${k}`}
          >
            {label}
          </button>
        ))}
      </div>

      {free.length > 0 && (
        <section className="mb-6" data-testid="studio-free-designs">
          <h3 className="font-display font-bold text-sm mb-2">Free for everybody <span className="font-normal text-neutral-500">({free.length})</span></h3>
          {grid(free, false)}
        </section>
      )}

      {member.length > 0 && (
        <section data-testid="studio-member-designs">
          <h3 className="font-display font-bold text-sm mb-1 flex items-center gap-1.5 border-t-2 border-emerald-600 pt-3">
            {isMember ? "Your members' designs" : "Members' designs"} <span className="font-normal text-neutral-500">({member.length})</span>
          </h3>
          {!isMember && <p className="text-[11px] text-neutral-600 mb-2">Tap one to see your title on it.</p>}
          {grid(member.slice(0, shown), !isMember)}
          {shown < member.length && (
            <button onClick={() => setShown(shown + PAGE)} className="mt-3 w-full py-2 border border-neutral-300 hover:border-black text-xs font-mono-spec tracking-widest uppercase" data-testid="studio-templates-more">
              Show more ({member.length - shown} left)
            </button>
          )}
        </section>
      )}
      <MemberDesign tpl={look} geo={geo} words={thumbWords} onClose={() => setLook(null)} />
    </div>
  );
}
