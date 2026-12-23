import { Link } from "react-router-dom";
import Nav from "@/components/Nav";
import SeasonBanner from "@/components/SeasonBanner";
import FoundersLaunchBanner from "@/components/FoundersLaunchBanner";
import { SparkPrepLogo } from "@/components/Logo";
import { CheckCircle2, Zap, FileCheck2, Palette, Ruler, Layers, ArrowRight, AlertTriangle, DollarSign, Clock, Shield } from "lucide-react";

export default function Landing() {
  return (
    <div className="marketing min-h-screen noise-overlay">
      <FoundersLaunchBanner />
      <SeasonBanner />
      <Nav dark />

      {/* Hero */}
      <section className="relative overflow-hidden" data-testid="hero">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(70% 55% at 50% 22%, rgba(229,193,88,0.22), rgba(212,175,55,0.06) 45%, transparent 70%)" }} />
        <div aria-hidden="true" className="hidden md:block pointer-events-none absolute left-1/2 top-[478px] -translate-x-1/2 w-[900px] max-w-[140%] h-[2px]" style={{ background: "linear-gradient(90deg, transparent, rgb(229,193,88), transparent)", boxShadow: "rgba(229,193,88,0.45) 0px 0px 24px 4px" }} />

        <div className="relative max-w-5xl mx-auto px-5 pt-12 md:pt-16 pb-16 text-center">
          <Link to="/" className="block w-fit mx-auto" data-testid="hero-brand-logo">
            <img alt="Legenddary SparkPrep: The Evolution of Self-Publishing" className="mx-auto h-[170px] sm:h-[210px] md:h-[250px] w-auto object-contain" draggable="false" fetchPriority="high" src="/brand/sparkprep-logo.png" style={{ filter: "drop-shadow(rgba(229,193,88,0.45) 0px 0px 28px)" }} />
          </Link>

          <span className="mt-4 inline-block font-display font-black text-xs md:text-sm tracking-[0.4em] uppercase text-black rounded-full px-7 py-2 shadow-[0_0_24px_rgba(229,193,88,0.55)]" data-testid="hero-tag" style={{ background: "linear-gradient(rgb(243,220,138), rgb(212,175,55) 60%, rgb(184,147,62))" }}>
            Introducing
          </span>

          <h1 className="mt-4" data-testid="hero-title">
            <span className="block mb-3 font-display font-black italic text-2xl sm:text-3xl md:text-4xl text-white tracking-tight leading-tight" data-testid="hero-check-line" style={{ textShadow: "rgba(0,0,0,0.9) 0px 2px 12px" }}>
              Free KDP &amp; IngramSpark Book Check
            </span>
            <span className="block font-display font-black italic tracking-tight leading-none text-[3.25rem] sm:text-[4.75rem] md:text-[6rem]" style={{ background: "linear-gradient(rgb(255,241,184) 0%, rgb(243,220,138) 25%, rgb(212,175,55) 60%, rgb(156,122,46) 100%) text", WebkitTextFillColor: "transparent", filter: "drop-shadow(rgba(229,193,88,0.55) 0px 0px 22px) drop-shadow(rgba(0,0,0,0.8) 0px 4px 2px)" }}>
              A.P.P.S.
            </span>
            <span className="block mt-1 font-display font-black italic text-2xl sm:text-3xl md:text-4xl tracking-tight leading-tight" style={{ textShadow: "rgba(0,0,0,0.9) 0px 2px 12px" }}>
              <span className="text-[#F3DC8A]">Automated Publishing</span> <span className="text-white">Production System</span>
            </span>
          </h1>

          <p className="mt-6 max-w-3xl mx-auto text-lg md:text-2xl text-white leading-relaxed font-medium" data-testid="hero-intro" style={{ textShadow: "rgba(0,0,0,0.9) 0px 2px 10px" }}>
            <strong className="text-[#F3DC8A]">Legenddary SparkPrep A.P.P.S.</strong> checks, fixes and prepares print-ready books to meet KDP, IngramSpark, Lulu and Barnes &amp; Noble Press specifications.
          </p>

          <ol className="mt-12 grid md:grid-cols-2 gap-4 md:gap-5 text-left" aria-label="What Legenddary SparkPrep does" data-testid="hero-points">
            {[
              { n: 1, h: "Free Book Check", p: "Use our free book check before December 31. It looks at your whole cover and the first page of your inside pages for problems that get files rejected by Amazon KDP and IngramSpark. No account and no credit card, just your email." },
              { n: 2, h: "Finds the Problems", p: "The Legenddary SparkPrep A.P.P.S. looks through your book files for print problems, from missing bleed to the wrong spine width, so you know what needs attention before you submit." },
              { n: 3, h: "Fixes Them and Checks Again", p: "Finding problems is only the start. The A.P.P.S. fixes what it safely can, then checks each fix a second time, so your files line up with the printer's rules." },
              { n: 4, h: "Write, Design and Export in One Place", p: "Write and edit your book with the built-in editor. Make a cover with AI help or start from one of 224 templates. Format your pages and download print-ready files, all in one place." },
              { n: 5, h: "Costs Far Less Than Hiring It Out", p: "Why pay hundreds or thousands for separate publishing services? Legenddary SparkPrep gives you the tools, the checks and the fixes for $74.99 per book. Members pay $49.99 (membership is $9.99/month)." },
              { n: 6, h: "Built for Every Major Printer", p: "The A.P.P.S. knows the print rules of Amazon KDP, IngramSpark, Barnes & Noble Press and Lulu. It checks your files against each one's rules before you submit." },
            ].map(({ n, h, p }) => (
              <li key={n} className="flex gap-4 rounded-2xl border border-[#D4AF37]/40 bg-black/70 p-5 md:p-6">
                <span className="shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center font-display font-black text-xl md:text-2xl text-black" aria-hidden="true" style={{ background: "linear-gradient(rgb(243,220,138), rgb(212,175,55) 60%, rgb(184,147,62))" }}>{n}</span>
                <div>
                  <h2 className="font-display font-black italic text-xl md:text-2xl text-[#F3DC8A] leading-tight">{h}</h2>
                  <p className="mt-2 text-base md:text-lg text-neutral-100 leading-relaxed">{p}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-12 max-w-3xl mx-auto border-2 border-[#E5C158] rounded-2xl bg-gradient-to-b from-[#D4AF37]/[0.16] to-black/80 px-5 md:px-10 py-8 shadow-[0_0_50px_rgba(229,193,88,0.28)]" data-testid="hero-book-box">
            <h2 className="font-display font-black italic text-3xl md:text-5xl text-white tracking-tight leading-tight" style={{ textShadow: "rgba(0,0,0,0.9) 0px 2px 12px" }}>
              Your Whole Book, <span className="text-[#F3DC8A]">Print-Ready.</span>
            </h2>
            <p className="mt-4 text-lg md:text-xl text-white font-medium">Design your cover, format your pages, check both against Amazon KDP and IngramSpark rules, fix the problems and download print-ready files. One system, one price per book.</p>
            <p className="mt-5 text-white">
              <span className="font-display font-black text-4xl md:text-5xl">$74.99</span>
              <span className="text-neutral-300 text-base md:text-lg"> per book</span>
              <span className="text-neutral-300 text-base md:text-lg"> · or <span className="font-display font-black text-2xl md:text-3xl text-[#F3DC8A]">$49.99</span> with the $9.99/month membership</span>
            </p>
            <Link to="/register" className="mt-6 btn-gold w-full justify-center rounded-xl px-6 py-5 md:py-6 font-display font-black italic text-xl md:text-3xl tracking-wide uppercase flex items-center gap-3 btn-industrial shadow-[0_0_30px_rgba(229,193,88,0.5)]" data-testid="hero-cta-primary">
              <Zap className="w-7 h-7" aria-hidden="true" /> Start my book <ArrowRight className="w-7 h-7" aria-hidden="true" />
            </Link>
            <p className="mt-4 text-base md:text-lg text-white">Not ready yet? <Link to="/audit" className="text-[#F3DC8A] font-semibold underline underline-offset-4 hover:text-white" data-testid="hero-cta-audit">Check your book free first</Link>.</p>
          </div>

          <article className="mt-14 max-w-3xl mx-auto text-left border-l-4 border-[#D4AF37] bg-gradient-to-br from-[#123061] to-[#0A1A36] rounded-r-2xl px-5 md:px-10 py-8 shadow-[0_10px_40px_rgba(10,26,54,0.55)]" data-testid="hero-story">
            <h2 className="font-display font-black italic text-3xl md:text-4xl text-white tracking-tight leading-tight">
              Struggle Gave Birth to <span className="text-[#F3DC8A]">Legenddary SparkPrep</span>
            </h2>
            <div className="mt-5 space-y-4 text-base md:text-lg text-neutral-100 leading-relaxed">
              <p>Legenddary SparkPrep was born out of frustration, determination, and a desire to make a difference.</p>
              <p>Bringing a book into the world isn't always easy. The process can be overwhelming, confusing, expensive, and at times discouraging. For independent authors and self-publishers, finding the right information, resources, and help can feel like an uphill battle.</p>
              <p>We know because we've lived that struggle ourselves.</p>
              <p>Our goal is to make publishing knowledge, practical resources, and professional help easier to reach for the people who need them. Whether you're writing your first manuscript, getting a book ready to publish, or building a career as an independent author, we want Legenddary SparkPrep to be a resource you can depend on.</p>
              <p className="font-display font-bold italic text-xl md:text-2xl text-[#F3DC8A]">May our story inspire you to give birth to your own dreams, and never let the pain stop you.</p>
              <p className="text-neutral-300">Joshua Davis, Founder</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
              <Link to="/register" className="btn-gold rounded-xl px-5 py-3 font-display font-black italic uppercase tracking-wide inline-flex items-center gap-2" data-testid="hero-story-cta">
                <Zap className="w-5 h-5" aria-hidden="true" /> Start my book
              </Link>
              <Link to="/audit?utm_source=home-story" className="self-center text-[#F3DC8A] font-semibold underline underline-offset-4 hover:text-white" data-testid="hero-story-audit">
                Check my book free
              </Link>
            </div>
          </article>

          <p className="mt-8 font-display font-bold italic text-2xl md:text-3xl text-[#F3DC8A]" data-testid="hero-motto">Power without complexity.</p>
          <p className="mt-3 text-base text-neutral-200">New here? <a href="/automated-publishing-production-system/" className="text-white font-semibold underline decoration-[#D4AF37] underline-offset-4 hover:text-[#F3DC8A]" data-testid="hero-apps">Read what an A.P.P.S. is</a>.</p>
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
