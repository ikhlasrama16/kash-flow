import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "../app/api/voice-transaction/route";

vi.mock("../app/api/backend/[...path]/route", () => ({
  GET: vi.fn(async () => new Response(null, { status: 200 })),
}));

const draft = { type: "expense", amount: 40000, source: "Bank Jago", destination: null, description: "Laundry" };
const transcript = "pengeluaran 40 ribu dari Bank Jago laundry";

function audioRequest(authenticated = true) {
  return new NextRequest("https://kashflow.test/api/voice-transaction", {
    method: "POST",
    headers: {
      ...(authenticated ? { cookie: "finance_session=test" } : {}),
      "content-type": "audio/webm",
      "x-groq-key": "gsk_fakeKeyForTests",
      "x-transcription-model": "whisper-large-v3-turbo",
      "x-extraction-model": "openai/gpt-oss-20b",
    },
    body: new Uint8Array([1, 2, 3]),
  });
}

describe("voice transaction endpoint", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("transcribes Indonesian audio and returns an editable draft", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ text: transcript }))
      .mockResolvedValueOnce(Response.json({ choices: [{ message: { content: JSON.stringify(draft) } }] }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(audioRequest());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true, data: { ...draft, transcript } });
    expect(fetchMock.mock.calls[0][0]).toContain("/audio/transcriptions");
    expect(fetchMock.mock.calls[0][1].body.get("language")).toBe("id");
    expect(fetchMock.mock.calls[1][0]).toContain("/chat/completions");
  });

  it("rejects unauthenticated requests before sending data to Groq", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect((await POST(audioRequest(false))).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects an AI draft with an invalid amount", async () => {
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(Response.json({ text: transcript }))
      .mockResolvedValueOnce(Response.json({
        choices: [{ message: { content: JSON.stringify({ ...draft, amount: 40.5 }) } }],
      })));
    expect((await POST(audioRequest())).status).toBe(422);
  });
});
