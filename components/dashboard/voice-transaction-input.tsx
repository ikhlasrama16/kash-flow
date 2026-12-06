"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { audioLimit, readVoiceSettings, type VoiceDraft } from "@/lib/voice-transaction";

export function VoiceTransactionInput({ onDraft, disabled }: {
  onDraft: (draft: VoiceDraft) => void;
  disabled: boolean;
}) {
  const active = useRef<AbortController | null>(null);
  const [state, setState] = useState<"idle" | "permission" | "recording" | "processing">("idle");
  const [message, setMessage] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);

  useEffect(() => () => active.current?.abort(), []);

  async function record() {
    if (active.current) return;
    setMessage("");
    const settings = readVoiceSettings();
    if (!settings) {
      setMessage("Isi API key Groq di Pengaturan untuk mulai merekam.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMessage("Mikrofon tidak tersedia. Buka KashFlow lewat HTTPS di browser yang mendukung perekaman.");
      return;
    }

    const mimeType = ["audio/webm", "audio/mp4", "audio/ogg"].find((format) => MediaRecorder.isTypeSupported(format));
    if (!mimeType) {
      setMessage("Browser ini tidak mendukung format perekaman yang diperlukan.");
      return;
    }

    const session = new AbortController();
    active.current = session;
    const finish = () => {
      active.current = null;
      setState("idle");
    };
    setState("permission");
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const tracks = stream.getTracks();
      const stopTracks = () => tracks.forEach((track) => track.stop());
      if (session.signal.aborted) {
        stopTracks();
        return;
      }
      const media = new MediaRecorder(stream, { mimeType });
      recorder.current = media;
      const chunks: Blob[] = [];
      const stop = () => {
        if (media.state === "recording") media.stop();
        stopTracks();
      };
      const timer = setTimeout(stop, 20_000);
      session.signal.addEventListener("abort", () => {
        clearTimeout(timer);
        stop();
      }, { once: true });
      media.ondataavailable = ({ data }) => chunks.push(data);
      media.onerror = () => {
        session.abort();
        setMessage("Perekaman gagal. Coba lagi.");
        finish();
      };
      media.onstop = async () => {
        clearTimeout(timer);
        stopTracks();
        if (session.signal.aborted) return;
        const audio = new Blob(chunks, { type: media.mimeType });
        if (!audio.size || audio.size > audioLimit) {
          setMessage("Rekaman kosong atau terlalu besar. Coba rekam ulang.");
          finish();
          return;
        }
        setState("processing");
        try {
          const response = await fetch("/api/voice-transaction", {
            method: "POST",
            headers: {
              "Content-Type": audio.type,
              "x-groq-key": settings.apiKey,
              "x-transcription-model": settings.transcriptionModel,
              "x-extraction-model": settings.extractionModel,
            },
            body: audio,
            signal: session.signal,
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error || "Rekaman gagal diproses.");
          if (!session.signal.aborted) {
            onDraft(result.data);
            setMessage(`Terdengar “${result.data.transcript}”. Periksa detail sebelum menyimpan.`);
          }
        } catch (err) {
          if (!session.signal.aborted) {
            setMessage(err instanceof Error ? err.message : "Rekaman gagal diproses.");
          }
        } finally {
          if (!session.signal.aborted) finish();
        }
      };
      media.start();
      setState("recording");
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      if (session.signal.aborted) return;
      session.abort();
      setMessage("Mikrofon tidak dapat dibuka. Periksa izin mikrofon dan coba lagi.");
      finish();
    }
  }

  return (
    <div className="mb-4 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {state === "recording" ? (
          <Button type="button" size="sm" variant="danger" onClick={() => recorder.current?.stop()}>
            <Square size={14} aria-hidden="true" /> Selesai merekam
          </Button>
        ) : (
          <Button type="button" size="sm" variant="outline" disabled={disabled || state !== "idle"} onClick={() => void record()}>
            <Mic size={15} aria-hidden="true" />
            {state === "permission" ? "Menunggu izin mikrofon" : state === "processing" ? "Memproses rekaman" : "Rekam suara"}
          </Button>
        )}
        <Link href="/settings" className="text-action">Pengaturan Groq</Link>
      </div>
      <p role="status" className="text-xs muted-text">{state === "recording" ? "Sedang merekam, maksimal 20 detik." : message}</p>
    </div>
  );
}
