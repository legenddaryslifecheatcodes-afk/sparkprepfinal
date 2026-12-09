import { Link } from "react-router-dom";
import Nav from "@/components/Nav";
import SeasonBanner from "@/components/SeasonBanner";
import FoundersLaunchBanner from "@/components/FoundersLaunchBanner";
import { LogoMark, SparkPrepLogo } from "@/components/Logo";
import BrandWatermark from "@/components/BrandWatermark";
import GuaranteeSeal from "@/components/GuaranteeSeal";
import { CheckCircle2, Zap, FileCheck2, Palette, Ruler, Layers, Flame, ArrowRight, AlertTriangle, DollarSign, Clock, Shield } from "lucide-react";

export default function Landing() {
  return (
    <div className="marketing min-h-screen noise-overlay">
      <FoundersLaunchBanner />
      <SeasonBanner />
      <Nav dark />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <BrandWatermark variant="dark" position="hero-left" scale={0.62} maxPx={780} />

        <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-28 grid md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-7">
            <div className="flex items-center gap-3">
              <LogoMark size={32} />
              <span className="font-mono-spec text-[10px] tracking-[0.28em] uppercase text-[#D4AF37]">
                Publish · Automate · Elevate
              </span>
            </div>

            <span className="mt-8 inline-flex items-center gap-2 font-mono-spec text-xs tracking-widest uppercase text-[#D4AF37] border border-[#D4AF37]/50 bg-[#D4AF37]/10 px-3 py-1.5" data-testid="hero-tag">
              Self-Publishing Made Simple
            </span>

            <h1 className="font-display font-black text-5xl md:text-7xl lg:text-8xl tracking-tighter mt-8 leading-[0.9]" data-testid="hero-title">
              Your book,<br />
              <span className="text-[#D4AF37]" style={{ background: "linear-gradient(180deg, #E5C158, #D4AF37 55%, #B8933E)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>print-ready</span><br />
              in minutes.
            </h1>

            <p className="mt-8 text-lg text-neutral-400 max-w-xl leading-relaxed">
              SparkPrep formats your interior, designs your cover, checks every file against <span className="text-white font-semibold">KDP, IngramSpark, Barnes&nbsp;&&nbsp;Noble, and Lulu</span> requirements, fixes problems automatically, and exports a print-ready PDF. No design skills needed. No expensive freelancers. Just upload and go.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/register" className="btn-gold px-7 py-4 font-mono-spec text-xs tracking-widest uppercase flex items-center gap-2 btn-industrial" data-testid="hero-cta-primary">
                Prep My First Book <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/audit" className="btn-spark px-7 py-4 font-mono-spec text-xs tracking-widest uppercase text-white flex items-center gap-2 btn-industrial" data-testid="hero-cta-audit">
                <Flame className="w-3.5 h-3.5" /> Try the 99¢ Audit
              </Link>
              <Link to="/pricing" className="border border-neutral-700 text-white px-7 py-4 font-mono-spec text-xs tracking-widest uppercase hover:border-[#D4AF37] hover:text-[#D4AF37] btn-industrial" data-testid="hero-cta-secondary">
                See Pricing
              </Link>
              <Link to="/specs" className="border border-neutral-700 text-white px-7 py-4 font-mono-spec text-xs tracking-widest uppercase hover:border-[#D4AF37] hover:text-[#D4AF37] btn-industrial" data-testid="hero-cta-specs">
                Spec Library
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-6 text-xs font-mono-spec tracking-widest text-neutral-500 uppercase">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37]" /> IngramSpark</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37]" /> Amazon KDP</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37]" /> Barnes & Noble</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37]" /> Lulu</span>
            </div>
          </div>

          {/* Editor mock */}
          <div className="md:col-span-5 relative">
            <GuaranteeSeal
              size={104}
              className="block absolute -top-6 -right-3 sm:-top-8 sm:-right-6 sm:w-[128px] sm:h-[128px] z-10 -rotate-12 drop-shadow-[0_6px_18px_rgba(0,0,0,0.55)]"
            />
            <div className="marketing-surface border-[#D4AF37]/20 p-4 relative">
              <div className="flex items-center justify-between text-xs font-mono-spec text-neutral-500 mb-3 uppercase tracking-widest">
                <span>Cover · 6" × 9"</span>
                <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> PASS</span>
              </div>
              <div className="aspect-[3/4] bg-neutral-950 relative overflow-hidden">
                <div className="absolute inset-2 book-mockup bg-gradient-to-br from-[#3A2A0A] via-[#0A0A0A] to-[#0A0A0A] flex flex-col justify-between p-6 border-l-2 border-[#D4AF37]">
                  <div>
                    <p className="font-mono-spec text-[10px] tracking-widest uppercase text-[#D4AF37]">Novel</p>
                    <h3 className="font-display font-black text-2xl text-white mt-1 tracking-tight">The Long Print</h3>
                  </div>
                  <p className="font-mono-spec text-[10px] text-[#D4AF37]/80 tracking-widest">M. J. HANLON</p>
                </div>
                <div className="absolute inset-4 overlay-bleed pointer-events-none opacity-70" />
                <div className="absolute inset-6 overlay-trim pointer-events-none opacity-70" />
                <div className="absolute inset-8 overlay-safe pointer-events-none opacity-70" />
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3 text-[10px] font-mono-spec tracking-widest">
                <div className="border border-neutral-800 p-2">
                  <div className="text-neutral-500">DPI</div>
                  <div className="text-emerald-400">312</div>
                </div>
                <div className="border border-neutral-800 p-2">
                  <div className="text-neutral-500">COLOR</div>
                  <div className="text-emerald-400">CMYK</div>
                </div>
                <div className="border border-[#D4AF37]/40 bg-[#D4AF37]/5 p-2">
                  <div className="text-neutral-500">SPINE</div>
                  <div className="text-[#D4AF37]">0.451"</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Commercial / Demo Video */}
      <section className="border-t border-neutral-900 bg-neutral-950">
        <div className="max-w-4xl mx-auto px-6 py-16 text-center">
          <span className="font-mono-spec text-xs tracking-widest uppercase text-[#D4AF37]">[ See It In Action ]</span>
          <h2 className="font-display font-black text-3xl md:text-4xl tracking-tighter mt-3">Watch how SparkPrep works</h2>
          <div className="mt-8 aspect-video bg-neutral-900 border border-neutral-800 flex items-center justify-center overflow-hidden">
            {/* Replace the placeholder below with your video embed */}
            <div className="text-neutral-500 font-mono-spec text-sm tracking-widest uppercase" id="sparkprep-demo-video">
              <p className="text-neutral-400 text-lg mb-2">Commercial Coming Soon</p>
              <p className="text-xs text-neutral-600">Drop your YouTube or Vimeo embed here</p>
            </div>
          </div>
        </div>
      </section>

      {/* First-Time Self-Publisher Guide — SEO content targeting long-tail keywords */}
      <section className="border-t border-neutral-900" id="self-publishing-guide">
        <div className="max-w-4xl mx-auto px-6 py-24">
          <span className="font-mono-spec text-xs tracking-widest uppercase text-[#D4AF37]">[ New to Self-Publishing? ]</span>
          <h2 className="font-display font-black text-3xl md:text-5xl tracking-tighter mt-3">
            Why your first book keeps getting <span className="text-[#D4AF37]">rejected</span> — and how to fix it
          </h2>

          <article className="mt-12 space-y-10 text-neutral-300 leading-relaxed">
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 shrink-0 flex items-center justify-center border border-red-500/40 bg-red-500/10 mt-1">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-white">The problem: you upload your book and it gets rejected</h3>
                <p className="mt-2">
                  You wrote your book. You formatted it the best you could. You uploaded it to Amazon KDP or IngramSpark. Then you got that email: "Your file does not meet our specifications." Maybe your images aren't high enough quality. Maybe your colors are wrong for printing. Maybe your margins are off by a hair. The worst part? They don't tell you exactly what's wrong — they just say no. So you guess, re-upload, and get rejected again.
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 shrink-0 flex items-center justify-center border border-amber-500/40 bg-amber-500/10 mt-1">
                <DollarSign className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-white">Option 1: Hire a freelancer — $500 to $2,000+</h3>
                <p className="mt-2">
                  You can pay someone to format your book. Interior layout runs <strong className="text-white">$150 to $800</strong>. Cover design is another <strong className="text-white">$200 to $700</strong>. That's $350 to $1,500 before you even know if the files will actually pass. Turnaround? <strong className="text-white">1 to 4 weeks</strong>. And if the freelancer misses something, you're going back and forth paying more. For a first-time author on a budget, that's a huge gamble.
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 shrink-0 flex items-center justify-center border border-amber-500/40 bg-amber-500/10 mt-1">
                <Clock className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-white">Option 2: Professional publishing service — $800 to $3,000+</h3>
                <p className="mt-2">
                  Some authors hire a full publishing-services company to handle everything — formatting, file checks, sometimes even printing. Expect to pay <strong className="text-white">$800 to $3,000</strong>. Turnaround is <strong className="text-white">2 to 6 weeks</strong>. The quality is usually good, but most first-time authors can't afford to spend that kind of money on their first book.
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 shrink-0 flex items-center justify-center border border-[#D4AF37]/40 bg-[#D4AF37]/10 mt-1">
                <Shield className="w-5 h-5 text-[#D4AF37]" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-white">Option 3: SparkPrep — do it yourself, the right way, in minutes</h3>
                <p className="mt-2">
                  SparkPrep does what freelancers and publishing companies do — but <strong className="text-white">you stay in control and it takes minutes, not weeks</strong>. Format your interior. Design your cover. SparkPrep checks every file against the exact rules that KDP, IngramSpark, Barnes & Noble, and Lulu require, fixes problems automatically, and exports a print-ready PDF that won't get rejected.
                </p>
                <p className="mt-3">
                  Start free with <strong className="text-white">unlimited previews and file checks</strong>. When you're ready to export, paid plans cost less than a single freelancer session. No middlemen. No waiting. No more rejection emails.
                </p>
              </div>
            </div>

            <div className="mt-8 p-6 border border-[#D4AF37]/30 bg-[#D4AF37]/[0.04]">
              <p className="font-display font-bold text-lg text-white">Here's the truth:</p>
              <p className="mt-2 text-neutral-300">
                You don't need to spend hundreds or thousands of dollars to get your book print-ready. You don't need to wait weeks. SparkPrep handles formatting, file checks, fixes, and export — so you can publish with confidence on your very first try.
              </p>
              <div className="mt-4">
                <Link to="/register" className="btn-gold px-6 py-3 font-mono-spec text-xs tracking-widest uppercase inline-flex items-center gap-2 btn-industrial">
                  Try SparkPrep Free <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Feature Bento */}
      <section className="border-t border-neutral-900">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <span className="font-mono-spec text-xs tracking-widest uppercase text-[#D4AF37]">[ What SparkPrep Checks For You ]</span>
          <h2 className="font-display font-black text-4xl md:text-5xl tracking-tighter mt-3 max-w-3xl">Every reason your book gets<br />rejected, <span className="text-[#D4AF37]">fixed automatically</span>.</h2>

          <div className="grid md:grid-cols-12 gap-4 mt-14">
            {[
              { icon: Ruler, title: "Image Quality Check", desc: "See instantly if your images are sharp enough for print. Green means good, red means fix it.", span: "md:col-span-5", accent: true },
              { icon: Palette, title: "Color Conversion", desc: "Printers need CMYK colors, not screen colors. SparkPrep converts them in one click.", span: "md:col-span-4" },
              { icon: Layers, title: "File Cleanup", desc: "Layers and transparency cause print errors. SparkPrep flattens everything automatically.", span: "md:col-span-3" },
              { icon: Zap, title: "Spine Calculator", desc: "Enter your page count, get the exact spine width for your cover. No math required.", span: "md:col-span-4" },
              { icon: FileCheck2, title: "Print-Ready PDF Export", desc: "Every export includes embedded fonts, high-res images, and correct margins.", span: "md:col-span-5", accent: true },
              { icon: CheckCircle2, title: "Works With All 4 Platforms", desc: "Built-in rules for KDP, IngramSpark, Barnes & Noble, and Lulu.", span: "md:col-span-3" },
            ].map((f, i) => (
              <div key={i} className={`marketing-surface p-8 ${f.accent ? "border-[#D4AF37]/30 bg-gradient-to-br from-[#D4AF37]/[0.06] to-transparent" : ""} ${f.span} min-h-[220px] flex flex-col justify-between`} data-testid={`feature-${i}`}>
                <div className={`w-10 h-10 flex items-center justify-center ${f.accent ? "bg-[#D4AF37] text-black" : "border border-neutral-700 text-white"}`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-2xl tracking-tight text-white">{f.title}</h3>
                  <p className="text-neutral-400 text-sm mt-2 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section className="border-t border-neutral-900 bg-neutral-950">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <span className="font-mono-spec text-xs tracking-widest uppercase text-[#D4AF37]">[ Workflow ]</span>
          <h2 className="font-display font-black text-4xl md:text-5xl tracking-tighter mt-3 max-w-3xl">Five steps.<br />Then <span className="text-[#D4AF37]">publish</span>.</h2>
          <div className="grid md:grid-cols-5 gap-4 mt-12">
            {["Pick your platform", "Set your book size", "Enter page count", "Upload your file", "Export print-ready PDF"].map((step, i) => (
              <div key={i} className={`border ${i === 4 ? "border-[#D4AF37] bg-[#D4AF37]/5" : "border-neutral-800"} p-6`} data-testid={`step-${i}`}>
                <div className={`font-mono-spec text-[10px] tracking-widest ${i === 4 ? "text-[#D4AF37]" : "text-neutral-600"}`}>STEP {String(i + 1).padStart(2, "0")}</div>
                <div className={`font-display font-bold text-xl mt-4 tracking-tight ${i === 4 ? "text-[#D4AF37]" : "text-white"}`}>{step}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-neutral-900 bg-gradient-to-b from-[#0A0A0A] to-[#151007]">
        <div className="max-w-4xl mx-auto px-6 py-24 text-center">
          <div className="flex flex-col items-center gap-4">
            <SparkPrepLogo height={140} />
            <LogoMark size={44} />
          </div>
          <h2 className="font-display font-black text-4xl md:text-6xl tracking-tighter mt-8">
            Stop guessing.<br />
            <span style={{ background: "linear-gradient(180deg, #E5C158, #D4AF37 55%, #B8933E)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Start printing.</span>
          </h2>
          <p className="text-neutral-400 mt-6 max-w-xl mx-auto">Start free — check your files unlimited times. Upgrade when you're ready to export. No credit card needed. Or run a quick 99¢ file check right now, no account required.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="btn-gold px-8 py-4 font-mono-spec text-xs tracking-widest uppercase btn-industrial" data-testid="footer-cta">
              Get Started — It's Free
            </Link>
            <Link to="/audit" className="btn-spark text-white px-8 py-4 font-mono-spec text-xs tracking-widest uppercase btn-industrial" data-testid="footer-audit">
              Or Run a 99¢ Audit
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-neutral-900 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8 text-sm">
            <div>
              <div className="font-mono-spec text-[10px] tracking-widest uppercase text-[#D4AF37] mb-3">Product</div>
              <div className="space-y-2">
                <Link to="/pricing" className="block text-neutral-400 hover:text-white transition-colors">Plans & Pricing</Link>
                <Link to="/audit" className="block text-neutral-400 hover:text-white transition-colors">99¢ Audit</Link>
                <Link to="/specs" className="block text-neutral-400 hover:text-white transition-colors">Spec Library</Link>
              </div>
            </div>
            <div>
              <div className="font-mono-spec text-[10px] tracking-widest uppercase text-[#D4AF37] mb-3">Get Started</div>
              <div className="space-y-2">
                <Link to="/register" className="block text-neutral-400 hover:text-white transition-colors">Create Free Account</Link>
                <Link to="/login" className="block text-neutral-400 hover:text-white transition-colors">Log In</Link>
                <Link to="/audit" className="block text-neutral-400 hover:text-white transition-colors">Run an Audit</Link>
              </div>
            </div>
            <div>
              <div className="font-mono-spec text-[10px] tracking-widest uppercase text-[#D4AF37] mb-3">Learn</div>
              <div className="space-y-2">
                <a href="#self-publishing-guide" className="block text-neutral-400 hover:text-white transition-colors">First-Time Author Guide</a>
                <Link to="/specs" className="block text-neutral-400 hover:text-white transition-colors">Platform Specs</Link>
              </div>
            </div>
            <div>
              <div className="font-mono-spec text-[10px] tracking-widest uppercase text-[#D4AF37] mb-3">Company</div>
              <div className="space-y-2">
                <a href="https://legenddary.com" className="block text-neutral-400 hover:text-white transition-colors" target="_blank" rel="noopener noreferrer">Legenddary.com</a>
              </div>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-neutral-900 text-xs text-neutral-600 font-mono-spec tracking-widest uppercase text-center">
            © Legenddary — Publish · Automate · Elevate · We Build. You Legenddary.
          </div>
        </div>
      </footer>
    </div>
  );
}
