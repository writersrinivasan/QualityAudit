// Lists the chat models available to the participant's own Groq key.
export async function GET(req: Request) {
  const key = req.headers.get("x-groq-key")?.trim();
  if (!key) return new Response("Missing Groq API key", { status: 401 });

  const res = await fetch("https://api.groq.com/openai/v1/models", {
    headers: { authorization: `Bearer ${key}` },
    cache: "no-store",
  });
  if (!res.ok) {
    return new Response(res.status === 401 ? "Invalid Groq API key" : `Groq error ${res.status}`, {
      status: res.status,
    });
  }
  const json = (await res.json()) as { data?: { id: string; active?: boolean }[] };
  const skip = /whisper|tts|guard|playai|orpheus|distil|embed/i;
  const models = (json.data ?? [])
    .filter((m) => m.active !== false && !skip.test(m.id))
    .map((m) => m.id)
    .sort();
  return Response.json({ models });
}
