"use client";

import { Share, PlusSquare, Smartphone, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface IosInstallGuideModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isStandalone?: boolean;
}

export function IosInstallGuideModal({
  open,
  onOpenChange,
  isStandalone = false,
}: IosInstallGuideModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <div className="p-6 max-w-lg w-full">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-2xl bg-[var(--app-selected)] text-[var(--app-blue)] flex items-center justify-center shrink-0">
              <Smartphone size={22} />
            </div>
            <div>
              <DialogTitle onClose={() => onOpenChange(false)}>
                Pasang di iPhone
              </DialogTitle>
              <DialogDescription className="mt-0.5">
                Jadikan KashFlow aplikasi layar penuh di iOS kamu.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {isStandalone ? (
          <div className="py-6 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 size={32} />
            </div>
            <p className="font-medium text-[var(--foreground)]">
              KashFlow sudah terpasang!
            </p>
            <p className="text-sm text-[var(--app-muted)] mt-1">
              Kamu sedang menggunakan KashFlow dalam mode standalone di iPhone.
            </p>
          </div>
        ) : (
          <div className="space-y-4 my-4">
            <div className="p-3.5 rounded-2xl bg-[var(--background)] border border-[var(--app-line)] flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-[var(--app-surface)] text-[var(--foreground)] font-semibold text-xs flex items-center justify-center shrink-0 shadow-xs border border-[var(--app-line)]">
                1
              </span>
              <div className="text-sm">
                <p className="font-medium text-[var(--foreground)] flex items-center gap-1.5">
                  Buka di peramban Safari
                </p>
                <p className="text-[var(--app-muted)] text-xs mt-0.5 leading-relaxed">
                  Pastikan kamu membuka tautan ini langsung di Safari (bukan peramban bawaan Instagram/chat).
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[var(--background)] border border-[var(--app-line)] flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-[var(--app-surface)] text-[var(--foreground)] font-semibold text-xs flex items-center justify-center shrink-0 shadow-xs border border-[var(--app-line)]">
                2
              </span>
              <div className="text-sm">
                <p className="font-medium text-[var(--foreground)] flex items-center gap-1.5">
                  Ketuk tombol <Share size={15} className="text-[var(--app-blue)] inline" /> Bagikan (Share)
                </p>
                <p className="text-[var(--app-muted)] text-xs mt-0.5 leading-relaxed">
                  Ikon kotak dengan panah ke atas di bilah menu bawah Safari.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[var(--background)] border border-[var(--app-line)] flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-[var(--app-surface)] text-[var(--foreground)] font-semibold text-xs flex items-center justify-center shrink-0 shadow-xs border border-[var(--app-line)]">
                3
              </span>
              <div className="text-sm">
                <p className="font-medium text-[var(--foreground)] flex items-center gap-1.5">
                  Pilih <PlusSquare size={15} className="text-[var(--app-blue)] inline" /> Tambah ke Layar Utama
                </p>
                <p className="text-[var(--app-muted)] text-xs mt-0.5 leading-relaxed">
                  Gulir ke bawah di lembar aksi Safari dan pilih &ldquo;Add to Home Screen&rdquo;.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[var(--background)] border border-[var(--app-line)] flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-[var(--app-surface)] text-[var(--foreground)] font-semibold text-xs flex items-center justify-center shrink-0 shadow-xs border border-[var(--app-line)]">
                4
              </span>
              <div className="text-sm">
                <p className="font-medium text-[var(--foreground)]">
                  Ketuk &ldquo;Tambah&rdquo; (Add) di pojok kanan atas
                </p>
                <p className="text-[var(--app-muted)] text-xs mt-0.5 leading-relaxed">
                  KashFlow akan langsung tersedia di layar utama iPhone 16e kamu dengan ikon khusus dan mode layar penuh.
                </p>
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button
            variant="default"
            className="w-full sm:w-auto"
            onClick={() => onOpenChange(false)}
          >
            Mengerti
          </Button>
        </DialogFooter>
      </div>
    </Dialog>
  );
}
