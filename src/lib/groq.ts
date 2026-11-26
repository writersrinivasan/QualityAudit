"use client";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

/** Models offered before the user's key lets us fetch the live list from Groq. */
export const FALLBACK_MODELS = [
  "llama-3.3-70b-versatile",
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "llama-3.1-8b-instant",
];

export async function listModels(key: string): Promise<string[]> {
  const res = await fetch("/api/models", { headers: { "x-groq-key": key } });
  if (!res.ok) throw new Error(await res.text());
  const data = (await res.json()) as { models: string[] };
  return data.models;
}

/**
 * Streams a chat completion through our /api/chat proxy.
 * The key is sent per request in a header and never stored on the server.
 */
export async function streamChat(opts: {
  key: string;
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  signal?: AbortSignal;
  onToken: (t: string) => void;
}) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json", "x-groq-key": opts.key },
    body: JSON.stringify({ model: opts.model, messages: opts.messages, temperature: opts.temperature ?? 0.3 }),
    signal: opts.signal,
  });
  if (!res.ok || !res.body) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed (${res.status})`);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    opts.onToken(decoder.decode(value, { stream: true }));
  }
}
