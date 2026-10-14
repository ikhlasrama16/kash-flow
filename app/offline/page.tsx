"use client";

import { WifiOff, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--background)]">
      <div className="w-full max-w-md bg-[var(--app-surface)] border border-[var(--app-line)] rounded-[24px] p-8 text-center shadow-xs">
        <div className="w-16 h-16 rounded-full bg-[var(--app-icon)] text-[var(--app-muted)] flex items-center justify-center mx-auto mb-5">
          <WifiOff size={28} />
        </div>
        <h1 className="text-xl font-semibold text-[var(--foreground)] mb-2">
          Kamu sedang offline
        </h1>
        <p className="text-sm text-[var(--app-muted)] mb-6 leading-relaxed">
          KashFlow membutuhkan koneksi internet untuk memperbarui data keuangan kamu.
          Periksa sambungan Wi-Fi atau data seluler di perangkat kamu.
        </p>
        <Button
          onClick={() => window.location.reload()}
          className="w-full h-11 rounded-xl text-sm font-medium flex items-center justify-center gap-2"
        >
          <RefreshCw size={16} />
          Muat Ulang
        </Button>
      </div>
    </div>
  );
}
