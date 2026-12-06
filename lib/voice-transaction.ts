import { z } from "zod";

export const transcriptionModels = ["whisper-large-v3-turbo", "whisper-large-v3"] as const;
export const extractionModels = ["openai/gpt-oss-20b", "openai/gpt-oss-120b"] as const;
export const audioLimit = 4 * 1024 * 1024;
export const voiceSettingsKey = "kashflow-voice-settings";

export const voiceSettingsSchema = z.object({
  apiKey: z.string().trim().regex(/^gsk_[A-Za-z0-9_-]{10,200}$/),
  transcriptionModel: z.enum(transcriptionModels),
  extractionModel: z.enum(extractionModels),
});

export function readVoiceSettings() {
  try {
    const result = voiceSettingsSchema.safeParse(JSON.parse(sessionStorage.getItem(voiceSettingsKey) ?? "null"));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export const draftSchema = z.object({
  type: z.enum(["expense", "income", "transfer"]),
  amount: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  source: z.string().max(120).nullable(),
  destination: z.string().max(120).nullable(),
  description: z.string().max(240).nullable(),
});

export type VoiceDraft = z.infer<typeof draftSchema>;

export function matchVoiceName(name: string | null, options: { id: number; name: string }[]) {
  if (!name) return "";
  const normalize = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const normalized = normalize(name);
  if (!normalized) return "";
  const matches = options.filter((option) => normalize(option.name) === normalized);
  return matches.length === 1 ? String(matches[0].id) : "";
}
