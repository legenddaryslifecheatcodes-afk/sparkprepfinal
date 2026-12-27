import { useEffect, useState } from "react";
import { api, fmtErr } from "@/lib/api";
import { toast } from "sonner";
import { Copy, KeyRound } from "lucide-react";

// Plain English for the owner's pages (owner, 2026-12-26: "I need to be able to see exactly what the issue was …
// said to me in plain English"). The words come from the server (backend plain_words.py); the technical record
// stays one tap away for whoever does the fixing.
export const TONE = {
  site: { dot: "bg-red-500", tag: "border-red-500/70 text-red-300", label: "Needs fixing" },
  look: { dot: "bg-amber-400", tag: "border-amber-400/70 text-amber-200", label: "Worth a look" },
  normal: { dot: "bg-emerald-400", tag: "border-emerald-500/70 text-emerald-300", label: "Nothing is broken" },
};

const when = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
};
const times = (n) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);

export async function copyText(text, done = "Copied. Now paste it to Claude.") {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const t = document.createElement("textarea");
    t.value = text;
    document.body.appendChild(t);
    t.select();
    document.execCommand("copy");
    t.remove();
  }
  toast.success(done);
}

export function CopyButton({ text, label = "Copy this list for Claude", testid }) {
  return (
    <button onClick={() => copyText(text())} className="px-3 py-2 text-xs border border-[#D8D8D8] text-[#D8D8D8] hover:bg-white/10 inline-flex items-center gap-2" data-testid={testid}>
      <Copy className="w-3.5 h-3.5" /> {label}
    </button>
  );
}

const Details = ({ children }) => (
  <details className="mt-2 text-xs text-neutral-500">
    <summary className="cursor-pointer select-none underline underline-offset-2">Details for whoever fixes it</summary>
    <div className="mt-2 border-l-2 border-neutral-700 pl-3 space-y-1 break-words">{children}</div>
  </details>
);

const Tag = ({ whose }) => (
  <span className={`inline-block px-2 py-0.5 border text-[10px] font-mono-spec uppercase tracking-widest ${TONE[whose].tag}`}>{TONE[whose].label}</span>
);

const troubleText = (g) => [
  `- ${g.plain.title} [${g.plain.badge}], ${times(g.count)}, last ${when(g.last)}`,
  `  ${g.where}, code ${g.status || "none"}, on ${g.pages.join(", ") || "?"}${g.message ? `, message: ${g.message}` : ""}`,
  ...(g.uploads || []).map((u) => `  file: (${u.content_type || "?"}, ${u.size_bytes ?? "?"} bytes${u.slot ? `, ${u.slot}` : ""})`),
  ...(g.failures || []).map((f) => `  server: ${f.stage} ${f.error_type}: ${f.message} (${f.request_id})`),
].join("\n");

