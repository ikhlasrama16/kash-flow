"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { X, Smartphone, Download } from "lucide-react";

interface PwaBannerProps {
  isIOS: boolean;
  isStandalone: boolean;
  canInstall: boolean;
  onOpenGuide: () => void;
  onPromptInstall: () => Promise<void>;
}

const DISMISS_KEY = "kashflow-pwa-banner-dismissed";

export function PwaBanner({
  isIOS,
  isStandalone,
  canInstall,
  onOpenGuide,
  onPromptInstall,
}: PwaBannerProps) {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    // Only show if not standalone and not dismissed
    if (isStandalone) {
      setDismissed(true);
      return;
    }
    const isDismissed = localStorage.getItem(DISMISS_KEY) === "true";
    setDismissed(isDismissed);
  }, [isStandalone]);

  if (dismissed || isStandalone || (!isIOS && !canInstall)) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem(DISMISS_KEY, "true");
  };

  const handleAction = async () => {
    if (isIOS) {
      onOpenGuide();
    } else {
      await onPromptInstall();
    }
  };

  return (
    <div
      role="region"
      aria-label="Pemberitahuan PWA"
      className="fixed z-40 left-3 right-3 sm:left-auto sm:right-6 sm:w-96 bottom-[calc(78px+env(safe-area-inset-bottom,0px))] sm:bottom-6"
    >
      <div className="bg-[var(--app-surface)] border border-[var(--app-line)] rounded-2xl p-3.5 shadow-lg shadow-black/5 flex items-center gap-3 backdrop-blur-md">
        <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-[var(--app-line)] flex items-center justify-center bg-[var(--app-blue)]">
          <Image
            src="/icons/apple-touch-icon.png"
            alt="KashFlow Icon"
            width={44}
            height={44}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-[var(--foreground)] truncate">
            {isIOS ? "Pasang KashFlow di iPhone" : "Instal Aplikasi KashFlow"}
          </p>
          <p className="text-[11px] text-[var(--app-muted)] truncate">
            {isIOS
              ? "Akses layar penuh tanpa peramban"
              : "Instal untuk akses cepat dan offline"}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleAction}
            className="px-3 py-1.5 rounded-full bg-[var(--app-blue)] hover:bg-[var(--app-blue)]/90 text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
          >
            {isIOS ? <Smartphone size={13} /> : <Download size={13} />}
            <span>Pasang</span>
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Tutup saran instalasi"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--app-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
