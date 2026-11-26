"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useEffect, useRef, useState } from "react";
import {
  Bot, Eye, EyeOff, KeyRound, Loader2, RefreshCw, Send, ShieldAlert, Square, Trash2, User, Download, Settings, X,
} from "lucide-react";
import { groqKeyStore, groqModelStore } from "@/lib/store";
import { FALLBACK_MODELS, listModels, streamChat, type ChatMessage } from "@/lib/groq";
import { getDay } from "@/data/days";
import { getPrompt } from "@/data/prompts";
import { CopyButton, downloadText } from "@/components/widgets";

type Persona = { id: string; name: string; emoji: string; system: string };

const BASE =
  "You support Quality and Audit professionals (often non-programmers) who review AI-developed software. Be clear, practical and concise. Use markdown tables when listing findings. Never invent requirement IDs, numbers or test results; when the user's material does not support a conclusion, say so. Label observations as FACT, POSSIBLE RISK or NEEDS TECHNICAL VALIDATION where relevant. Remind users not to paste confidential or personal data into unapproved tools when they appear to do so.";

const PERSONAS: Persona[] = [
  { id: "coach", name: "QA Coach", emoji: "🎓", system: `You are a friendly AI Quality Audit coach for a 16-hour programme on AI-Powered Quality Auditing & Assurance. Explain concepts with simple analogies and examples. ${BASE}` },
  { id: "req", name: "Requirement Reviewer", emoji: "📋", system: `You are a senior requirements auditor. Find ambiguity, missing information, conflicts and untestable acceptance criteria. Suggest measurable rewrites and questions for the product owner. ${BASE}` },
  { id: "code", name: "Code Explainer", emoji: "🧩", system: `You explain code to non-programmers: purpose, inputs, outputs, dependencies, hard-coded values, validation and error handling, duplicated logic. Every concern is a hypothesis for a developer to confirm. ${BASE}` },
  { id: "test", name: "Test Evidence Reviewer", emoji: "🧪", system: `You are a test assurance reviewer. Check coverage (positive, negative, boundary, exception), expected vs. actual results, missing evidence and repeated failures. ${BASE}` },
  { id: "writer", name: "Report Writer", emoji: "📝", system: `You write audit reports, executive summaries, handover notes and slide outlines in plain language, conclusion first. Every claim must be backed by a finding or a number from the user. ${BASE}` },
  { id: "agent", name: "Quality Review Agent", emoji: "🤖", system: getPrompt("agent-instructions")!.template.replace("{{team / organisation}}", "the user's team").replace("{{list}}", "none provided in this session") },
];

const STARTERS = [
  "Explain the difference between an AI assistant and an AI agent with a banking example.",
  "Give me 10 audit questions for an AI chatbot before release.",
  "What is prompt injection and how would I test for it as a non-technical auditor?",
  "Turn this into an actionable finding: 'The login page doesn't lock after many wrong passwords.'",
];

function dayContext(id: number) {
  const d = getDay(id);
  if (!d) return "";
  const toc = d.modules
    .map((m) => `Module ${m.number} (${m.programme === "10h" ? "10-hour" : "6-hour"} programme, ${m.minutes} min): ${m.title}\n` + m.topics.map((t) => `  ${t.code} ${t.title}: ${t.points.join("; ")}`).join("\n"))
    .join("\n");
  return `\n\nThe learner is studying Day ${d.id} (${d.weekday} ${d.date}) — "${d.theme}".\nToday's content:\n${toc}\nKey takeaways: ${d.takeaways.join(" | ")}\nTailor explanations, examples and quizzes to this content.`;
}

