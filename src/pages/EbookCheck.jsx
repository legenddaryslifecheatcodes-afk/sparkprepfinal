import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Check, Download, FileCheck2, Loader2, Lock, TriangleAlert, Upload, Wrench } from "lucide-react";
import { api, fmtErr } from "@/lib/api";
import Nav from "@/components/Nav";

const MAX_MB = 50;
const LANGUAGES = [["en", "English"], ["es", "Spanish"], ["fr", "French"], ["de", "German"], ["it", "Italian"], ["pt", "Portuguese"], ["nl", "Dutch"], ["ar", "Arabic"], ["zh", "Chinese"], ["ja", "Japanese"]];
const field = "mt-1 w-full bg-black border border-neutral-600 px-3 py-3 text-white text-base focus:border-white outline-none";
const times = (n) => (n > 1 ? <span className="text-neutral-500"> ({n} places)</span> : null);

function form(file, answers) {
  const f = new FormData();
  f.append("file", file);
  Object.entries(answers).forEach(([k, v]) => v && f.append(k, v));
  return f;
}

async function reason(e) {
  let data = e?.response?.data;
  if (data instanceof Blob) {
    try { data = JSON.parse(await data.text()); } catch { data = null; }
  }
  return data?.detail ? fmtErr(data.detail) : "We couldn't reach the checker. Please try again in a minute.";
}

/** Free ebook check and fix (owner, 2026-12-24). The official EPUBCheck runs on the server, before and after the
 * repairs, so every line on this page is a real answer. No account; the file is not kept. */
