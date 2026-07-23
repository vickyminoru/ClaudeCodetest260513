"use client";

import { useState, useRef, useEffect } from "react";

interface Msg {
  role: "user" | "assistant";
  content: string;
  badge?: string;
  responder?: "ai" | "hold" | "human";
  systemPrompt?: string | null;
  safetyLevel?: string;
}

const badgeColor: Record<string, string> = {
  ai: "bg-iwakura-moss/20 text-iwakura-moss",
  hold: "bg-iwakura-sun/30 text-iwakura-ink",
  human: "bg-iwakura-stone/20 text-iwakura-stone",
};

export default function ChatWidget() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "ようこそ、岩倉へ。ここは、まずあなたの話を受け止めるための場所です。医療の場ではありませんが、しんどさや迷いを、よければそのまま話してみてください。",
      badge: "AIカウンセラー（岩倉）",
      responder: "ai",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPrompt, setShowPrompt] = useState<number | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setLoading(true);

    try {
      const history = next
        .filter((m) => m.role === "user" || m.responder === "ai")
        .map((m) => ({ role: m.role, content: m.content }));
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: history.slice(0, -1) }),
      });
      const data = await res.json();
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: data.reply ?? "うまく応答できませんでした。少し時間をおいて試してみてください。",
          badge: data.badge,
          responder: data.responder,
          systemPrompt: data.systemPrompt,
          safetyLevel: data.safetyLevel,
        },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "接続に問題が起きました。少し時間をおいて試してみてください。", responder: "hold" },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col rounded-2xl border border-iwakura-stone/15 bg-white shadow-sm">
      <div className="max-h-[52vh] min-h-[320px] space-y-4 overflow-y-auto p-5">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
            {m.role === "assistant" && m.badge && (
              <div className="mb-1 flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs ${badgeColor[m.responder ?? "ai"]}`}>
                  {m.badge}
                </span>
                {m.systemPrompt && (
                  <button
                    onClick={() => setShowPrompt(showPrompt === i ? null : i)}
                    className="text-xs text-iwakura-stone underline"
                  >
                    {showPrompt === i ? "稼働プロンプトを閉じる" : "稼働プロンプトを表示"}
                  </button>
                )}
              </div>
            )}
            <div
              className={`inline-block max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-iwakura-stone text-white"
                  : "bg-iwakura-mist text-iwakura-ink"
              }`}
            >
              {m.content}
            </div>
            {showPrompt === i && m.systemPrompt && (
              <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-iwakura-ink/5 p-3 text-left text-xs text-iwakura-stone">
                {m.systemPrompt}
              </pre>
            )}
          </div>
        ))}
        {loading && <div className="text-sm text-iwakura-stone">…受け止めています</div>}
        <div ref={endRef} />
      </div>

      <div className="border-t border-iwakura-stone/15 p-3">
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
            rows={2}
            placeholder="いま感じていること、しんどさ、迷いを、そのまま書いてみてください（Enterで送信）"
            className="flex-1 resize-none rounded-xl border border-iwakura-stone/20 p-3 text-sm outline-none focus:border-iwakura-moss"
          />
          <button
            onClick={send}
            disabled={loading}
            className="rounded-xl bg-iwakura-moss px-4 py-3 text-sm text-white disabled:opacity-50"
          >
            送る
          </button>
        </div>
        <p className="mt-2 text-xs text-iwakura-stone/70">
          ※ 岩倉は医療・診断を行いません。緊急時は 119 / 110、または「緊急のとき」の窓口へ。
        </p>
      </div>
    </div>
  );
}
