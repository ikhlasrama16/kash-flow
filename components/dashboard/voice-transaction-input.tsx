"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Loader2, Mic } from "lucide-react";
import Link from "next/link";
import { audioLimit, readVoiceSettings, type VoiceDraft } from "@/lib/voice-transaction";

export function VoiceTransactionInput({ onDraft, disabled, floating = false }: {
  onDraft: (draft: VoiceDraft) => void;
  disabled: boolean;
  floating?: boolean;
}) {
  const active = useRef<AbortController | null>(null);
  const [state, setState] = useState<"idle" | "permission" | "recording" | "processing">("idle");
  const [message, setMessage] = useState("");
  const stopRecording = useRef<(() => void) | null>(null);
  const held = useRef<number | "keyboard" | null>(null);
  const headingId = useId();
  const hintId = useId();

  useEffect(() => () => active.current?.abort(), []);

  function release(cancel = false) {
    if (held.current === null) return;
    held.current = null;
    if (!active.current) return;
    if (stopRecording.current && !cancel) {
      stopRecording.current();
      return;
    }

    active.current.abort();
    active.current = null;
    stopRecording.current = null;
    setState("idle");
    setMessage(cancel ? "Rekaman dibatalkan." : "Tahan lagi setelah memberi izin mikrofon.");
  }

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
      stopRecording.current = null;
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
      const chunks: Blob[] = [];
      const stop = () => {
        if (media.state === "recording") media.stop();
        stopTracks();
      };
      const submitRecording = () => {
        held.current = null;
        setState("processing");
        stop();
      };
      stopRecording.current = submitRecording;
      const timer = setTimeout(submitRecording, 20_000);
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

  const recording = state === "recording";
  const processing = state === "processing";
  const buttonLabel = recording ? "Lepas untuk memproses"
    : processing ? "Memproses rekaman…"
    : state === "permission" ? "Menunggu izin mikrofon…"
    : "Tahan untuk bicara";

  return (
    <section aria-labelledby={headingId} className={floating
      ? "fixed right-4 bottom-[calc(88px+env(safe-area-inset-bottom))] z-30 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2 lg:right-8 lg:bottom-8"
      : "mb-5 space-y-3 rounded-2xl bg-[var(--app-selected)] p-4"}>
      {floating ? (
        <>
          <h3 id={headingId} className="sr-only">Transaksi suara</h3>
          <p id={hintId} className="sr-only">Tahan tombol sambil bicara, lalu lepas untuk memproses.</p>
        </>
      ) : (
        <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 id={headingId} className="text-sm font-semibold text-[var(--foreground)]">Transaksi suara</h3>
        <Link href="/settings" className="text-action text-xs">Pengaturan Groq</Link>
      </div>
      <p id={hintId} className="text-xs text-[var(--app-muted)]">
        Ucapkan jenis transaksi, nominal, dan rekening. Contoh: “Pengeluaran 40 ribu dari Bank Jago buat laundry.”
      </p>
        </>
      )}
      <button
        type="button"
        aria-label="Transaksi suara, tahan untuk bicara"
        aria-describedby={hintId}
        disabled={disabled || processing}
        onContextMenu={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0 || held.current !== null || active.current) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          held.current = event.pointerId;
          void record();
        }}
        onPointerUp={(event) => {
          if (held.current === event.pointerId) release();
        }}
        onPointerCancel={(event) => {
          if (held.current === event.pointerId) release(true);
        }}
        onLostPointerCapture={(event) => {
          if (held.current === event.pointerId) release(true);
        }}
        onKeyDown={(event) => {
          if (event.key !== " " && event.key !== "Enter") return;
          event.preventDefault();
          if (event.repeat || held.current !== null || active.current) return;
          held.current = "keyboard";
          void record();
        }}
        onKeyUp={(event) => {
          if ((event.key === " " || event.key === "Enter") && held.current === "keyboard") {
            event.preventDefault();
            release();
          }
        }}
        onBlur={() => {
          if (held.current === "keyboard") release(true);
        }}
        className={`flex min-h-14 touch-none select-none items-center justify-center gap-2 px-3 py-2 text-center text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--app-blue)] disabled:cursor-wait ${floating ? "rounded-full px-4 shadow-lg" : "w-full rounded-xl"} ${recording ? "bg-rose-700" : "bg-blue-700 hover:bg-blue-800"}`}
      >
        {processing ? <Loader2 size={20} aria-hidden="true" className="motion-safe:animate-spin" /> : <Mic size={20} aria-hidden="true" />}
        {floating && state === "idle" ? (
          <span className="text-left leading-tight">
            <span className="block">Transaksi suara</span>
            <span className="block text-xs font-normal text-blue-100">Tahan untuk bicara</span>
          </span>
        ) : buttonLabel}
      </button>
      <div role="status" className={floating
        ? "order-first max-w-64 rounded-xl border border-[var(--app-line)] bg-[var(--app-surface)] px-3 py-2 text-xs shadow-sm empty:hidden"
        : "break-words text-xs text-[var(--app-muted)] empty:hidden"}>
        {recording ? "Sedang merekam, maksimal 20 detik." : processing ? "Groq sedang menyiapkan draft transaksi." : message}
        {floating && message.startsWith("Isi API key") && (
          <Link href="/settings" className="text-action mt-1 block">Pengaturan Groq</Link>
        )}
      </div>
    </section>
  );
}
