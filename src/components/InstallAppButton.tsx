"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Download, Share, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallAppButton({ variant = "header" }: { variant?: "header" | "sidebar" }) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosTip, setShowIosTip] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Register service worker so browser enables native PWA installability
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      // @ts-expect-error Safari iOS standalone flag
      window.navigator.standalone === true;

    if (standalone) {
      setInstalled(true);
      return;
    }

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIos(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setShowIosTip(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  if (installed) return null;
  if (!deferredPrompt && !isIos) return null;

  async function handleInstallClick() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    if (isIos) {
      setShowIosTip((prev) => !prev);
    }
  }

  return (
    <div className="relative">
      {variant === "sidebar" ? (
        <button
          type="button"
          onClick={() => void handleInstallClick()}
          className="flex w-full items-center gap-3 rounded-xl border border-teal-200 bg-teal-50/70 p-3 text-left transition-colors hover:bg-teal-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          <Image
            src="/icons/icon-192x192.png"
            alt="KoraLife App Icon"
            width={34}
            height={34}
            className="h-8 w-8 shrink-0 rounded-lg border border-zinc-200 bg-white object-contain p-0.5"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-teal-950">Install KoraLife</p>
            <p className="text-xs text-teal-700">Add app to device</p>
          </div>
          <Download className="h-4 w-4 shrink-0 text-teal-700" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void handleInstallClick()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Install App</span>
        </button>
      )}

      {showIosTip && (
        <div className="absolute right-0 top-full z-40 mt-2 w-64 rounded-xl border border-zinc-200 bg-white p-3 text-xs text-zinc-700 shadow-lg">
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold text-zinc-900">Install on iPhone / iPad</p>
            <button
              type="button"
              onClick={() => setShowIosTip(false)}
              aria-label="Close install instructions"
              className="rounded p-0.5 text-zinc-400 hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1.5 leading-relaxed">
            Tap <Share className="mx-0.5 inline h-3.5 w-3.5 text-teal-600" />{" "}
            <strong>Share</strong> in Safari, then choose{" "}
            <strong>Add to Home Screen</strong>.
          </p>
        </div>
      )}
    </div>
  );
}
