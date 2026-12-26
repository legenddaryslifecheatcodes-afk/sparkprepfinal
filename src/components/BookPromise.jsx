import { CalendarClock, EyeOff, Library, LockKeyhole } from "lucide-react";

// The members' rules in plain words (owner, 2026-12-25). Same promises as section 6 of public/privacy/index.html and
// the server (backend book_pass/entitlements.py, 30 days): change all three together.
const RULES = [
  [Library, "Your books stay", "Every book and file stays in your library for as long as you're a member."],
  [EyeOff, "We don't look", "It's private. Only you can open your library. We never open it, read it or review what's in it."],
  [CalendarClock, "If you cancel, you get 30 days", "Your membership runs to the end of the month you paid for. Then you have 30 days to open your folders and download your files. Nothing else stays open."],
  [LockKeyhole, "After the 30 days", "Your library is erased for good. Come back before then and it's all still here."],
];

export default function BookPromise({ className = "" }) {
  return (
    <section id="your-books" className={`st-card p-6 sm:p-9 scroll-mt-28 ${className}`} data-testid="book-promise">
      <div className="st-eyebrow">Our promise to members</div>
      <h2 className="st-serif text-2xl sm:text-3xl mt-3">How we keep your books</h2>
      <div className="grid sm:grid-cols-2 gap-x-10 gap-y-7 mt-7">
        {RULES.map(([Icon, title, text]) => (
          <div key={title} className="flex gap-4">
            <Icon className="w-6 h-6 mt-0.5 flex-none text-[var(--st-green)]" />
            <div><h3 className="font-semibold text-[17px]">{title}</h3><p className="st-muted text-[15px] mt-1 leading-relaxed">{text}</p></div>
          </div>
        ))}
      </div>
      <p className="st-faint text-sm mt-7">You can delete any file yourself, any time. The full policy is on our <a href="/privacy/" className="underline hover:text-[var(--st-ivory)]">privacy page</a>.</p>
    </section>
  );
}
