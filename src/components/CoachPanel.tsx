"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Bot, Send, Sparkles, User } from "lucide-react";
import { useProtection } from "@/context/ProtectionContext";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  takeaways?: string[];
  recommendedAction?: string;
}

const STARTER_PROMPTS = [
  "Do I even need life insurance if I'm single and 23?",
  "Isn't term insurance wasted money if I stay healthy?",
  "I'm a freelancer — what covers me while I'm alive?",
  "Why do insurers reject claims and how do I stay safe?",
];

export function CoachPanel() {
  const {
    currency,
    age,
    monthlyIncome,
    dependentsSupport,
    totalDebt,
    enabledRiders,
    protectionCredits,
  } = useProtection();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hey! I'm Kora's Zero-Pressure AI Coach. Ask me anything skeptical—I'm synced with your simulator numbers and won't push a plan if you don't need one.",
      takeaways: [
        "Uses your Age, Income, Loans, and Parent Support values",
        "Zero commissions, plain-English breakdowns",
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function askQuestion(question: string) {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          context: {
            currency,
            age,
            monthlyIncome,
            dependentsSupport,
            totalDebt,
            enabledRiders,
            protectionCredits,
          },
        }),
      });
      const data = (await res.json()) as {
        answer: string;
        takeaways?: string[];
        recommendedAction?: string;
      };
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.answer,
          takeaways: data.takeaways,
          recommendedAction: data.recommendedAction,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Couldn't reach the coach right now—please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Ask Kora AI Coach
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Tap any common question or ask your own—tailored to your current
            simulator numbers.
          </p>
        </div>

        <Link
          href="/vault"
          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          Open Google Vault <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => askQuestion(prompt)}
            className="rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-teal-400 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="max-h-96 space-y-4 overflow-y-auto p-5">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={`max-w-2xl rounded-2xl px-4 py-3 text-sm ${
                  msg.role === "user"
                    ? "bg-zinc-900 text-white"
                    : "border border-zinc-200 bg-zinc-50 text-zinc-800"
                }`}
              >
                <p className="leading-relaxed">{msg.text}</p>

                {msg.takeaways && msg.takeaways.length > 0 && (
                  <ul className="mt-2.5 space-y-1 border-t border-zinc-200 pt-2 text-xs text-zinc-600">
                    {msg.takeaways.map((t) => (
                      <li key={t} className="flex items-start gap-1.5">
                        <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-teal-600" />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {msg.recommendedAction && (
                  <p className="mt-2 rounded-lg bg-teal-50 px-2.5 py-1.5 text-xs font-medium text-teal-900">
                    Next step: {msg.recommendedAction}
                  </p>
                )}
              </div>

              {msg.role === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-zinc-200 text-zinc-700">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="text-xs font-medium text-zinc-400">
              Kora Coach is checking your numbers...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion(input);
          }}
          className="flex items-center gap-2 border-t border-zinc-100 bg-zinc-50 p-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything (e.g. 'Term vs mutual funds?' or 'What if I move abroad?')"
            className="flex-1 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-50"
          >
            <Send className="h-4 w-4" /> Ask
          </button>
        </form>
      </div>
    </div>
  );
}
