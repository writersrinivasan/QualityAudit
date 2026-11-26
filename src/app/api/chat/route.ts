// Proxy to Groq's OpenAI-compatible API. Bring-your-own-key: the participant's
// key arrives in the x-groq-key header on each request and is never stored or logged.

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

type Msg = { role: "system" | "user" | "assistant"; content: string };

export async function POST(req: Request) {
  const key = req.headers.get("x-groq-key")?.trim();
  if (!key) return new Response("Missing Groq API key. Add your key in AI settings.", { status: 401 });

  let body: { model?: string; messages?: Msg[]; temperature?: number };
  try {
    body = await req.json();
  } catch {
    return new Response("Invalid JSON body", { status: 400 });
  }
  const messages = (body.messages ?? []).filter(
    (m) => m && typeof m.content === "string" && ["system", "user", "assistant"].includes(m.role),
  );
  if (!messages.length) return new Response("No messages", { status: 400 });

  const upstream = await fetch(GROQ_URL, {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      model: body.model || "llama-3.3-70b-versatile",
      messages,
      temperature: Math.min(Math.max(body.temperature ?? 0.3, 0), 1.5),
      stream: true,
    }),
    signal: req.signal,
  });

  if (!upstream.ok || !upstream.body) {
    let detail = await upstream.text().catch(() => "");
    try {
      detail = JSON.parse(detail)?.error?.message ?? detail;
    } catch {}
    const hint = upstream.status === 401 ? " — check that your Groq API key is correct." : "";
    return new Response(`Groq error ${upstream.status}: ${detail}${hint}`, { status: upstream.status });
  }

  // Convert Groq's SSE stream into a plain text stream of content deltas.
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  const stream = upstream.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const t = line.trim();
          if (!t.startsWith("data:")) continue;
          const data = t.slice(5).trim();
          if (data === "[DONE]") continue;
          try {
            const delta = JSON.parse(data)?.choices?.[0]?.delta?.content;
            if (delta) controller.enqueue(encoder.encode(delta));
          } catch {
            /* ignore partial lines */
          }
        }
      },
    }),
  );

  return new Response(stream, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });
}
