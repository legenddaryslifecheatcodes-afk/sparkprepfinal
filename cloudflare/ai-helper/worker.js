// SparkPrep's free AI helper. Runs on the free daily amount of AI that comes with the Cloudflare account, so the
// AI cover designer and the chat work without any AI key.
//
// Nobody can use it directly. SparkPrep's own server hands out a one-time ticket; this helper takes the ticket back
// to that server, collects the job behind it, does the job and returns the answer. No password is kept anywhere.
const TEXT_MODEL = "@cf/openai/gpt-oss-120b";
const IMAGE_MODEL = "@cf/black-forest-labs/flux-2-klein-4b";

const problem = (status, code) => Response.json({ error: code }, { status });

// What the server is told: today's free amount is gone, the picture was refused, or just "busy".
export function reason(text) {
  if (/3036|daily free|neurons/i.test(text)) return problem(429, "daily_limit");
  if (/nsfw|flagged|safety|not allowed|3030/i.test(text)) return problem(422, "refused");
  return problem(503, "busy");
}

export async function runJob(env, job) {
  // The AI's answer goes straight through untouched: unpacking a big picture here would use up the free time limit.
  const raw = { returnRawResponse: true };
  if (job.kind === "text") {
    return env.AI.run(TEXT_MODEL, {
      messages: job.messages, max_tokens: Math.min(Number(job.max_tokens) || 1500, 8000), temperature: job.temperature ?? 0.7,
      ...(Array.isArray(job.tools) && job.tools.length ? { tools: job.tools } : {}),
    }, raw);
  }
  if (job.kind === "image") {
    const form = new FormData();
    form.append("prompt", String(job.prompt || "").slice(0, 4000));
    form.append("width", String(job.width || 1024));
    form.append("height", String(job.height || 1024));
    if (job.seed != null) form.append("seed", String(job.seed));
    const packed = new Response(form);
    return env.AI.run(IMAGE_MODEL, { multipart: { body: packed.body, contentType: packed.headers.get("content-type") } }, raw);
  }
  return problem(400, "unknown_job");
}

export default {
  async fetch(request, env) {
    if (request.method !== "POST") return problem(405, "post_only");
    const { ticket } = await request.json().catch(() => ({}));
    if (!/^[A-Za-z0-9_-]{40,60}$/.test(ticket || "")) return problem(403, "no_ticket");
    const claim = await fetch(`${env.JOBS_URL}/${ticket}`, { method: "POST" }).catch(() => null);
    if (!claim || claim.status !== 200) return problem(403, "bad_ticket");
    let failed;
    try {
      const answer = await runJob(env, await claim.json());
      if (answer.ok) return answer;
      failed = await answer.text();
    } catch (e) {
      failed = String(e?.message || e);
    }
    console.log("ai job failed", failed.slice(0, 300));
    return reason(failed);
  },
};
