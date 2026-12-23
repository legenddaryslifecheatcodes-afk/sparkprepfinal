import { Link } from "react-router-dom";
import Nav from "@/components/Nav";
import { CheckCircle2, FileCheck2, Layers, Palette, Ruler, Zap, ArrowRight } from "lucide-react";
import { usePricing, money } from "@/lib/pricing";
import { HOME_FAQ } from "@/components/FirstBookArticle";

const CHECKS = [
  { icon: Ruler, title: "Sharp pictures", desc: "Find pictures that may print blurry because their resolution is too low.", span: "md:col-span-5", accent: true, link: ["/image-dpi-checker/", "Check a picture free"] },
  { icon: Palette, title: "Print-safe colors", desc: "Check screen colors and ink settings against printer requirements.", span: "md:col-span-4" },
  { icon: Layers, title: "Clean files", desc: "Catch see-through effects and stacked layers that can print incorrectly.", span: "md:col-span-3" },
  { icon: Zap, title: "Correct spine size", desc: "Check the spine against your page count and paper type.", span: "md:col-span-4", link: ["/book-spine-width-calculator/", "Spine width calculator"] },
  { icon: FileCheck2, title: "Printer-ready PDF", desc: "Check fonts, page size, bleed and PDF/X-1a requirements.", span: "md:col-span-5", accent: true },
  { icon: CheckCircle2, title: "Printer rules", desc: "Check against Amazon KDP, IngramSpark, Barnes & Noble Press and Lulu.", span: "md:col-span-3" },
];

const HOME_QUESTIONS = [
  HOME_FAQ[1],
  { q: "What does the free check look at?", a: "It checks your full cover (back, spine and front) or one page of your inside pages. It shows problems, where they are, and the printer rule involved." },
  { q: "Do I need an account or credit card?", a: "No. Upload your cover or inside pages, then enter your email to get your results." },
  { q: "Which printers does SparkPrep support?", a: "Amazon KDP, IngramSpark, Barnes & Noble Press and Lulu." },
  { q: "What does it cost after the free check?", a: "The full book service is $74.99 per book, or $49.99 per book with the $9.99/month membership." },
  { q: "Will passing the check guarantee printer approval?", a: "No automated check can guarantee a printer's final decision. SparkPrep checks your files against the printer's published rules and shows what it finds." },
];

function FreeCheckButton({ className = "" }) {
  return (
    <Link to="/audit" className={`min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-6 py-3 font-display font-black text-black shadow-[0_0_24px_rgba(229,193,88,0.22)] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3DC8A] ${className}`} data-testid="free-check-cta" data-track="free_check_cta_click">
      Check my book free <ArrowRight className="h-5 w-5" aria-hidden="true" />
    </Link>
  );
}