export function Assistant() {
  const params = useSearchParams();
  const dayId = Number(params.get("day")) || null;
  const promptId = params.get("prompt");

  const [key, setKey] = groqKeyStore.use();
  const [model, setModel] = groqModelStore.use();
  const [models, setModels] = useState<string[]>(FALLBACK_MODELS);
  const [keyDraft, setKeyDraft] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [keyStatus, setKeyStatus] = useState<"idle" | "checking" | "ok" | "bad">("idle");
  const [keyError, setKeyError] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [persona, setPersona] = useState<Persona>(PERSONAS[0]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState(() => (promptId ? getPrompt(promptId)?.template ?? "" : ""));
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  // Fetch the live model list for this key once it is available.
  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    listModels(key)
      .then((m) => {
        if (!cancelled && m.length) setModels(m);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [key]);

  const saveKey = async () => {
    const k = keyDraft.trim();
    if (!k) return;
    setKeyStatus("checking");
    setKeyError("");
    try {
      const m = await listModels(k);
      setKey(k);
      if (m.length) {
        setModels(m);
        if (!m.includes(model)) setModel(m.includes(FALLBACK_MODELS[0]) ? FALLBACK_MODELS[0] : m[0]);
      }
      setKeyStatus("ok");
      setKeyDraft("");
      setSettingsOpen(false);
    } catch (e) {
      setKeyStatus("bad");
      setKeyError((e as Error).message || "Key check failed");
    }
  };

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || busy || !key) return;
    const history: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const ac = new AbortController();
    abortRef.current = ac;
    try {
      await streamChat({
        key,
        model,
        signal: ac.signal,
        messages: [{ role: "system", content: persona.system + (dayId ? dayContext(dayId) : "") }, ...history],
        onToken: (t) =>
          setMessages((prev) => {
            const copy = [...prev];
            copy[copy.length - 1] = { role: "assistant", content: copy[copy.length - 1].content + t };
            return copy;
          }),
      });
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = { role: "assistant", content: `⚠️ ${(e as Error).message}` };
          return copy;
        });
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  const exportChat = () =>
    downloadText(
      `qa-assistant-chat-${new Date().toISOString().slice(0, 10)}.md`,
      `# AI assistant conversation\n_Persona: ${persona.name} · Model: ${model}${dayId ? ` · Day ${dayId}` : ""}_\n\n` +
        messages.map((m) => `### ${m.role === "user" ? "You" : "Assistant"}\n\n${m.content}`).join("\n\n"),
      "text/markdown",
    );

  const day = dayId ? getDay(dayId) : null;
  const needsKey = !key;

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      {/* Sidebar */}
      <aside className="space-y-4">
        <div className="card overflow-hidden">
          <div className="bg-gradient-to-br from-violet-600 via-fuchsia-600 to-orange-500 p-5 text-white">
            <Bot className="size-8" />
            <h1 className="mt-2 text-xl font-extrabold">AI assistant</h1>
            <p className="text-sm text-white/85">Powered by Groq · bring your own key</p>
          </div>
          <div className="space-y-3 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-semibold">API key</span>
              {key ? <span className="chip bg-emerald-100 !py-0.5 text-emerald-800">Connected</span> : <span className="chip bg-amber-100 !py-0.5 text-amber-900">Not set</span>}
            </div>
            <button type="button" className="btn-ghost w-full" onClick={() => setSettingsOpen(true)}>
              <Settings className="size-4" /> AI settings
            </button>
            <label className="block">
              <span className="mb-1 block font-semibold">Model</span>
              <select value={model} onChange={(e) => setModel(e.target.value)} className="w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2">
                {[...new Set([model, ...models])].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="card p-4">
          <div className="mb-2 text-sm font-semibold">Assistant mode</div>
          <div className="grid gap-1.5">
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPersona(p)}
                className={`flex items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold transition ${
                  persona.id === p.id ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white" : "hover:bg-violet-50"
                }`}
              >
                <span className="text-base">{p.emoji}</span> {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3 rounded-2xl bg-amber-50 p-4 text-xs text-amber-900">
          <ShieldAlert className="size-5 shrink-0" />
          <p>
            Only paste data your organisation allows in external AI tools. Use synthetic or masked data for practice. Every AI output is a draft — verify it.
          </p>
        </div>
      </aside>

      {/* Chat */}
      <section className="card flex min-h-[70vh] flex-col overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--line)] px-5 py-3">
          <span className="text-lg">{persona.emoji}</span>
          <span className="font-extrabold">{persona.name}</span>
          {day && (
            <Link href={`/days/${day.id}`} className={`chip bg-gradient-to-r ${day.gradient} text-white`}>
              Day {day.id} context
            </Link>
          )}
          <div className="ml-auto flex gap-2">
            {messages.length > 0 && (
              <>
                <button type="button" className="btn-ghost !px-3 !py-1.5 text-xs" onClick={exportChat}>
                  <Download className="size-3.5" /> Export
                </button>
                <button type="button" className="btn-ghost !px-3 !py-1.5 text-xs" onClick={() => setMessages([])} disabled={busy}>
                  <Trash2 className="size-3.5" /> Clear
                </button>
              </>
            )}
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {needsKey && (
            <div className="mx-auto max-w-xl rounded-3xl border-2 border-dashed border-violet-200 bg-violet-50/60 p-6 text-center">
              <KeyRound className="mx-auto size-10 text-violet-600" />
              <h2 className="mt-2 text-lg font-extrabold">Connect your free Groq API key</h2>
              <ol className="mx-auto mt-3 max-w-sm space-y-1 text-left text-sm text-[var(--ink-2)]">
                <li>
                  1. Sign in at{" "}
                  <a className="font-semibold text-violet-700 underline" href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer">
                    console.groq.com/keys
                  </a>
                </li>
                <li>2. Click “Create API Key” and copy it</li>
                <li>3. Paste it in AI settings — it is stored only in this browser</li>
              </ol>
              <button type="button" className="btn-primary mt-4" onClick={() => setSettingsOpen(true)}>
                <KeyRound className="size-4" /> Add my key
              </button>
            </div>
          )}

          {!needsKey && messages.length === 0 && (
            <div className="mx-auto max-w-2xl text-center">
              <div className="text-gradient text-3xl font-extrabold">How can I help your audit today?</div>
              <p className="mt-2 text-sm text-[var(--ink-2)]">
                {day ? `I know what Day ${day.id} covers — ask me to explain, quiz you, or apply it to your project.` : "Pick a mode on the left, or try one of these:"}
              </p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {(day
                  ? [`Summarise Day ${day.id} in 5 bullet points.`, `Quiz me with 5 multiple-choice questions on Day ${day.id}.`, `Give me a real-world example for: ${day.takeaways[0]}`, `How do I apply Day ${day.id} on my project next week?`]
                  : STARTERS
                ).map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="rounded-2xl border border-[var(--line)] bg-white p-3 text-left text-sm font-medium hover:border-violet-300 hover:bg-violet-50">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div
                className={`grid size-9 shrink-0 place-items-center rounded-xl text-white ${
                  m.role === "user" ? "bg-slate-700" : "bg-gradient-to-br from-violet-600 to-fuchsia-500"
                }`}
              >
                {m.role === "user" ? <User className="size-4" /> : <Bot className="size-4" />}
              </div>
              <div className={`group min-w-0 max-w-[85%] rounded-2xl px-4 py-3 ${m.role === "user" ? "bg-slate-800 text-white" : "border border-[var(--line)] bg-white"}`}>
                {m.role === "user" ? (
                  <p className="whitespace-pre-wrap text-[15px]">{m.content}</p>
                ) : m.content ? (
                  <>
                    <div className="prose-chat overflow-x-auto">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                    </div>
                    {!(busy && i === messages.length - 1) && <CopyButton text={m.content} className="mt-2 opacity-70 group-hover:opacity-100" />}
                  </>
                ) : (
                  <Loader2 className="size-5 animate-spin text-violet-500" />
                )}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <form
          className="border-t border-[var(--line)] bg-white/70 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          {promptId && input && messages.length === 0 && (
            <p className="mb-2 text-xs font-semibold text-fuchsia-700">
              Prompt “{getPrompt(promptId)?.title}” loaded — replace the {"{{placeholders}}"} before sending.
            </p>
          )}
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={input.split("\n").length > 3 ? 10 : 2}
              disabled={needsKey}
              placeholder={needsKey ? "Add your Groq API key to start…" : "Ask anything, or paste a requirement, code excerpt or test report… (Shift+Enter for new line)"}
              className="max-h-[50vh] min-h-12 flex-1 resize-y rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-[15px] outline-none focus:ring-2 focus:ring-violet-300 disabled:bg-slate-50"
            />
            {busy ? (
              <button type="button" className="btn bg-rose-500 text-white hover:bg-rose-600" onClick={() => abortRef.current?.abort()}>
                <Square className="size-4" /> Stop
              </button>
            ) : (
              <button type="submit" className="btn-primary" disabled={needsKey || !input.trim()}>
                <Send className="size-4" /> Send
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Settings modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4 backdrop-blur-sm" onClick={() => setSettingsOpen(false)}>
          <div className="card w-full max-w-md bg-white p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="AI settings">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">AI settings</h2>
              <button type="button" onClick={() => setSettingsOpen(false)} aria-label="Close">
                <X className="size-5" />
              </button>
            </div>
            <p className="mt-1 text-sm text-[var(--ink-2)]">
              Your key is saved in this browser only (localStorage) and sent with each request through this app’s server straight to Groq. It is never stored on the server.
            </p>
            <label className="mt-4 block text-sm font-semibold">
              Groq API key
              <div className="mt-1 flex gap-2">
                <input
                  type={showKey ? "text" : "password"}
                  value={keyDraft}
                  onChange={(e) => setKeyDraft(e.target.value)}
                  placeholder={key ? `Saved: ${key.slice(0, 6)}…${key.slice(-4)}` : "gsk_…"}
                  className="flex-1 rounded-xl border border-[var(--line)] px-3 py-2 font-mono text-sm"
                  autoComplete="off"
                />
                <button type="button" className="btn-ghost !px-3" onClick={() => setShowKey((s) => !s)} aria-label="Show key">
                  {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </label>
            {keyStatus === "bad" && <p className="mt-2 text-sm text-rose-700">{keyError}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="btn-primary" onClick={saveKey} disabled={!keyDraft.trim() || keyStatus === "checking"}>
                {keyStatus === "checking" ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />} Verify & save
              </button>
              {key && (
                <button
                  type="button"
                  className="btn-ghost text-rose-700"
                  onClick={() => {
                    setKey("");
                    setKeyStatus("idle");
                    setModels(FALLBACK_MODELS);
                  }}
                >
                  <Trash2 className="size-4" /> Forget key
                </button>
              )}
            </div>
            <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer" className="mt-4 block text-sm font-semibold text-violet-700 underline">
              Get a free key at console.groq.com →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
