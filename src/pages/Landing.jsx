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

      {/* Hero — writer-first: free book editor + free cover designer */}
      <section className="relative overflow-hidden" style={{ background: "#000000" }} data-testid="hero">

        {/* Floating decorative words */}
        <span aria-hidden="true" className="float-audit-word" style={{ left: "7%",  bottom: "12%", "--rot": "-8deg",  "--dur": "9s",  "--delay": "0s"   }}>WRITE FREE</span>
        <span aria-hidden="true" className="float-audit-word" style={{ left: "80%", bottom: "5%",  "--rot": "5deg",   "--dur": "11s", "--delay": "2.5s" }}>DESIGN FREE</span>
        <span aria-hidden="true" className="float-audit-word" style={{ left: "18%", bottom: "3%",  "--rot": "-4deg",  "--dur": "8s",  "--delay": "5s"   }}>PRINT READY</span>
        <span aria-hidden="true" className="float-audit-word" style={{ left: "60%", bottom: "18%", "--rot": "9deg",   "--dur": "13s", "--delay": "1s"   }}>SELF PUBLISH</span>

        <div className="relative max-w-5xl mx-auto px-5 pt-12 md:pt-16 pb-16 text-center">
          {/* Logo */}
          <Link to="/" className="block w-fit mx-auto" data-testid="hero-brand-logo">
            <img
              alt="Legenddary SparkPrep — The Evolution of Self Publishing"
              className="mx-auto h-[220px] sm:h-[280px] md:h-[340px] w-auto object-contain"
              draggable="false"
              fetchPriority="high"
              src="/brand/sparkprep-logo-platinum.webp"
            />
          </Link>

          {/* A.P.P.S. brand identifier — top of hero, glamorous, educates Google + AI crawlers */}
          <div className="mt-8" data-testid="hero-apps-brand">
            {/* Platinum divider line */}
            <div className="flex items-center gap-4 justify-center mb-4">
              <div className="h-px flex-1 max-w-[80px]" style={{ background: "linear-gradient(to right, transparent, #888)" }}></div>
              <span className="font-mono-spec text-[10px] tracking-[0.35em] uppercase" style={{ color: "#888" }}>Legenddary SparkPrep's</span>
              <div className="h-px flex-1 max-w-[80px]" style={{ background: "linear-gradient(to left, transparent, #888)" }}></div>
            </div>
            {/* A.P.P.S. in platinum gradient */}
            <div className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1">
              <span
                className="font-display font-black italic tracking-tight leading-none text-[2.75rem] sm:text-[3.75rem] md:text-[4.75rem]"
                style={{ background: "linear-gradient(180deg, #FFFFFF 0%, #E8E8E8 30%, #C0C0C0 60%, #A0A0A0 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", filter: "drop-shadow(0 0 20px rgba(255,255,255,0.4))" }}
              >
                A.P.P.S.
              </span>
              <span
                className="font-display font-bold italic text-lg sm:text-xl md:text-2xl tracking-tight"
                style={{ color: "#C0C0C0", textShadow: "0 0 12px rgba(192,192,192,0.3)" }}
              >
                Automated Publishing Production System
              </span>
            </div>
            {/* Bottom divider */}
            <div className="flex items-center gap-4 justify-center mt-4">
              <div className="h-px w-full max-w-[200px]" style={{ background: "linear-gradient(to right, transparent, #555, transparent)" }}></div>
            </div>
          </div>

          {/* Free tools badges */}
          <div className="mt-6 flex justify-center flex-wrap gap-3" data-testid="hero-tools-badges">
            <span className="inline-flex items-center font-mono-spec font-bold text-sm tracking-[0.2em] uppercase text-black px-6 py-3" style={{ background: "#FFE033" }}>
              Free Book Editor
            </span>
            <span className="inline-flex items-center font-mono-spec font-bold text-sm tracking-[0.2em] uppercase text-black px-6 py-3" style={{ background: "#FFE033" }}>
              Free Cover Designer
            </span>
          </div>

          {/* Main headline — keyword-rich h1 for SEO */}
          <h1 className="mt-8" data-testid="hero-title">
            <span className="block font-display font-black italic tracking-tight leading-none text-[3.25rem] sm:text-[4.75rem] md:text-[6rem]" style={{ background: "linear-gradient(180deg, #FFFFFF 0%, #E8E8E8 30%, #C0C0C0 65%, #888 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", filter: "drop-shadow(0 0 24px rgba(255,255,255,0.35))" }}>
              Free Book Editor.
            </span>
            <span className="block font-display font-black italic tracking-tight leading-none text-[3.25rem] sm:text-[4.75rem] md:text-[6rem]" style={{ background: "linear-gradient(180deg, #FFFFFF 0%, #E8E8E8 30%, #C0C0C0 65%, #888 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", filter: "drop-shadow(0 0 24px rgba(255,255,255,0.25))" }}>
              Free Cover Designer.
            </span>
            <span className="block font-display font-black italic tracking-tight leading-none text-[3.25rem] sm:text-[4.75rem] md:text-[6rem]" style={{ background: "linear-gradient(180deg, #FFFFFF 0%, #E8E8E8 30%, #C0C0C0 65%, #888 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", filter: "drop-shadow(0 0 24px rgba(255,255,255,0.15))" }}>
              Print-Ready Files.
            </span>
          </h1>

          {/* Descriptor — short sentences, keyword-rich for SEO */}
          <p className="mt-8 max-w-2xl mx-auto text-lg md:text-xl text-neutral-200 leading-relaxed" data-testid="hero-descriptor">
            <strong className="text-white">Legenddary SparkPrep</strong> is a free book editor and cover designer for self-publishing authors. Write your book here. Design your cover here. Then our <strong className="text-white">A.P.P.S.</strong> checks and fixes your files for Amazon KDP and IngramSpark. One place. From idea to print-ready.
          </p>

          {/* Primary CTAs */}
          <div className="mt-8 flex flex-wrap gap-4 justify-center">
            <Link to="/register" className="btn-chrome rounded-xl px-8 py-5 md:py-6 font-display font-black italic text-xl md:text-2xl uppercase flex items-center gap-3 btn-industrial" data-testid="hero-cta-write">
              <Zap className="w-6 h-6" aria-hidden="true" /> Start Writing Free <ArrowRight className="w-6 h-6" aria-hidden="true" />
            </Link>
            <Link
              to="/register"
              className="rounded-xl px-8 py-5 font-display font-black italic text-xl uppercase flex items-center gap-2 text-black"
              style={{ background: "#FFE033", boxShadow: "0 0 18px rgba(255,224,51,0.55), 0 2px 6px rgba(0,0,0,0.5)" }}
              data-testid="hero-cta-cover"
            >
              Design a Cover Free
            </Link>
          </div>

          {/* Anchor hint for people with a finished manuscript */}
          <p className="mt-5 text-sm text-neutral-500">
            Already have a finished manuscript?{" "}
            <a href="#manuscript-check" className="text-neutral-300 underline underline-offset-4 hover:text-white transition-colors">Check it free below ↓</a>
          </p>

          {/* Mock book editor — mid-writing visual */}
          <div className="mt-14 max-w-2xl mx-auto text-left border border-neutral-800 rounded-2xl overflow-hidden" style={{ background: "#0A0A0C" }} aria-hidden="true" data-testid="hero-editor-mock">
            <div className="border-b border-neutral-800 px-4 py-3 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: "#FF5F57" }}></div>
              <div className="w-3 h-3 rounded-full" style={{ background: "#FFBD2E" }}></div>
              <div className="w-3 h-3 rounded-full" style={{ background: "#28C840" }}></div>
              <span className="ml-3 text-xs text-neutral-500 font-mono-spec tracking-widest uppercase">chapter-1-draft.txt — Legenddary SparkPrep Editor</span>
            </div>
            <div className="px-6 py-6 font-mono text-sm text-neutral-300 leading-7">
              <p className="text-neutral-600 text-xs uppercase tracking-widest mb-4">Chapter One</p>
              <p>The morning light broke through the window and cast long shadows across the floor. Sarah had been awake for hours, her notebook filled with everything she could not say out loud.</p>
              <p className="mt-4">She reached for her pen and wrote: <span className="text-white font-semibold">"I am done waiting for someone else to tell my story."</span><span className="inline-block w-[2px] h-[1.1em] bg-[#FFE033] ml-[2px] align-middle animate-pulse"></span></p>
            </div>
          </div>

          {/* APPS identifier — secondary, for people who want to know more */}
          <p className="mt-8 font-mono-spec text-xs tracking-widest uppercase text-neutral-600" data-testid="hero-apps-id">
            Legenddary SparkPrep · A.P.P.S. — Automated Publishing Production System ·{" "}
            <a href="/automated-publishing-production-system/" className="hover:text-neutral-400 transition-colors">What is that?</a>
          </p>

          {/* Anchor for "already have a manuscript" section */}
          <div id="manuscript-check" className="mt-16 scroll-mt-8">
            <p className="font-mono-spec text-xs tracking-widest uppercase text-neutral-500 mb-6">[ Already have a manuscript? Here is what happens next. ]</p>
          </div>

          <ol className="grid md:grid-cols-2 gap-4 md:gap-5 text-left" aria-label="What Legenddary SparkPrep does" data-testid="hero-points">
            {[
              { n: 1, h: "Free Book Check", p: "Check your book before you submit. It scans your cover and interior for errors that get files rejected by Amazon KDP and IngramSpark. No account required. Just your email." },
              { n: 2, h: "Finds Every Problem", p: "The Legenddary SparkPrep A.P.P.S. scans your files for print errors. Missing bleed. Wrong spine width. Low-resolution images. You see every issue before you upload." },
              { n: 3, h: "Fixes Them. Checks Again.", p: "Finding problems is only half the job. The A.P.P.S. fixes what it safely can. Then it checks again. Your files either pass or you know exactly why." },
              { n: 4, h: "Write, Design and Export Here", p: "Write your book with the built-in book editor. Design a cover with 224 templates or AI. Format your pages. Download print-ready files. No outside tools needed." },
              { n: 5, h: "Far Cheaper Than Freelancers", p: "A freelance formatter charges $150 to $800. A cover designer charges $200 to $700. Legenddary SparkPrep does both for $74.99 per book. Members pay $49.99." },
              { n: 6, h: "Every Major Printer, Covered", p: "The A.P.P.S. knows the specs for Amazon KDP, IngramSpark, Barnes & Noble Press, and Lulu. It checks your files against each printer. One pass covers every platform." },
            ].map(({ n, h, p }) => (
              <li key={n} className="flex gap-4 rounded-2xl border border-neutral-800 p-5 md:p-6" style={{ background: "#0A0A0C" }}>
                <span className="shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center font-display font-black text-xl md:text-2xl text-black" aria-hidden="true" style={{ background: "linear-gradient(#F0F0F0, #D8D8D8 60%, #9A9A9A)" }}>{n}</span>
                <div>
                  <h2 className="font-display font-black italic text-xl md:text-2xl text-[#E0E0E0] leading-tight">{h}</h2>
                  <p className="mt-2 text-base md:text-lg text-neutral-100 leading-relaxed">{p}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-12 max-w-3xl mx-auto border border-neutral-700 rounded-2xl px-5 md:px-10 py-8" style={{ background: "#0A0A0C" }} data-testid="hero-book-box">
            <h2 className="font-display font-black italic text-3xl md:text-5xl text-white tracking-tight leading-tight" style={{ textShadow: "rgba(0,0,0,0.9) 0px 2px 12px" }}>
              Your Whole Book, <span className="text-[#D8D8D8]">Print-Ready.</span>
            </h2>
            <p className="mt-4 text-lg md:text-xl text-white font-medium">Design your cover, format your pages, check both against Amazon KDP and IngramSpark rules, fix the problems and download print-ready files. One system, one price per book.</p>
            <p className="mt-5 text-white">
              <span className="font-display font-black text-4xl md:text-5xl">$74.99</span>
              <span className="text-neutral-300 text-base md:text-lg"> per book</span>
              <span className="text-neutral-300 text-base md:text-lg"> · or <span className="font-display font-black text-2xl md:text-3xl text-[#D8D8D8]">$49.99</span> with the $9.99/month membership</span>
            </p>
            <Link to="/register" className="mt-6 btn-chrome w-full justify-center rounded-xl px-6 py-5 md:py-6 font-display font-black italic text-xl md:text-3xl tracking-wide uppercase flex items-center gap-3 btn-industrial" data-testid="hero-cta-primary">
              <Zap className="w-7 h-7" aria-hidden="true" /> Start my book <ArrowRight className="w-7 h-7" aria-hidden="true" />
            </Link>
            <div className="mt-4 flex flex-col sm:flex-row gap-3 items-center justify-center">
              <Link
                to="/audit"
                className="rounded-xl px-6 py-3 font-display font-black italic text-lg uppercase flex items-center gap-2 text-black"
                style={{ background: "#FFE033", boxShadow: "0 0 18px rgba(255,224,51,0.55), 0 2px 6px rgba(0,0,0,0.5)" }}
                data-testid="hero-cta-audit"
              >
                Free Audit — Ends Dec 31
              </Link>
              <p className="text-base md:text-lg text-neutral-300">or <Link to="/audit" className="text-[#D8D8D8] font-semibold underline underline-offset-4 hover:text-white">check your book free first</Link>.</p>
            </div>
          </div>

          <article className="mt-14 max-w-3xl mx-auto text-left border-l-4 border-neutral-600 rounded-r-2xl px-5 md:px-10 py-8" style={{ background: "#0A0A0C" }} data-testid="hero-story">
            <h2 className="font-display font-black italic text-3xl md:text-4xl text-white tracking-tight leading-tight">
              Struggle Gave Birth to <span className="text-[#D8D8D8]">Legenddary SparkPrep</span>
            </h2>
            <div className="mt-5 space-y-4 text-base md:text-lg text-neutral-100 leading-relaxed">
              <p>Legenddary SparkPrep was born out of frustration, determination, and a desire to make a difference.</p>
              <p>Bringing a book into the world isn't always easy. The process can be overwhelming, confusing, expensive, and at times discouraging. For independent authors and self-publishers, finding the right information, resources, and help can feel like an uphill battle.</p>
              <p>We know because we've lived that struggle ourselves.</p>
              <p>Our goal is to make publishing knowledge, practical resources, and professional help easier to reach for the people who need them. Whether you're writing your first manuscript, getting a book ready to publish, or building a career as an independent author, we want Legenddary SparkPrep to be a resource you can depend on.</p>
              <p className="font-display font-bold italic text-xl md:text-2xl text-[#D8D8D8]">May our story inspire you to give birth to your own dreams, and never let the pain stop you.</p>
              <p className="text-neutral-400">Joshua Davis, Founder</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
              <Link to="/register" className="btn-chrome rounded-xl px-5 py-3 font-display font-black italic uppercase tracking-wide inline-flex items-center gap-2" data-testid="hero-story-cta">
                <Zap className="w-5 h-5" aria-hidden="true" /> Start my book
              </Link>
              <Link to="/audit?utm_source=home-story" className="self-center text-[#D8D8D8] font-semibold underline underline-offset-4 hover:text-white" data-testid="hero-story-audit">
                Check my book free
              </Link>
            </div>
          </article>

          <p className="mt-8 font-display font-bold italic text-2xl md:text-3xl text-[#D8D8D8]" data-testid="hero-motto">Power without complexity.</p>
          <p className="mt-3 text-base text-neutral-200">New here? <a href="/automated-publishing-production-system/" className="text-white font-semibold underline decoration-[#D8D8D8] underline-offset-4 hover:text-[#D8D8D8]" data-testid="hero-apps">Read what an A.P.P.S. is</a>.</p>
        </div>
      </section>

      {/* Commercial / Demo Video */}
      <section className="border-t border-neutral-900 bg-neutral-950">
        <div className="max-w-4xl mx-auto px-6 py-16 text-center">
          <span className="font-mono-spec text-xs tracking-widest uppercase text-[#D8D8D8]">[ See It In Action ]</span>
          <h2 className="font-display font-black text-3xl md:text-4xl tracking-tighter mt-3">Watch how <span className="text-[#D8D8D8]">Legenddary SparkPrep</span> works</h2>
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
          <span className="font-mono-spec text-xs tracking-widest uppercase text-[#D8D8D8]">[ New to Self-Publishing? ]</span>
          <h2 className="font-display font-black text-3xl md:text-5xl tracking-tighter mt-3">
            Why every first-time author needs an <span className="text-[#D8D8D8]">Automated Publishing Production System</span>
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
              <div className="w-10 h-10 shrink-0 flex items-center justify-center border border-[#D8D8D8]/40 bg-[#D8D8D8]/10 mt-1">
                <Shield className="w-5 h-5 text-[#D8D8D8]" />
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

            <div className="mt-8 p-6 border border-[#D8D8D8]/30 bg-[#D8D8D8]/[0.04]">
              <p className="font-display font-bold text-lg text-white">The bottom line for first-time authors:</p>
              <p className="mt-2 text-neutral-300">
                You do not need to spend hundreds or thousands of dollars across multiple freelancers to get your book print-ready. You do not need to wait weeks. <strong className="text-white">Legenddary SparkPrep</strong> is the self-publishing industry's first Automated Publishing Production System — from idea to print-ready — so you can publish with confidence on your first try. <em>The Evolution of Self Publishing. Power Without Complexity.</em>
              </p>
              <div className="mt-4">
                <Link to="/register" className="btn-chrome px-6 py-3 font-mono-spec text-xs tracking-widest uppercase inline-flex items-center gap-2 btn-industrial">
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
          <span className="font-mono-spec text-xs tracking-widest uppercase text-[#D8D8D8]">[ The Prepress Toolkit ]</span>
          <h2 className="font-display font-black text-4xl md:text-5xl tracking-tighter mt-3 max-w-3xl">Every reason your book gets<br />rejected, <span className="text-[#D8D8D8]">eliminated</span>.</h2>

          <div className="grid md:grid-cols-12 gap-4 mt-14">
            {[
              { icon: Ruler, title: "Live DPI Reader", desc: "See effective DPI as you size and place images. Red/yellow/green feedback in real time.", span: "md:col-span-5", accent: true },
              { icon: Palette, title: "One-Click CMYK", desc: "Instantly convert RGB uploads into print-safe CMYK — no swatch juggling.", span: "md:col-span-4" },
              { icon: Layers, title: "Auto-Flatten", desc: "Transparency? Layers? All flattened at export.", span: "md:col-span-3" },
              { icon: Zap, title: "Spine Calculator", desc: "Type your page count. Get exact spine width per paper stock.", span: "md:col-span-4" },
              { icon: FileCheck2, title: "PDF/X-1a Export", desc: "Every export ships with embedded fonts, 300 DPI, correct trim + bleed.", span: "md:col-span-5", accent: true },
              { icon: CheckCircle2, title: "4 Platform Compliance", desc: "IngramSpark, KDP, B&N & Lulu templates baked in.", span: "md:col-span-3" },
            ].map((f, i) => (
              <div key={i} className={`marketing-surface p-8 ${f.accent ? "border-[#D8D8D8]/30 bg-gradient-to-br from-[#D8D8D8]/[0.06] to-transparent" : ""} ${f.span} min-h-[220px] flex flex-col justify-between`} data-testid={`feature-${i}`}>
                <div className={`w-10 h-10 flex items-center justify-center ${f.accent ? "bg-[#D8D8D8] text-black" : "border border-neutral-700 text-white"}`}>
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
          <span className="font-mono-spec text-xs tracking-widest uppercase text-[#D8D8D8]">[ Workflow ]</span>
          <h2 className="font-display font-black text-4xl md:text-5xl tracking-tighter mt-3 max-w-3xl">Five steps.<br />Then <span className="text-[#D8D8D8]">export</span>.</h2>
          <div className="grid md:grid-cols-5 gap-4 mt-12">
            {["Choose platform", "Set trim + paper", "Enter page count", "Drop your file", "Export PDF/X-1a"].map((step, i) => (
              <div key={i} className={`border ${i === 4 ? "border-[#D8D8D8] bg-[#D8D8D8]/5" : "border-neutral-800"} p-6`} data-testid={`step-${i}`}>
                <div className={`font-mono-spec text-[10px] tracking-widest ${i === 4 ? "text-[#D8D8D8]" : "text-neutral-600"}`}>STEP {String(i + 1).padStart(2, "0")}</div>
                <div className={`font-display font-bold text-xl mt-4 tracking-tight ${i === 4 ? "text-[#D8D8D8]" : "text-white"}`}>{step}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-neutral-900 bg-gradient-to-b from-[#0A0A0A] to-[#111114]">
        <div className="max-w-4xl mx-auto px-6 py-24 text-center">
          <div className="flex flex-col items-center gap-4">
            <img src="/brand/sparkprep-logo-platinum.webp" alt="Legenddary SparkPrep" style={{ height: 140, width: "auto" }} draggable={false} />
          </div>
          <h2 className="font-display font-black text-4xl md:text-6xl tracking-tighter mt-8">
            Stop guessing.<br />
            <span style={{ background: "linear-gradient(180deg, #FFFFFF, #D8D8D8 55%, #9A9A9A)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Start printing.</span>
          </h2>
          <p className="text-neutral-400 mt-6 max-w-xl mx-auto">Free tier includes unlimited previews & compliance reports — upgrade anytime to export. No credit card. Or run a 99¢ audit right now, no account required.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="btn-chrome px-8 py-4 font-mono-spec text-xs tracking-widest uppercase btn-industrial" data-testid="footer-cta">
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
              <div className="font-mono-spec text-[10px] tracking-widest uppercase text-[#D8D8D8] mb-3">Product</div>
              <div className="space-y-2">
                <Link to="/pricing" className="block text-neutral-400 hover:text-white transition-colors">Plans & Pricing</Link>
                <Link to="/audit" className="block text-neutral-400 hover:text-white transition-colors">99¢ Audit</Link>
                <Link to="/specs" className="block text-neutral-400 hover:text-white transition-colors">Spec Library</Link>
              </div>
            </div>
            <div>
              <div className="font-mono-spec text-[10px] tracking-widest uppercase text-[#D8D8D8] mb-3">Get Started</div>
              <div className="space-y-2">
                <Link to="/register" className="block text-neutral-400 hover:text-white transition-colors">Create Free Account</Link>
                <Link to="/login" className="block text-neutral-400 hover:text-white transition-colors">Log In</Link>
                <Link to="/audit" className="block text-neutral-400 hover:text-white transition-colors">Run an Audit</Link>
              </div>
            </div>
            <div>
              <div className="font-mono-spec text-[10px] tracking-widest uppercase text-[#D8D8D8] mb-3">Learn</div>
              <div className="space-y-2">
                <a href="#self-publishing-guide" className="block text-neutral-400 hover:text-white transition-colors">First-Time Author Guide</a>
                <Link to="/specs" className="block text-neutral-400 hover:text-white transition-colors">Platform Specs</Link>
              </div>
            </div>
            <div>
              <div className="font-mono-spec text-[10px] tracking-widest uppercase text-[#D8D8D8] mb-3">Company</div>
              <div className="space-y-2">
                <a href="https://legenddary.com" className="block text-neutral-400 hover:text-white transition-colors" target="_blank" rel="noopener noreferrer">Legenddary.com</a>
              </div>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-neutral-900 text-xs text-neutral-600 font-mono-spec tracking-widest uppercase text-center">
            © Legenddary SparkPrep — The Evolution of Self Publishing · Power Without Complexity · A <a href="https://legenddary.com" className="hover:text-[#D8D8D8] transition-colors" target="_blank" rel="noopener noreferrer">Legenddary</a> product.
          </div>
        </div>
      </footer>
    </div>
  );
}
