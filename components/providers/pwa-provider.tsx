"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { IosInstallGuideModal } from "@/components/pwa/ios-install-guide-modal";
import { PwaBanner } from "@/components/pwa/pwa-banner";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PwaContextType {
  isStandalone: boolean;
  isIOS: boolean;
  canInstall: boolean;
  openInstallGuide: () => void;
  promptInstall: () => Promise<void>;
}

const PwaContext = createContext<PwaContextType | undefined>(undefined);

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    // 1. Detect Standalone mode (iOS Safari or Chromium)
    const checkStandalone = () => {
      const isDisplayStandalone = window.matchMedia(
        "(display-mode: standalone)",
      ).matches;
      const isNavStandalone =
        "standalone" in window.navigator &&
        Boolean((window.navigator as unknown as { standalone: boolean }).standalone);
      setIsStandalone(isDisplayStandalone || isNavStandalone);
    };

    checkStandalone();

    // 2. Detect iOS (iPhone, iPad, iPod)
    const ua = window.navigator.userAgent.toLowerCase();
    const isAppleDevice =
      /iphone|ipad|ipod/.test(ua) ||
      (window.navigator.platform === "MacIntel" &&
        window.navigator.maxTouchPoints > 1);
    setIsIOS(isAppleDevice);

    // 3. Register Service Worker
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("/sw.js")
          .then((reg) => {
            reg.onupdatefound = () => {
              const installingWorker = reg.installing;
              if (installingWorker) {
                installingWorker.onstatechange = () => {
                  if (
                    installingWorker.state === "installed" &&
                    navigator.serviceWorker.controller
                  ) {
                    // New content is available
                    console.log("[PWA] Update content available");
                  }
                };
              }
            };
          })
          .catch((err) => {
            console.warn("[PWA] Service worker registration failed:", err);
          });
      });
    }

    // 4. Listen for beforeinstallprompt (Android / Chromium)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt as EventListener,
    );

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt as EventListener,
      );
    };
  }, []);

  const openInstallGuide = useCallback(() => {
    setShowGuideModal(true);
  }, []);

  const promptInstall = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
      }
    } else {
      openInstallGuide();
    }
  }, [deferredPrompt, openInstallGuide]);

  const canInstall = Boolean(deferredPrompt) || (isIOS && !isStandalone);

  return (
    <PwaContext.Provider
      value={{
        isStandalone,
        isIOS,
        canInstall,
        openInstallGuide,
        promptInstall,
      }}
    >
      {children}
      <PwaBanner
        isIOS={isIOS}
        isStandalone={isStandalone}
        canInstall={canInstall}
        onOpenGuide={openInstallGuide}
        onPromptInstall={promptInstall}
      />
      <IosInstallGuideModal
        open={showGuideModal}
        onOpenChange={setShowGuideModal}
        isStandalone={isStandalone}
      />
    </PwaContext.Provider>
  );
}

export function usePwa() {
  const context = useContext(PwaContext);
  if (!context) {
    throw new Error("usePwa must be used within a PwaProvider");
  }
  return context;
}
