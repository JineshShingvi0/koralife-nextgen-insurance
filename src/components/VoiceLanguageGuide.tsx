"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Globe,
  KeyRound,
  Languages,
  Loader2,
  Lock,
  Send,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import { useProtection } from "@/context/ProtectionContext";
import {
  buildMultilingualGuide,
  GUIDE_LANGUAGES,
  type GuideLanguageCode,
} from "@/lib/multilingualGuide";

const QUICK_DOUBTS = [
  "Convince me why locking a plan in my 20s is smart",
  "Should I invest in mutual funds or buy life insurance?",
  "How does this help me while I am alive?",
];

export function VoiceLanguageGuide() {
  const {
    currency,
    age,
    monthlyIncome,
    dependentsSupport,
    totalDebt,
    enabledRiders,
    protectionCredits,
    calculation,
  } = useProtection();

  const [lang, setLang] = useState<GuideLanguageCode>("en");
  const [speechRate, setSpeechRate] = useState<number>(1);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [audioLoadingId, setAudioLoadingId] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState<boolean>(true);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

  const [geminiConfigured, setGeminiConfigured] = useState<boolean>(false);
  const [showGeminiSetup, setShowGeminiSetup] = useState<boolean>(false);

  const [customPrompt, setCustomPrompt] = useState<string>("");
  const [explaining, setExplaining] = useState<boolean>(false);
  const [aiResponse, setAiResponse] = useState<{
    answer: string;
    spokenFallback: string;
    source: string;
  } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const selectedLang = useMemo(
    () => GUIDE_LANGUAGES.find((l) => l.code === lang) ?? GUIDE_LANGUAGES[0],
    [lang]
  );

  const content = useMemo(
    () =>
      buildMultilingualGuide({
        lang,
        currency,
        age,
        monthlyIncome,
        dependentsSupport,
        totalDebt,
        calculation,
      }),
    [
      lang,
      currency,
      age,
      monthlyIncome,
      dependentsSupport,
      totalDebt,
      calculation,
    ]
  );

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setSpeakingId(null);
    setAudioLoadingId(null);
  }, []);

  useEffect(() => {
    fetch("/api/guide/gemini")
      .then((res) => res.json())
      .then((data: { geminiConfigured?: boolean }) => {
        setGeminiConfigured(Boolean(data.geminiConfigured));
      })
      .catch(() => setGeminiConfigured(false));

    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeechSupported(false);
      return;
    }

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [stopSpeech]);

  const speakWithBrowserFallback = useCallback(
    (nativeText: string, fallbackText: string, id: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setSpeechSupported(false);
        return;
      }

      window.speechSynthesis.cancel();

      const availableVoices =
        voices.length > 0 ? voices : window.speechSynthesis.getVoices();
      const langPrefix = selectedLang.speechLang.split("-")[0];
      const nativeVoice =
        availableVoices.find((v) => v.lang === selectedLang.speechLang) ||
        availableVoices.find((v) =>
          v.lang.toLowerCase().startsWith(langPrefix.toLowerCase())
        );

      const hasNonLatinScript = /[^\u0000-\u024F\s.,!?$₹%0-9\-–—'":;/()]/.test(
        nativeText
      );

      // If OS lacks a native voice for Hindi/Marathi/Tamil/Bengali, use phonetic Latin narration
      // so browser TTS never skips non-Latin words and reads full explanations instead of only numbers.
      const shouldUsePhoneticFallback = !nativeVoice && hasNonLatinScript;
      const textToSpeak = shouldUsePhoneticFallback ? fallbackText : nativeText;

      if (shouldUsePhoneticFallback) {
        setVoiceNote(
          `Your device has no built-in ${selectedLang.label} voice pack, so Kora is playing phonetic narration. Add a free GEMINI_API_KEY for native ${selectedLang.label} AI speech.`
        );
      } else {
        setVoiceNote(null);
      }

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = speechRate;

      if (nativeVoice && !shouldUsePhoneticFallback) {
        utterance.voice = nativeVoice;
        utterance.lang = nativeVoice.lang;
      } else {
        const englishVoice =
          availableVoices.find((v) => v.lang === "en-IN") ||
          availableVoices.find((v) => v.lang.startsWith("en"));
        if (englishVoice) utterance.voice = englishVoice;
        utterance.lang = englishVoice?.lang || "en-IN";
      }

      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);
      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [selectedLang, speechRate, voices]
  );

  async function speakText(
    nativeText: string,
    fallbackText: string,
    id: string
  ) {
    if (speakingId === id || audioLoadingId === id) {
      stopSpeech();
      return;
    }

    stopSpeech();

    if (geminiConfigured) {
      setAudioLoadingId(id);
      try {
        const res = await fetch("/api/guide/gemini", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "tts",
            languageCode: lang,
            text: nativeText,
          }),
        });
        const data = (await res.json()) as {
          source?: string;
          audioBase64?: string | null;
          mimeType?: string;
        };

        if (data.audioBase64 && data.mimeType) {
          const audio = new Audio(
            `data:${data.mimeType};base64,${data.audioBase64}`
          );
          audio.playbackRate = speechRate;
          audioRef.current = audio;
          setAudioLoadingId(null);
          setSpeakingId(id);
          setVoiceNote("Speaking with free-tier Google Gemini AI Voice.");
          audio.onended = () => setSpeakingId(null);
          audio.onerror = () => {
            setSpeakingId(null);
            speakWithBrowserFallback(nativeText, fallbackText, id);
          };
          await audio.play();
          return;
        }
      } catch {
        // Fall back smoothly to browser speech
      } finally {
        setAudioLoadingId(null);
      }
    }

    speakWithBrowserFallback(nativeText, fallbackText, id);
  }

  function handleSpeakAll() {
    if (speakingId === "all" || audioLoadingId === "all") {
      stopSpeech();
      return;
    }
    const fullNative = [
      content.headline,
      content.subheadline,
      ...content.sections.map(
        (s) => `${s.title}. ${s.persuasiveHook} ${s.explanation}`
      ),
    ].join(". ");

    const fullFallback = content.sections
      .map((s) => s.spokenFallback)
      .join(" ");

    void speakText(fullNative, fullFallback, "all");
  }

  function handleSelectLanguage(next: GuideLanguageCode) {
    stopSpeech();
    setVoiceNote(null);
    setAiResponse(null);
    setLang(next);
  }

  async function handleAskGemini(questionText: string) {
    const q = questionText.trim();
    if (!q || explaining) return;
    setExplaining(true);
    setCustomPrompt("");
    try {
      const res = await fetch("/api/guide/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "explain",
          languageCode: lang,
          question: q,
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
        answer?: string;
        spokenFallback?: string;
        source?: string;
      };
      if (data.answer) {
        setAiResponse({
          answer: data.answer,
          spokenFallback: data.spokenFallback || data.answer,
          source: data.source || "built-in",
        });
      }
    } finally {
      setExplaining(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Voice Controls */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                <Languages className="h-3.5 w-3.5 text-teal-600" />
                Speaks Your Language
              </span>
              {geminiConfigured ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-600" /> Gemini
                  Free AI + Voice Active
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowGeminiSetup((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                >
                  <KeyRound className="h-3.5 w-3.5 text-amber-600" />
                  Add Free Gemini Key for Native Voice
                </button>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-zinc-900">
              {content.headline}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-zinc-600">
              {content.subheadline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Speech speed"
              value={speechRate}
              onChange={(e) => setSpeechRate(Number(e.target.value))}
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-700 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              <option value={0.9}>0.9x Calm</option>
              <option value={1}>1.0x Normal</option>
              <option value={1.15}>1.15x Fast</option>
            </select>

            <button
              type="button"
              onClick={handleSpeakAll}
              disabled={!speechSupported && !geminiConfigured}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-50 ${
                speakingId === "all"
                  ? "bg-rose-600 text-white hover:bg-rose-700"
                  : "bg-teal-600 text-white hover:bg-teal-700"
              }`}
            >
              {audioLoadingId === "all" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading Audio...
                </>
              ) : speakingId === "all" ? (
                <>
                  <Square className="h-3.5 w-3.5" /> {content.stopSpeakingLabel}
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4" /> {content.listenAllLabel}
                </>
              )}
            </button>
          </div>
        </div>

        {showGeminiSetup && !geminiConfigured && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
            <p className="font-bold">
              Enable 100% Free Google Gemini AI &amp; Native Multilingual Voice:
            </p>
            <ol className="mt-1.5 list-inside list-decimal space-y-1 text-amber-900">
              <li>
                Create a free API key at{" "}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold underline"
                >
                  aistudio.google.com/apikey
                </a>
                .
              </li>
              <li>
                Add{" "}
                <code className="rounded bg-white px-1.5 py-0.5 font-semibold">
                  GEMINI_API_KEY=your_key
                </code>{" "}
                to your <code className="bg-white px-1">.env.local</code> or
                Render Environment Variables and restart/redeploy.
              </li>
            </ol>
          </div>
        )}

        {voiceNote && (
          <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs text-teal-900">
            {voiceNote}
          </div>
        )}

        {/* Language Selector Pills */}
        <div className="mt-5 border-t border-zinc-100 pt-4">
          <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-zinc-500">
            <Globe className="h-3.5 w-3.5" /> Choose language (text + voice):
          </p>
          <div className="flex flex-wrap gap-2">
            {GUIDE_LANGUAGES.map((item) => {
              const active = item.code === lang;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => handleSelectLanguage(item.code)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                    active
                      ? "bg-zinc-900 text-white"
                      : "border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100"
                  }`}
                >
                  <span>{item.nativeLabel}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-xs ${
                      active
                        ? "bg-white/15 text-zinc-100"
                        : "bg-white text-zinc-500"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Ask Gemini in Selected Language */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-teal-600" />
          <h2 className="text-base font-bold text-zinc-900">
            Ask Anything in {selectedLang.nativeLabel} ({selectedLang.label})
          </h2>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_DOUBTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => void handleAskGemini(q)}
              className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-teal-400 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleAskGemini(customPrompt);
          }}
          className="mt-3 flex items-center gap-2"
        >
          <input
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder={`Ask in any language (answered in ${selectedLang.label})...`}
            className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 focus-visible:border-teal-500 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20"
          />
          <button
            type="submit"
            disabled={explaining || !customPrompt.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-50"
          >
            {explaining ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Explain
          </button>
        </form>

        {aiResponse && (
          <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/60 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-teal-800">
                {aiResponse.source === "gemini"
                  ? "Gemini AI Explanation"
                  : "Kora Built-in Explanation"}
              </span>
              <button
                type="button"
                onClick={() =>
                  void speakText(
                    aiResponse.answer,
                    aiResponse.spokenFallback,
                    "custom-ai"
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1 text-xs font-semibold text-teal-800 shadow-sm transition-colors hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              >
                {audioLoadingId === "custom-ai" ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading...
                  </>
                ) : speakingId === "custom-ai" ? (
                  <>
                    <Square className="h-3 w-3" /> {content.stopSpeakingLabel}
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" /> {content.speakCardLabel}
                  </>
                )}
              </button>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-800">
              {aiResponse.answer}
            </p>
          </div>
        )}
      </div>

      {/* 4 Clear Step-by-Step Persuasive Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {content.sections.map((section) => {
          const isSpeaking = speakingId === section.id;
          const isLoading = audioLoadingId === section.id;
          return (
            <article
              key={section.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition-colors ${
                isSpeaking
                  ? "border-teal-500 bg-teal-50/40"
                  : "border-zinc-200 bg-white"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-700">
                    {section.stepLabel}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      void speakText(
                        `${section.title}. ${section.persuasiveHook} ${section.explanation}`,
                        section.spokenFallback,
                        section.id
                      )
                    }
                    disabled={!speechSupported && !geminiConfigured}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-50 ${
                      isSpeaking
                        ? "bg-rose-100 text-rose-800 hover:bg-rose-200"
                        : "bg-teal-50 text-teal-800 hover:bg-teal-100"
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading
                      </>
                    ) : isSpeaking ? (
                      <>
                        <Square className="h-3 w-3" />{" "}
                        {content.stopSpeakingLabel}
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" />{" "}
                        {content.speakCardLabel}
                      </>
                    )}
                  </button>
                </div>

                <h2 className="mt-3 text-lg font-bold text-zinc-900">
                  {section.title}
                </h2>

                <p className="mt-2 flex items-start gap-1.5 text-xs font-semibold text-teal-800">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                  <span>{section.persuasiveHook}</span>
                </p>

                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                  {section.explanation}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs">
                <span className="font-medium text-zinc-500">
                  {section.keyNumberLabel}
                </span>
                <span className="font-bold text-teal-700">
                  {section.keyNumberValue}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Bottom Action Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-900">{content.ctaTitle}</p>
            <p className="text-xs text-zinc-500">
              Synced live with your simulator age, income &amp; living benefits.
            </p>
          </div>
        </div>

        <Link
          href="/vault"
          className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          {content.ctaButton} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