export function TroubleList({ trouble, background, days }) {
  const [all, setAll] = useState(false);
  const count = (k) => trouble.filter((g) => g.plain.whose === k).reduce((n, g) => n + g.count, 0);
  const list = all ? trouble : trouble.filter((g) => g.plain.whose !== "normal");
  const hidden = trouble.length - list.length;
  const text = () => [`Legenddary SparkPrep trouble list, last ${days} day(s)`, ...trouble.map(troubleText),
    ...(background.length ? ["Behind the scenes:"] : []),
    ...background.map((f) => `- ${f.plain?.title} (${f.stage} ${f.error_type}: ${f.message}) ${f.timestamp} ${f.request_id}`)].join("\n");
  if (!trouble.length && !background.length) return <p className="text-sm text-emerald-400 mt-3">No trouble in this time. Nothing to do.</p>;
  return (
    <div data-testid="trouble-plain">
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        {["site", "look", "normal"].map((k) => (
          <div key={k} className={`border p-3 ${TONE[k].tag}`}>
            <div className="font-display font-black text-2xl">{count(k)}</div>
            <div className="text-[11px] leading-tight mt-1">{TONE[k].label}</div>
          </div>
        ))}
      </div>
      <div className="mt-3"><CopyButton text={text} testid="copy-trouble" /></div>
      <ul className="mt-3 divide-y divide-neutral-800">
        {list.map((g, i) => (
          <li key={i} className="py-4" data-testid="trouble-row">
            <Tag whose={g.plain.whose} />
            <h3 className="mt-2 font-semibold text-base text-white">{g.plain.title}</h3>
            <p className="mt-1 text-sm text-neutral-200 leading-relaxed">{g.plain.what}</p>
            {g.message && g.status > 0 && <p className="mt-1 text-sm text-neutral-400">The site told them: "{g.message}"</p>}
            <p className="mt-2 text-sm"><span className="font-semibold text-white">What to do: </span><span className="text-neutral-200">{g.plain.todo}</span></p>
            <p className="mt-2 text-xs text-neutral-500">
              Happened {times(g.count)}{g.only_owner ? ", only to you" : ` to ${g.people} ${g.people === 1 ? "person" : "people"}`}. Last time: {when(g.last)}.
              {g.devices?.length ? ` On a ${g.devices.join(" and a ").toLowerCase()}.` : ""}
            </p>
            <Details>
              <div>{g.where}{g.status ? `, code ${g.status}` : ""}{!g.status && g.message ? `, ${g.message}` : ""}{g.pages.length ? `, on ${g.pages.join(", ")}` : ""}</div>
              {(g.uploads || []).map((u, k) => <div key={k}>File: {u.filename} · {u.content_type || "?"}{u.size_bytes != null ? ` · ${Math.max(1, Math.round(u.size_bytes / 1024))} KB` : ""}</div>)}
              {(g.failures || []).map((f, k) => <div key={k} data-testid="trouble-failures">{when(f.timestamp)} · {f.stage} · {f.error_type}: {f.message} · {f.request_id}</div>)}
              {(g.failure_count || 0) > (g.failures || []).length && <div>Showing the newest {g.failures.length} of {g.failure_count}.</div>}
            </Details>
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <button onClick={() => setAll(true)} className="mt-1 text-sm underline text-neutral-300" data-testid="trouble-show-normal">
          Show the {hidden} kind{hidden === 1 ? "" : "s"} where nothing is broken
        </button>
      )}
      {!list.length && <p className="text-sm text-emerald-400 mt-2">None of it was Legenddary SparkPrep breaking.</p>}
      {background.length > 0 && (
        <div className="mt-6" data-testid="background-failures">
          <h3 className="font-semibold text-white">Behind the scenes</h3>
          <p className="text-xs text-neutral-500 mt-0.5">Jobs that failed on the server without a visitor seeing an error.</p>
          <ul className="mt-1 divide-y divide-neutral-800">
            {background.map((f, i) => (
              <li key={i} className="py-3">
                <div className="text-sm text-white font-semibold">{f.plain?.title}</div>
                <div className="text-sm text-neutral-300">{f.plain?.what}</div>
                <div className="text-xs text-neutral-500 mt-1">{when(f.timestamp)}</div>
                <Details><div>{f.stage} · {f.error_type}: {f.message} · {f.request_id}</div></Details>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

const caseText = (c) => [
  `- Case ${c.case_id}: ${c.plain.headline} ${c.plain.when}`,
  `  ${c.source}, ${c.platform}, ${c.trim_size}, ${c.binding}, ${c.paper_type || "?"}, ${c.page_count} pages, spine ${c.spine_width_override ?? "calculated"}, seen ${c.times_seen}x, first ${c.created_at}, last ${c.last_seen}`,
  ...(c.open || []).map((o) => `  problem: ${o.title}${o.id ? ` [${o.id}]` : ""}${o.why ? `: ${o.why}` : ""}`),
  ...(c.undone_because ? [`  repair was undone because: ${c.undone_because}`] : []),
  ...Object.entries(c.file_facts || {}).map(([slot, f]) => `  file ${slot}: ${Object.entries(f).map(([k, v]) => `${k} ${v}`).join(", ")}`),
].join("\n");

// Every issue SparkPrep couldn't fix: details only, never the customer's file. The owner's goal: an empty list.
export function UnsolvedCases() {
  const [cases, setCases] = useState(null);
  const [busy, setBusy] = useState(null);
  const load = () => api.get("/admin/unsolved-cases").then(({ data }) => setCases(data.cases)).catch(() => setCases([]));
  useEffect(() => { load(); }, []);

  const solved = async (caseId) => {
    setBusy(caseId);
    try {
      await api.post(`/admin/unsolved-cases/${caseId}/solved`);
      toast.success("Marked solved.");
      load();
    } catch (e) { toast.error(fmtErr(e.response?.data?.detail)); }
    finally { setBusy(null); }
  };

  return (
    <div className="mt-12" data-testid="unsolved-cases">
      <span className="font-mono-spec text-[10px] tracking-widest uppercase text-[#D8D8D8]">[ Goal: nothing Legenddary SparkPrep can't fix ]</span>
      <h2 className="font-display font-black text-2xl tracking-tight mt-1">Unsolved cases</h2>
      <p className="text-sm text-neutral-400 mt-1 max-w-2xl">
        Every time Legenddary SparkPrep got stuck on a book. You see what was wrong, why Legenddary SparkPrep couldn't fix it, and what would solve it.
        The authors' files are never kept here.
      </p>
      {cases === null ? (
        <div className="mt-4 text-xs text-neutral-500">Loading…</div>
      ) : cases.length === 0 ? (
        <div className="mt-4 text-sm text-emerald-400">Nothing open. Legenddary SparkPrep fixed everything it has seen.</div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-sm text-white font-semibold">{cases.length} case{cases.length === 1 ? "" : "s"} open</span>
            <CopyButton text={() => [`Legenddary SparkPrep unsolved cases (${cases.length})`, ...cases.map(caseText)].join("\n")} testid="copy-cases" />
          </div>
          <div className="mt-4 space-y-3">
            {cases.map((c) => (
              <div key={c.case_id} className="marketing-surface p-5" data-testid="unsolved-case-row">
                <span className={`inline-block px-2 py-0.5 border text-[10px] font-mono-spec uppercase tracking-widest ${c.plain.whose === "author" ? TONE.look.tag : TONE.site.tag}`}>{c.plain.badge}</span>
                <h3 className="mt-2 text-base font-semibold text-white">{c.plain.headline}</h3>
                <p className="text-sm text-neutral-400 mt-1">{c.plain.when} {c.times_seen > 1 ? `It came back ${c.times_seen} times.` : ""} Last seen {when(c.last_seen)}.</p>
                <ol className="mt-3 space-y-4">
                  {c.plain.problems.map((p, i) => (
                    <li key={i} className="border-l-2 border-neutral-600 pl-3 text-sm text-neutral-200 space-y-1">
                      <div className="font-semibold text-white">{c.plain.problems.length > 1 ? `${i + 1}. ` : ""}{p.what}</div>
                      {p.matters && <div><b className="text-white">Why it matters:</b> {p.matters}</div>}
                      {p.stuck && <div><b className="text-white">Why Legenddary SparkPrep got stuck:</b> {p.stuck}</div>}
                      <div><b className="text-white">What solves it:</b> {p.todo}</div>
                    </li>
                  ))}
                </ol>
                <Details>
                  <div>{c.source === "export" ? "At export" : "Repair Bay"} · {c.platform} · {c.trim_size} · {c.binding} · {c.page_count} pages · case {c.case_id}</div>
                  {(c.open || []).map((o, i) => <div key={i}>{o.title}{o.why ? `: ${o.why}` : ""}</div>)}
                  {c.undone_because && <div>The repair was undone because: {c.undone_because}</div>}
                  {Object.entries(c.file_facts || {}).map(([slot, f]) => <div key={slot}>{slot}: {Object.entries(f).map(([k, v]) => `${k} ${v}`).join(" · ")}</div>)}
                </Details>
                <button onClick={() => solved(c.case_id)} disabled={busy === c.case_id} className="mt-4 px-3 py-2 border border-emerald-500 text-emerald-400 text-xs hover:bg-emerald-500/10 disabled:opacity-50">
                  This one is solved
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// One press makes a key that opens only the two lists above (backend helper_access.py). Shown once.
export function HelperDoor() {
  const [state, setState] = useState(null);
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const load = () => api.get("/admin/helper-key").then(({ data }) => setState(data)).catch(() => setState(null));
  useEffect(() => { load(); }, []);
  if (!state) return null;
  const run = async (fn) => {
    setBusy(true);
    try { await fn(); await load(); } catch (e) { toast.error(fmtErr(e.response?.data?.detail)); } finally { setBusy(false); }
  };
  return (
    <div className="mt-6 marketing-surface p-5" data-testid="helper-door">
      <h2 className="font-display font-black text-lg tracking-tight flex items-center gap-2"><KeyRound className="w-4 h-4 text-[#D8D8D8]" /> Let Claude see these problems</h2>
      <p className="text-sm text-neutral-300 mt-2 max-w-xl leading-relaxed">
        This makes a pass that opens only the trouble list and the unsolved cases, so Claude can read them and fix them.
        It can't open customers' names, emails, files, books or payments. You can turn it off any time.
      </p>
      <p className="text-sm mt-3">
        {state.on ? <span className="text-emerald-400">On.{state.last_used ? ` Last used ${when(state.last_used)}.` : " Not used yet."}</span> : <span className="text-neutral-400">Off.</span>}
      </p>
      {key && (
        <div className="mt-3 border border-emerald-500 p-3">
          <p className="text-sm text-white">Your pass is ready. Copy it, then paste it in the box Claude opens for you. Don't paste it in the chat.</p>
          <div className="mt-2"><button onClick={() => copyText(key, "Copied. Paste it in Claude's box, not in the chat.")} className="px-4 py-2 btn-gold text-sm font-semibold" data-testid="helper-copy">Copy the pass</button></div>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button disabled={busy} onClick={() => run(async () => { const { data } = await api.post("/admin/helper-key"); setKey(data.key); })} className="px-3 py-2 text-sm border border-[#D8D8D8] text-[#D8D8D8] hover:bg-white/10 disabled:opacity-50" data-testid="helper-make">
          {state.on ? "Make a new pass" : "Make a pass"}
        </button>
        {state.on && <button disabled={busy} onClick={() => run(async () => { await api.delete("/admin/helper-key"); setKey(""); })} className="px-3 py-2 text-sm border border-neutral-600 text-neutral-300 disabled:opacity-50" data-testid="helper-off">Turn it off</button>}
      </div>
    </div>
  );
}
