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
              APPS · Automated Publishing Production System
            </span>

            <h1 className="font-display font-black text-5xl md:text-7xl lg:text-8xl tracking-tighter mt-8 leading-[0.9]" data-testid="hero-title">
              From idea to<br />
              <span className="text-[#D4AF37]" style={{ background: "linear-gradient(180deg, #E5C158, #D4AF37 55%, #B8933E)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>print-ready</span><br />
              in one system.
            </h1>

            <p className="mt-8 text-lg text-neutral-400 max-w-xl leading-relaxed">
              <strong className="text-white">Legenddary SparkPrep</strong> is the self-publishing industry's first <span className="text-white font-semibold">Automated Publishing Production System (APPS)</span> — interior formatting, cover design, preflight checks, auto-repairs, and compliant PDF/X-1a export. From idea to print-ready for KDP, IngramSpark, Barnes&nbsp;&&nbsp;Noble, and Lulu.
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
            <div className="mt-5 flex flex-wrap items-center gap-3 text-[11px] font-mono-spec tracking-widest text-[#D4AF37]/50 uppercase">
              <span>The Evolution of Self Publishing</span>
              <span className="text-neutral-700">·</span>
              <span>Power Without Complexity</span>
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
          <h2 className="font-display font-black text-3xl md:text-4xl tracking-tighter mt-3">Watch how <span className="text-[#D4AF37]">Legenddary SparkPrep</span> works</h2>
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
            Why every first-time author needs an <span className="text-[#D4AF37]">Automated Publishing Production System</span>
          </h2>

          <article className="mt-12 space-y-10 text-neutral-300 leading-relaxed">
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 shrink-0 flex items-center justify-center border border-red-500/40 bg-red-500/10 mt-1">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-white">The problem: rejected uploads and wasted weeks</h3>
                <p className="mt-2">
                  You finished your manuscript. You formatted it. You uploaded to KDP or IngramSpark. Then you got the dreaded rejection email: "Your file does not meet our specifications." Maybe the images are 150 DPI instead of 300. Maybe the colors are RGB instead of CMYK. Maybe the bleed is off by a fraction of an inch. These platforms do not tell you exactly what is wrong — they just say no.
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
                  A professional book formatter charges <strong className="text-white">$150 to $800 for interior layout</strong> and <strong className="text-white">$200 to $700 for cover design</strong>. That is $350 to $1,500 before you even know if the files will pass the platform's checks. Turnaround is typically <strong className="text-white">1 to 4 weeks</strong>. If the formatter misses a spec, you go back and forth again. For a first-time author on a budget, that is a lot of money and time riding on someone else getting it right.
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 shrink-0 flex items-center justify-center border border-amber-500/40 bg-amber-500/10 mt-1">
                <Clock className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-white">Option 2: Professional prepress service — $800 to $3,000+</h3>
                <p className="mt-2">
                  Some authors go straight to a prepress or publishing-services company. These outfits handle formatting, preflight, and sometimes even printing. Expect to pay <strong className="text-white">$800 to $3,000</strong> depending on the package. Turnaround is <strong className="text-white">2 to 6 weeks</strong>. Quality is usually high, but the price is out of reach for most indie authors publishing their first book.
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 shrink-0 flex items-center justify-center border border-[#D4AF37]/40 bg-[#D4AF37]/10 mt-1">
                <Shield className="w-5 h-5 text-[#D4AF37]" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-white">Option 3: Legenddary SparkPrep — your entire publishing production line in one system</h3>
                <p className="mt-2">
                  <strong className="text-white">Legenddary SparkPrep</strong> is the self-publishing industry's first <strong className="text-white">Automated Publishing Production System (APPS)</strong>. It doesn't just check your files — it repairs them and takes you from idea to print-ready. Interior formatting, cover design, preflight checks against KDP, IngramSpark, Barnes & Noble, and Lulu specs, auto-repairs for DPI, color mode, bleed, trim, spine width, and fonts — then exports a compliant PDF/X-1a. Everything that used to require multiple freelancers, multiple tools, and multiple weeks, in one place.
                </p>
                <p className="mt-3">
                  The free tier gives you <strong className="text-white">unlimited previews and compliance reports</strong>. Paid plans start at a fraction of what a single freelancer session costs. No juggling vendors. No waiting weeks. No guessing why your upload got rejected.
                </p>
              </div>
            </div>

            <div className="mt-8 p-6 border border-[#D4AF37]/30 bg-[#D4AF37]/[0.04]">
              <p className="font-display font-bold text-lg text-white">The bottom line for first-time authors:</p>
              <p className="mt-2 text-neutral-300">
                You do not need to spend hundreds or thousands of dollars across multiple freelancers to get your book print-ready. You do not need to wait weeks. <strong className="text-white">Legenddary SparkPrep</strong> is the self-publishing industry's first Automated Publishing Production System — from idea to print-ready — so you can publish with confidence on your first try. <em>The Evolution of Self Publishing. Power Without Complexity.</em>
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
          <span className="font-mono-spec text-xs tracking-widest uppercase text-[#D4AF37]">[ The Prepress Toolkit ]</span>
          <h2 className="font-display font-black text-4xl md:text-5xl tracking-tighter mt-3 max-w-3xl">Every reason your book gets<br />rejected, <span className="text-[#D4AF37]">eliminated</span>.</h2>

          <div className="grid md:grid-cols-12 gap-4 mt-14">
            {[
              { icon: Ruler, title: "Live DPI Reader", desc: "See effective DPI as you size and place images. Red/yellow/green feedback in real time.", span: "md:col-span-5", accent: true },
              { icon: Palette, title: "One-Click CMYK", desc: "Instantly convert RGB uploads into print-safe CMYK — no swatch juggling.", span: "md:col-span-4" },
              { icon: Layers, title: "Auto-Flatten", desc: "Transparency? Layers? All flattened at export.", span: "md:col-span-3" },
              { icon: Zap, title: "Spine Calculator", desc: "Type your page count. Get exact spine width per paper stock.", span: "md:col-span-4" },
              { icon: FileCheck2, title: "PDF/X-1a Export", desc: "Every export ships with embedded fonts, 300 DPI, correct trim + bleed.", span: "md:col-span-5", accent: true },
              { icon: CheckCircle2, title: "4 Platform Compliance", desc: "IngramSpark, KDP, B&N & Lulu templates baked in.", span: "md:col-span-3" },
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
          <h2 className="font-display font-black text-4xl md:text-5xl tracking-tighter mt-3 max-w-3xl">Five steps.<br />Then <span className="text-[#D4AF37]">export</span>.</h2>
          <div className="grid md:grid-cols-5 gap-4 mt-12">
            {["Choose platform", "Set trim + paper", "Enter page count", "Drop your file", "Export PDF/X-1a"].map((step, i) => (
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
          <p className="text-neutral-400 mt-6 max-w-xl mx-auto">Free tier includes unlimited previews & compliance reports — upgrade anytime to export. No credit card. Or run a 99¢ audit right now, no account required.</p>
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
                <Link to="/refund-policy" className="block text-neutral-400 hover:text-white transition-colors">Refund Policy</Link>
              </div>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-neutral-900 text-xs text-neutral-600 font-mono-spec tracking-widest uppercase text-center">
            © Legenddary SparkPrep — The Evolution of Self Publishing · Power Without Complexity · A <a href="https://legenddary.com" className="hover:text-[#D4AF37] transition-colors" target="_blank" rel="noopener noreferrer">Legenddary</a> product.
          </div>
        </div>
      </footer>
    </div>
  );
}
