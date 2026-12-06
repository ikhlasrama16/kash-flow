"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { extractionModels, readVoiceSettings, transcriptionModels, voiceSettingsKey, voiceSettingsSchema } from "@/lib/voice-transaction";

export function VoiceSettings() {
  const [status, setStatus] = useState("");
  const initial = readVoiceSettings();

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const settings = voiceSettingsSchema.safeParse({
      apiKey: String(form.get("key") ?? "").trim() || readVoiceSettings()?.apiKey,
      transcriptionModel: form.get("transcription"),
      extractionModel: form.get("extraction"),
    });
    if (!settings.success) {
      setStatus("Masukkan API key Groq yang diawali gsk_.");
      return;
    }
    try {
      sessionStorage.setItem(voiceSettingsKey, JSON.stringify(settings.data));
      const input = event.currentTarget.elements.namedItem("key") as HTMLInputElement;
      input.value = "";
      setStatus("Pengaturan Groq disimpan untuk tab ini.");
    } catch {
      setStatus("Browser tidak dapat menyimpan pengaturan tab.");
    }
  }

  return (
    <section>
      <div className="section-heading"><h2>Transaksi suara</h2></div>
      <form onSubmit={save} className="surface settings-surface space-y-4">
        <p className="muted-text">API key berlaku di tab ini. Groq menerima rekaman suara dan transkrip saat kamu memakai fitur ini.</p>
        <label className="block space-y-1">
          <span className="text-sm font-medium">API key Groq</span>
          <Input name="key" type="password" autoComplete="off" placeholder={initial ? "API key sudah tersimpan" : "gsk_…"} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid min-w-0 gap-1 text-sm">
            Model transkripsi
            <select name="transcription" className="filter-select w-full min-w-0" defaultValue={initial?.transcriptionModel}>
              {transcriptionModels.map((model) => <option key={model}>{model}</option>)}
            </select>
          </label>
          <label className="grid min-w-0 gap-1 text-sm">
            Model pembaca transaksi
            <select name="extraction" className="filter-select w-full min-w-0" defaultValue={initial?.extractionModel}>
              {extractionModels.map((model) => <option key={model}>{model}</option>)}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" size="sm">Simpan pengaturan</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => {
            try {
              sessionStorage.removeItem(voiceSettingsKey);
              setStatus("API key Groq dihapus dari tab ini.");
            } catch {
              setStatus("Browser tidak dapat menghapus pengaturan tab.");
            }
          }}>Hapus API key</Button>
        </div>
        <p role="status" className="muted-text">{status}</p>
      </form>
    </section>
  );
}
