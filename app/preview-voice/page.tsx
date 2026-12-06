import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { VoicePreview } from "./voice-preview";

export default async function VoicePreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  const host = (await headers()).get("host") ?? "";
  if (!/^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host)) notFound();

  return <VoicePreview />;
}
