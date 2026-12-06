"use client";

import { useState } from "react";
import { CreateTransactionModal } from "@/components/dashboard/create-transaction-modal";
import { VoiceTransactionInput } from "@/components/dashboard/voice-transaction-input";
import { AddAction, PageHeader } from "@/components/ui/finance";

export function VoicePreview() {
  const [open, setOpen] = useState(false);

  return (
    <main className="finance-page mx-auto max-w-lg px-6 py-10">
      <PageHeader title="Aktivitas" description="Preview lokal" actions={
        <AddAction onClick={() => setOpen(true)}>Catat transaksi</AddAction>
      } />
      <VoiceTransactionInput floating disabled={open} onDraft={() => setOpen(true)} />
      <CreateTransactionModal open={open} onOpenChange={setOpen} accounts={[]} categories={[]} hideVoiceInput />
    </main>
  );
}
