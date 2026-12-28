"use client";

import { useState, FormEvent } from "react";
import { Sparkles, Send } from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const INITIAL_MESSAGE: Message = {
  role: "assistant",
  content: "Hey! Ask me anything, or get post ideas for your timeline.",
};

export default function AskGrok() {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const updated: Message[] = [...messages, { role: "user", content: trimmed }];
    setMessages(updated);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/grok", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updated }),
      });

      const data = await res.json();
      setMessages([
        ...updated,
        {
          role: "assistant",
          content: res.ok
            ? data.reply
            : data.error || "Something went wrong.",
        },
      ]);
    } catch {
      setMessages([
        ...updated,
        { role: "assistant", content: "Network error. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  function handlePostIdeas() {
    sendMessage("Give me 3 short, engaging post ideas for my timeline.");
  }

  return (
    <aside className="flex h-[520px] w-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white text-black shadow-sm">
  
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-white">
            <span className="text-sm font-bold leading-none">/</span>
          </div>
          <h2 className="text-base font-bold text-black">Ask Grok</h2>
        </div>

        <button
          type="button"
          onClick={handlePostIdeas}
          disabled={loading}
          className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
        >
          <Sparkles className="h-3 w-3 text-gray-500" />
          <span>Post ideas</span>
        </button>
      </div>

    
      <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
              m.role === "user"
                ? "ml-auto bg-sky-500 text-white"
                : "bg-gray-100 text-gray-900"
            }`}
          >
            {m.content}
          </div>
        ))}
        {loading && (
          <div className="max-w-[60%] animate-pulse rounded-2xl bg-gray-100 px-3.5 py-2.5 text-gray-500">
            Thinking…
          </div>
        )}
      </div>

   
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-gray-200 bg-white px-3 py-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Grok anything..."
          className="flex-1 rounded-full border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-black placeholder-gray-500 outline-none transition focus:border-sky-500 focus:bg-white"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-400 text-white transition hover:bg-black disabled:opacity-50 enabled:bg-black"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </aside>
  );
}