export default function EbookCheck() {
  const [file, setFile] = useState(null);
  const [answers, setAnswers] = useState({ title: "", author: "", language: "" });
  const [asked, setAsked] = useState([]);
  const [report, setReport] = useState(null);
  const [used, setUsed] = useState({});                 // the answers this report was made with
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [over, setOver] = useState(false);
  const picker = useRef(null), result = useRef(null);

  useEffect(() => { if (report) result.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [report]);

  const run = async (f, a) => {
    setBusy("check"); setError(""); setSaved(false);
    try {
      const { data } = await api.post("/ebook/check", form(f, a));
      setReport(data); setUsed(a);
      setAsked((old) => [...new Set([...old, ...data.ask])]);
    } catch (e) {
      setReport(null); setError(await reason(e));
    } finally { setBusy(""); }
  };

  const choose = (f) => {
    if (!f || busy) return;
    const blank = { title: "", author: "", language: "" };
    setFile(f); setReport(null); setAsked([]); setAnswers(blank);
    if (f.size > MAX_MB * 1024 * 1024) { setError(`That ebook is over ${MAX_MB} MB. Smaller pictures usually fix that.`); return; }
    run(f, blank);
  };

  const download = async () => {
    setBusy("fix"); setError("");
    try {
      const { data } = await api.post("/ebook/fix", form(file, used), { responseType: "blob" });
      const url = URL.createObjectURL(data), a = document.createElement("a");
      a.href = url; a.download = `${file.name.replace(/\.epub$/i, "")}-fixed.epub`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      setSaved(true);
    } catch (e) { setError(await reason(e)); } finally { setBusy(""); }
  };

  const set = (k) => (e) => setAnswers((a) => ({ ...a, [k]: e.target.value }));
  const left = (report?.left || []).filter((x) => !x.ask);
  const serious = left.filter((x) => x.serious), small = left.filter((x) => !x.serious);
  const changed = asked.some((k) => answers[k].trim() !== (used[k] || "").trim());
  const headline = !report ? "" : report.passes_now ? "Your ebook passes." : report.passes_after ? "We fixed it. Your ebook passes now."
    : report.ask.length && !serious.length ? "Almost there. We need a little from you." : report.can_fix ? "We fixed what we safely could." : "Your ebook needs some work.";

  return (
    <div className="min-h-screen bg-black text-white">
      <Nav />
      <main className="pb-24">
        <div className="relative overflow-hidden border-b border-neutral-800 bg-[radial-gradient(ellipse_at_top,#2b2d30_0%,#0b0b0c_45%,#000_75%)]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-14 md:pt-20 pb-14 md:pb-20 text-center">
        <h1 data-testid="ebook-title">
          <span className="block text-base md:text-xl font-bold text-neutral-300">Free ebook check and fix</span>
          <span className="block mt-3 font-display font-black text-[2.7rem] sm:text-6xl md:text-7xl tracking-tight leading-[0.98] bg-gradient-to-b from-white via-neutral-100 to-neutral-400 bg-clip-text text-transparent pb-2">
            Fix your ebook.<br />Free. No strings.
          </span>
        </h1>
        <p className="mt-5 text-lg md:text-2xl text-neutral-200 max-w-2xl mx-auto leading-relaxed">
          Upload your EPUB. We find what's broken, fix what we safely can, and hand you back the repaired file.
        </p>

        <input ref={picker} type="file" accept=".epub,application/epub+zip" className="hidden" data-testid="ebook-input"
          onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
        <button type="button" disabled={!!busy} onClick={() => picker.current.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); choose(e.dataTransfer.files?.[0]); }}
          data-next-step={report || busy ? undefined : "Upload your ebook"} data-testid="ebook-upload"
          className={`mt-10 w-full max-w-3xl mx-auto block border-2 border-dashed bg-black/60 px-6 py-12 md:py-14 text-center transition-colors ${over ? "border-white bg-white/10" : "border-neutral-600 hover:border-white hover:bg-white/5"}`}>
          {busy === "check" ? (
            <span role="status">
              <Loader2 className="w-9 h-9 mx-auto animate-spin" />
              <span className="block mt-4 font-display font-bold text-2xl">Checking your ebook...</span>
              <span className="block mt-2 text-neutral-400">We check it, fix it, then check it again. This can take up to a minute.</span>
            </span>
          ) : (
            <>
              <Upload className="w-9 h-9 mx-auto" />
              <span className="block mt-4 font-display font-bold text-2xl">{report || error ? "Check another ebook" : "Upload your ebook"}</span>
              <span className="block mt-2 text-neutral-400">EPUB file, up to {MAX_MB} MB</span>
            </>
          )}
        </button>
        <ul className="mt-6 flex flex-wrap justify-center gap-x-7 gap-y-3 text-base text-neutral-200">
          {["No sign-up", "No card", "No email", "We never change your words"].map((t) => <li key={t} className="flex items-center gap-2"><Check className="w-4 h-4 shrink-0" /> {t}</li>)}
          <li className="flex items-center gap-2"><Lock className="w-4 h-4 shrink-0" /> We don't keep your ebook</li>
        </ul>
        {error && <p role="alert" className="mt-6 max-w-3xl mx-auto text-left border border-red-500/60 bg-red-500/10 px-4 py-4 text-base text-red-100" data-testid="ebook-error">{error}</p>}

        </div>
        </div>

        <div className="max-w-5xl mx-auto px-5 sm:px-8">
        {report && busy !== "check" && (
          <section ref={result} className="mt-12 scroll-mt-36" data-testid="ebook-report">
            <div className="border border-neutral-600 bg-gradient-to-b from-neutral-900 to-black p-6 md:p-9">
              <p className="text-sm text-neutral-400 break-words">{report.title || file?.name}</p>
              <h2 className="mt-2 font-display font-black text-3xl md:text-4xl leading-tight flex items-start gap-3" data-testid="ebook-headline">
                {report.passes_after ? <FileCheck2 className="w-9 h-9 shrink-0" /> : <Wrench className="w-8 h-8 mt-1 shrink-0" />} {headline}
              </h2>
              <p className="mt-3 text-neutral-300">
                {report.passes_now ? "The official ebook checker found no errors."
                  : report.passes_after ? `The official ebook checker found ${report.problems_before} problem${report.problems_before === 1 ? "" : "s"}. We fixed them, then ran it again. No errors now.`
                    : "The official ebook checker still finds something. See what's left below."}
              </p>

              {asked.length > 0 && (
                <form className="mt-6 border border-neutral-600 p-5" onSubmit={(e) => { e.preventDefault(); run(file, answers); }} data-testid="ebook-ask">
                  <p className="font-display font-bold text-xl">{report.ask.length ? "Your ebook is missing this. Fill it in and we'll add it." : "Added. You can still change it here."}</p>
                  <div className="mt-4 grid sm:grid-cols-2 gap-4">
                    {asked.includes("title") && <label className="text-sm text-neutral-300">Book title<input className={field} value={answers.title} onChange={set("title")} maxLength={300} /></label>}
                    {asked.includes("author") && <label className="text-sm text-neutral-300">Author's name<input className={field} value={answers.author} onChange={set("author")} maxLength={300} /></label>}
                    {asked.includes("language") && (
                      <label className="text-sm text-neutral-300">Language
                        <select className={field} value={answers.language} onChange={set("language")}>
                          <option value="">Pick one</option>
                          {LANGUAGES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                        </select>
                      </label>
                    )}
                  </div>
                  <button type="submit" disabled={!changed || !!busy} className="mt-4 border border-white px-6 py-3 font-bold hover:bg-white hover:text-black disabled:opacity-40 disabled:pointer-events-none">Add it and check again</button>
                </form>
              )}

              {report.can_fix && (
                <div className="mt-7">
                  <button type="button" onClick={download} disabled={!!busy || changed} data-next-step={saved ? undefined : "Get your fixed ebook"} data-testid="ebook-download"
                    className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 font-display font-black text-xl disabled:opacity-60">
                    {busy === "fix" ? <Loader2 className="w-6 h-6 animate-spin" /> : <Download className="w-6 h-6" />} {busy === "fix" ? "Getting your file..." : "Download my fixed ebook, free"}
                  </button>
                  {changed && <p className="mt-2 text-sm text-neutral-400">Press "Add it and check again" first, so it goes into your file.</p>}
                  {saved && <p role="status" className="mt-3 text-neutral-200">Saved. Look for it in your downloads. Open it and flip through a few pages before you upload it to a store.</p>}
                </div>
              )}
            </div>

            {report.fixed.length > 0 && (
              <div className="mt-8" data-testid="ebook-fixed">
                <h3 className="font-display font-bold text-2xl">What we fixed</h3>
                <ul className="mt-4 space-y-3">
                  {report.fixed.map((x) => <li key={x.title} className="flex gap-3 text-neutral-200"><Check className="w-5 h-5 mt-0.5 shrink-0" /><span>{x.title}{times(x.count)}</span></li>)}
                </ul>
                <p className="mt-4 text-sm text-neutral-400">We never change your words.</p>
              </div>
            )}
            <Left title="What's left for you to fix" rows={serious} />
            <Left title="Small things, not errors" rows={small} />
            {report.tips.length > 0 && (
              <div className="mt-8" data-testid="ebook-tips">
                <h3 className="font-display font-bold text-2xl">Worth a look before you publish</h3>
                <ul className="mt-4 space-y-4">
                  {report.tips.map((x) => <li key={x.title}><p className="font-bold">{x.title}</p><p className="mt-1 text-neutral-300">{x.todo}</p></li>)}
                </ul>
              </div>
            )}
          </section>
        )}

        <section className="mt-16 md:mt-24" data-testid="ebook-proof">
          <h2 className="font-display font-black text-4xl md:text-5xl leading-tight">From broken to passing.</h2>
          <p className="mt-3 text-lg text-neutral-300 max-w-2xl">We broke an ebook on purpose, then ran it through this page. This is what came back.</p>
          <div className="mt-8 grid md:grid-cols-[1fr_auto_1fr] gap-5 items-stretch">
            <div className="border border-neutral-700 p-7">
              <p className="text-neutral-400">Before</p>
              <p className="mt-1 font-display font-black text-6xl md:text-7xl">12</p>
              <p className="mt-1 text-xl">errors</p>
              <ul className="mt-5 space-y-2 text-neutral-300">
                <li>A page that wouldn't open</li><li>A link that went nowhere</li><li>No table of contents</li><li>No language set</li>
              </ul>
            </div>
            <ArrowRight className="hidden md:block w-10 h-10 self-center text-neutral-400" />
            <div className="border border-white bg-gradient-to-b from-white to-neutral-300 text-black p-7">
              <p className="text-neutral-700">After</p>
              <p className="mt-1 font-display font-black text-6xl md:text-7xl">0</p>
              <p className="mt-1 text-xl">errors</p>
              <ul className="mt-5 space-y-2 text-neutral-800">
                <li>Every page opens</li><li>The link opens the right chapter</li><li>A contents page readers can tap</li><li>Language added</li>
              </ul>
            </div>
          </div>
          <p className="mt-4 text-sm text-neutral-400">Errors counted by EPUBCheck, the official ebook checker, before and after. Some ebooks need things only you have, like a missing picture. We'll tell you exactly what.</p>
        </section>

        <section className="mt-16 md:mt-24">
          <h2 className="font-display font-black text-4xl md:text-5xl leading-tight">What we fix for you</h2>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-neutral-800 border border-neutral-800">
            {[["Pages that won't open", "Broken code can stop a whole chapter. We put it back together, word for word."],
              ["A missing table of contents", "Readers expect to tap a chapter and go. We build it from your chapter titles."],
              ["Links that go nowhere", "If the right chapter is there, we point the link at it."],
              ["Files that don't match", "Wrong names and wrong labels inside the ebook, straightened out."],
              ["Old formatting", "Styles stores no longer allow, rewritten to look the same."],
              ["Missing book details", "No title, author or language? Type it in and we'll add it."]].map(([h, t]) => (
              <div key={h} className="bg-black p-6"><h3 className="font-display font-bold text-xl">{h}</h3><p className="mt-2 text-neutral-300 leading-relaxed">{t}</p></div>
            ))}
          </div>
          <button type="button" disabled={!!busy} onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); picker.current.click(); }} data-testid="ebook-upload-2"
            className="btn-gold mt-9 w-full sm:w-auto inline-flex items-center justify-center gap-3 px-9 py-5 font-display font-black text-xl"><Upload className="w-6 h-6" /> Check my ebook free</button>
        </section>

        <section className="mt-16 md:mt-24 border-t border-neutral-800 pt-12">
          <h2 className="font-display font-black text-3xl md:text-4xl">Don't have an EPUB yet?</h2>
          <p className="mt-3 text-lg text-neutral-300">It's the standard ebook file. Here's how to save one.</p>
          <dl className="mt-7 grid md:grid-cols-3 gap-8">
            {[["Google Docs", "Open your book. Click File, then Download, then EPUB Publication."],
              ["Word", "Put your Word file in Google Drive, open it with Google Docs, then do the same thing."],
              ["Apple Pages", "Open your book. Click File, then Export To, then EPUB."]].map(([h, t]) => (
              <div key={h}><dt className="font-display font-bold text-xl">{h}</dt><dd className="mt-2 text-neutral-300 leading-relaxed">{t}</dd></div>
            ))}
          </dl>
        </section>

        <section className="mt-16 md:mt-24 space-y-7 max-w-2xl">
          <h2 className="font-display font-black text-3xl">Quick answers</h2>
          <div><h3 className="font-bold text-lg">How do you check it?</h3><p className="mt-1 text-neutral-300 leading-relaxed">We use EPUBCheck, the official free checker the ebook industry uses. We run it before our fixes and again after, so you know it worked.</p></div>
          <div><h3 className="font-bold text-lg">Will stores accept my ebook if it passes?</h3><p className="mt-1 text-neutral-300 leading-relaxed">Passing means the file follows the ebook rules, which clears up the file errors stores send books back for. Each store still makes its own decision and looks at other things too, like your cover and what's in the book.</p></div>
          <div><h3 className="font-bold text-lg">Is it really free?</h3><p className="mt-1 text-neutral-300 leading-relaxed">Yes, all of it. The check, the fix and the download. No account, no card, no email, and nothing to buy afterward. We made it so more authors get to know Legenddary SparkPrep.</p></div>
        </section>

        <section className="mt-16 border border-neutral-700 p-7 md:p-9 flex flex-col md:flex-row md:items-center gap-6 justify-between">
          <div>
            <h2 className="font-display font-black text-2xl md:text-3xl flex items-center gap-3"><BookOpen className="w-7 h-7 shrink-0" /> Want it in print too?</h2>
            <p className="mt-2 text-neutral-300 max-w-lg">Paperback or hardcover, printers have their own rules. When you're ready, we can check your cover and inside pages before you order a copy.</p>
          </div>
          <Link to="/audit" className="shrink-0 text-center bg-[#FFE033] text-black font-bold px-7 py-4 hover:brightness-110" data-testid="ebook-print-check">Check my print book</Link>
        </section>
        </div>
      </main>
    </div>
  );
}

function Left({ title, rows }) {
  if (!rows.length) return null;
  return (
    <div className="mt-8">
      <h3 className="font-display font-bold text-2xl">{title}</h3>
      <ul className="mt-4 space-y-4">
        {rows.map((x) => (
          <li key={x.title + x.detail} className="border-l-2 border-neutral-500 pl-4">
            <p className="font-bold flex gap-2">{x.serious && <TriangleAlert className="w-5 h-5 mt-0.5 shrink-0" />}<span>{x.title}{times(x.count)}</span></p>
            <p className="mt-1 text-neutral-300">{x.todo}</p>
            {x.where.length > 0 && <p className="mt-1 text-sm text-neutral-400 break-words">Where: {x.where.join("; ")}</p>}
            {x.detail && <details className="mt-1 text-sm text-neutral-500"><summary className="cursor-pointer">Technical detail</summary><p className="mt-1 break-words">{x.detail}</p></details>}
          </li>
        ))}
      </ul>
    </div>
  );
}
