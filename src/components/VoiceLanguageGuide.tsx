"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  Languages,
  Lock,
  Square,
  Volume2,
} from "lucide-react";
import { useProtection } from "@/context/ProtectionContext";
import {
  buildMultilingualGuide,
  GUIDE_LANGUAGES,
  type GuideLanguageCode,
} from "@/lib/multilingualGuide";

export function VoiceLanguageGuide() {
  const {
    currency,
    age,
    monthlyIncome,
    dependentsSupport,
    totalDebt,
    calculation,
  } = useProtection();

  const [lang, setLang] = useState<GuideLanguageCode>("en");
  const [speechRate, setSpeechRate] = useState<number>(1);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState<boolean>(true);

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
    setSpeakingId(null);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeechSupported(false);
    }
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function speakText(text: string, id: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeechSupported(false);
      return;
    }

    if (speakingId === id) {
      stopSpeech();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = selectedLang.speechLang;
    utterance.rate = speechRate;

    const voices = window.speechSynthesis.getVoices();
    const langPrefix = selectedLang.speechLang.split("-")[0];
    const matchedVoice =
      voices.find((v) => v.lang === selectedLang.speechLang) ||
      voices.find((v) => v.lang.startsWith(langPrefix));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  }

  function handleSpeakAll() {
    if (speakingId === "all") {
      stopSpeech();
      return;
    }
    const fullScript = [
      content.headline,
      content.subheadline,
      ...content.sections.map(
        (s) => `${s.title}. ${s.persuasiveHook} ${s.explanation}`
      ),
    ].join(". ");
    speakText(fullScript, "all");
  }

  function handleSelectLanguage(next: GuideLanguageCode) {
    stopSpeech();
    setLang(next);
  }

  return (
    <div className="space-y-6">
      {/* Header & Voice Controls */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
              <Languages className="h-3.5 w-3.5 text-teal-600" />
              Speaks Your Language
            </span>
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
              disabled={!speechSupported}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-50 ${
                speakingId === "all"
                  ? "bg-rose-600 text-white hover:bg-rose-700"
                  : "bg-teal-600 text-white hover:bg-teal-700"
              }`}
            >
              {speakingId === "all" ? (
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

      {/* 4 Clear Step-by-Step Persuasive Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {content.sections.map((section) => {
          const isSpeaking = speakingId === section.id;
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
                      speakText(
                        `${section.title}. ${section.persuasiveHook} ${section.explanation}`,
                        section.id
                      )
                    }
                    disabled={!speechSupported}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-50 ${
                      isSpeaking
                        ? "bg-rose-100 text-rose-800 hover:bg-rose-200"
                        : "bg-teal-50 text-teal-800 hover:bg-teal-100"
                    }`}
                  >
                    {isSpeaking ? (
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
              Synced live with your simulator age, income & living benefits.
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