export default function Landing() {
  const pricing = usePricing();
  const freeAudit = pricing ? !!pricing.free_audit?.active : true;
  const price = pricing?.book?.price_cents;
  const memberPrice = pricing?.membership?.book_price_cents;
  const monthly = pricing?.membership?.price_cents;

  return (
    <div className="marketing min-h-screen noise-overlay">
      <Nav dark heroLogo />

      <main>
        <section className="relative overflow-hidden border-b border-neutral-900" data-testid="hero">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 75% 60% at 50% 10%, rgba(229,193,88,0.18), transparent 72%)" }} />
          <div className="relative max-w-5xl mx-auto px-5 pt-7 pb-10 md:pt-16 md:pb-16 text-center">
            <p className="font-mono-spec text-xs md:text-sm tracking-[0.18em] uppercase text-[#F3DC8A]">Legenddary SparkPrep A.P.P.S.</p>
            <h1 className="mt-3 mx-auto max-w-4xl font-display font-black italic text-[2rem] sm:text-4xl md:text-6xl tracking-tight leading-[1.08] text-white" data-testid="hero-title">
              Check your book for KDP and IngramSpark before you upload.
            </h1>
            <p className="mt-4 mx-auto max-w-3xl text-base sm:text-lg md:text-xl leading-relaxed text-neutral-100" data-testid="hero-intro">
              See what could get your book rejected, where it is, and how to fix it. {freeAudit ? "Upload your full cover or one page of your inside pages for a free check through December 31." : "Upload your cover or inside pages to see what needs attention before you submit."} No account, no credit card, just your email.
            </p>
            <div className="mt-5 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <FreeCheckButton className="w-full sm:w-auto text-base md:text-lg" />
              <a href="#how-it-works" className="min-h-11 inline-flex items-center justify-center px-3 font-semibold text-[#F3DC8A] underline decoration-[#D4AF37] underline-offset-4 hover:text-white">See how it works</a>
            </div>
            <p className="mt-4 text-sm md:text-base text-neutral-300">Built by an author whose book was rejected 18 times.</p>
          </div>
        </section>

        <section className="border-b border-neutral-900" aria-labelledby="checks-title">
          <div className="max-w-7xl mx-auto px-5 py-12 md:px-6 md:py-20">
            <p className="font-mono-spec text-xs tracking-widest uppercase text-[#D4AF37]">What SparkPrep checks for you</p>
            <h2 id="checks-title" className="mt-3 max-w-3xl font-display font-black text-3xl md:text-5xl tracking-tight">Know what needs fixing before the printer does.</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-12 md:mt-10">
              {CHECKS.map((item, i) => (
                <article key={item.title} className={`marketing-surface flex min-h-[180px] flex-col justify-between p-6 md:min-h-[205px] md:p-8 ${item.accent ? "border-[#D4AF37]/30 bg-gradient-to-br from-[#D4AF37]/[0.06] to-transparent" : ""} ${item.span}`} data-testid={`feature-${i}`}>
                  <span className={`flex h-10 w-10 items-center justify-center ${item.accent ? "bg-[#D4AF37] text-black" : "border border-neutral-700 text-white"}`}><item.icon className="h-5 w-5" aria-hidden="true" /></span>
                  <div className="mt-5">
                    <h3 className="font-display text-xl font-bold tracking-tight text-white md:text-2xl">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-300">{item.desc}</p>
                    {item.link && <a href={item.link[0]} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#F3DC8A] hover:text-white">{item.link[1]} <ArrowRight className="h-4 w-4" /></a>}
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-8"><FreeCheckButton /></div>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-8 border-b border-neutral-900 bg-neutral-950" aria-labelledby="how-title" data-testid="how-it-works">
          <div className="mx-auto max-w-6xl px-5 py-12 md:px-6 md:py-20">
            <p className="font-mono-spec text-xs tracking-widest uppercase text-[#D4AF37]">Three simple steps</p>
            <h2 id="how-title" className="mt-3 font-display text-3xl font-black tracking-tight md:text-5xl">How it works</h2>
            <ol className="mt-7 grid gap-4 md:mt-10 md:grid-cols-3">
              {[
                ["Upload", "Upload your cover or one page of your inside pages."],
                ["See every problem", "See where each problem is and the printer rule it breaks."],
                ["Fix and download", "Use the report to fix your files, then download your print-ready book with SparkPrep."],
              ].map(([title, body], i) => (
                <li key={title} className="border border-neutral-800 bg-white/[0.02] p-5 md:p-6">
                  <span className="font-display text-3xl font-black text-[#D4AF37]">0{i + 1}</span>
                  <h3 className="mt-3 font-display text-xl font-bold text-white">{title}</h3>
                  <p className="mt-2 leading-relaxed text-neutral-300">{body}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8"><FreeCheckButton /></div>
          </div>
        </section>

        <section className="border-b border-neutral-900" aria-labelledby="story-title">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-5 md:items-center md:px-6 md:py-20">
            <div className="md:col-span-3">
              <p className="font-mono-spec text-xs tracking-widest uppercase text-[#D4AF37]">Why SparkPrep exists</p>
              <h2 id="story-title" className="mt-3 font-display text-3xl font-black tracking-tight md:text-4xl">A rejection should not end your book.</h2>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-200 md:text-lg">Our founder’s book was rejected by the printer 18 times, and he almost quit. That is why SparkPrep exists: to check, fix, and prepare books before authors upload them. The story in our video was acted out with AI, but it really happened.</p>
              <a href="/about/" className="mt-4 inline-flex min-h-11 items-center font-semibold text-[#F3DC8A] underline underline-offset-4 hover:text-white">Read the full story <ArrowRight className="ml-2 h-4 w-4" /></a>
            </div>
            <div className="md:col-span-2">
              <video className="mx-auto aspect-[9/16] max-h-[470px] w-full max-w-[265px] border border-[#D4AF37]/40 bg-black" src="/media/sparkprep-animated-ad-theme.mp4" poster="/media/sparkprep-animated-ad-poster.jpg" controls playsInline preload="none" aria-label="SparkPrep founder story video" data-testid="home-commercial" />
              <p className="mt-2 text-center text-sm text-neutral-400">72-second founder story. Plays only when you press play.</p>
            </div>
          </div>
        </section>

        <section id="pricing" className="scroll-mt-8 border-b border-neutral-900 bg-gradient-to-b from-[#151007] to-[#0A0A0A]" aria-labelledby="pricing-title">
          <div className="mx-auto max-w-6xl px-5 py-12 md:px-6 md:py-20">
            <p className="font-mono-spec text-xs tracking-widest uppercase text-[#D4AF37]">Simple pricing</p>
            <h2 id="pricing-title" className="mt-3 font-display text-3xl font-black tracking-tight md:text-5xl">Start with a free check.</h2>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-neutral-300 md:text-lg">{freeAudit ? "Get your full cover or one page of your inside pages checked free through December 31." : "Check your cover or one page of your inside pages before you choose a full book service."}</p>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              <article className="border-2 border-[#D4AF37] bg-[#D4AF37]/[0.06] p-6 md:p-7">
                <p className="font-mono-spec text-xs uppercase tracking-widest text-[#F3DC8A]">Free book check</p>
                <p className="mt-3 font-display text-3xl font-black text-white">$0</p>
                <p className="mt-2 text-sm leading-relaxed text-neutral-300">Full cover check or one inside page. No account, no card, just your email.</p>
              </article>
              <article className="border border-neutral-700 bg-white/[0.02] p-6 md:p-7">
                <p className="font-mono-spec text-xs uppercase tracking-widest text-neutral-400">Per book</p>
                <p className="mt-3 font-display text-3xl font-black text-white">{price ? money(price) : "$74.99"}</p>
                <p className="mt-2 text-sm leading-relaxed text-neutral-300">Check and prepare your book’s cover, inside pages, or both.</p>
              </article>
              <article className="border border-neutral-700 bg-white/[0.02] p-6 md:p-7">
                <p className="font-mono-spec text-xs uppercase tracking-widest text-neutral-400">Member price</p>
                <p className="mt-3 font-display text-3xl font-black text-[#F3DC8A]">{memberPrice ? money(memberPrice) : "$49.99"} <span className="text-base font-semibold text-neutral-300">per book</span></p>
                <p className="mt-2 text-sm leading-relaxed text-neutral-300">With the {monthly ? money(monthly) : "$9.99"}/month membership.</p>
              </article>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <FreeCheckButton />
              <Link to="/pricing" className="min-h-11 inline-flex items-center justify-center rounded-xl border border-white/40 px-6 py-3 font-semibold text-white hover:border-white">See pricing</Link>
              <Link to="/register" className="min-h-11 inline-flex items-center justify-center px-4 py-3 text-neutral-300 underline underline-offset-4 hover:text-white">Start my book</Link>
            </div>
          </div>
        </section>

        <section className="border-b border-neutral-900" aria-labelledby="tools-title">
          <div className="mx-auto max-w-6xl px-5 py-12 md:px-6 md:py-16">
            <h2 id="tools-title" className="font-display text-2xl font-black text-white md:text-3xl">Free tools and guides</h2>
            <div className="mt-5 grid gap-3 text-neutral-200 sm:grid-cols-2 lg:grid-cols-3">
              <a className="min-h-11 underline decoration-[#D4AF37] underline-offset-4 hover:text-white" href="/guides/">Step-by-step book fix guides</a>
              <a className="min-h-11 underline decoration-[#D4AF37] underline-offset-4 hover:text-white" href="/tools/">Free book tools</a>
              <a className="min-h-11 underline decoration-[#D4AF37] underline-offset-4 hover:text-white" href="/how-to-self-publish-a-book/">How to self-publish a book</a>
              <a className="min-h-11 underline decoration-[#D4AF37] underline-offset-4 hover:text-white" href="/automated-publishing-production-system/">What A.P.P.S. means</a>
              <a className="min-h-11 underline decoration-[#D4AF37] underline-offset-4 hover:text-white" href="/features/">See all SparkPrep features</a>
            </div>
          </div>
        </section>

        <section className="border-b border-[#1E3A66] bg-gradient-to-b from-[#0A1A36] to-[#0D2245]" aria-labelledby="home-faq">
          <div className="mx-auto max-w-3xl px-5 py-12 md:px-6 md:py-16">
            <h2 id="home-faq" className="font-display text-3xl font-black tracking-tight text-white md:text-4xl">Common questions</h2>
            <div className="mt-6 divide-y divide-[#2A4A7A] border-y border-[#2A4A7A]">
              {HOME_QUESTIONS.map((item, i) => (
                <details key={item.q} className="group py-4" data-testid={`home-faq-${i}`} open={i === 0}>
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4"><h3 className="font-display text-lg font-bold text-white md:text-xl">{item.q}</h3><span aria-hidden="true" className="text-2xl text-[#D4AF37]">+</span></summary>
                  <p className="mt-3 leading-relaxed text-neutral-200">{item.a}</p>
                </details>
              ))}
            </div>
            <a href="/answers/" className="mt-4 inline-flex min-h-11 items-center text-[#F3DC8A] underline underline-offset-4 hover:text-white">See all answers</a>
          </div>
        </section>

        <section className="border-t border-neutral-900 bg-gradient-to-b from-[#0A0A0A] to-[#151007]" aria-labelledby="final-cta-title">
          <div className="mx-auto max-w-4xl px-5 py-14 text-center md:px-6 md:py-20">
            <h2 id="final-cta-title" className="font-display text-3xl font-black tracking-tight text-white md:text-5xl">Before you upload, check your book free.</h2>
            <div className="mt-6"><FreeCheckButton className="w-full text-base sm:w-auto md:text-lg" /></div>
            <p className="mt-3 text-sm text-neutral-300">{freeAudit ? "Free through December 31." : "Check your cover or one inside page."} No account. No credit card. Just your email.</p>
          </div>
        </section>
      </main>

      <footer className="border-t border-neutral-900 px-5 py-8 text-center text-sm text-neutral-400">
        <nav aria-label="Helpful pages" className="mx-auto flex max-w-4xl flex-wrap justify-center gap-x-6 gap-y-2">
          <a className="min-h-11 inline-flex items-center hover:text-white" href="/guides/">Guides</a>
          <a className="min-h-11 inline-flex items-center hover:text-white" href="/tools/">Free tools</a>
          <a className="min-h-11 inline-flex items-center hover:text-white" href="/pricing">Pricing</a>
          <a className="min-h-11 inline-flex items-center hover:text-white" href="/partners/">Partners</a>
          <a className="min-h-11 inline-flex items-center hover:text-white" href="/faq/">Help</a>
          <a className="min-h-11 inline-flex items-center hover:text-white" href="/privacy/">Privacy</a>
        </nav>
        <p className="mt-4">Legenddary’s SparkPrep · The Evolution of Self-Publishing · Power Without Complexity</p>
        <p className="mt-2">© <a className="underline hover:text-white" href="https://www.legenddary.com/">Legenddary</a> — Publish · Automate · Elevate</p>
      </footer>
    </div>
  );
}
