import { describe, it, expect, vi } from "vitest";
import { GET } from "../app/api/gold-price/route";

describe("Pegadaian Gold Price API Route", () => {
  it("returns successful response with calculated per-gram and spread values", async () => {
    const mockData = {
      success: true,
      data: [
        {
          source: "pegadaian",
          material: "gold",
          materialType: "unknown",
          weight: 0.01,
          weightUnit: "gram",
          sellPrice: 24510,
          buybackPrice: 23520,
          currency: "IDR",
          recordedDate: "2026-10-13",
          createdAt: "2026-10-13T15:05:08.772Z",
          urlHomepage: "https://sahabat.pegadaian.co.id",
        },
        {
          source: "pegadaian",
          material: "gold",
          materialType: "unknown",
          weight: 0.01,
          weightUnit: "gram",
          sellPrice: 24660,
          buybackPrice: 23420,
          currency: "IDR",
          recordedDate: "2026-10-12",
          createdAt: "2026-10-12T15:05:11.484Z",
          urlHomepage: "https://sahabat.pegadaian.co.id",
        },
      ],
      pagination: {
        page: 1,
        length: 2,
        total: 143,
        totalPages: 72,
      },
    };

    const originalFetch = global.fetch;
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockData,
    } as Response);

    try {
      const response = await GET();
      const body = await response.json();

      expect(body.success).toBe(true);
      expect(body.data.buyPrice).toBe(24510);
      expect(body.data.sellPrice).toBe(23520);
      expect(body.data.buyPricePerGram).toBe(2451000);
      expect(body.data.sellPricePerGram).toBe(2352000);
      expect(body.data.spread).toBe(990);
      expect(body.data.spreadPerGram).toBe(99000);
      expect(body.data.diffBuy).toBe(-150);
      expect(body.data.diffBuyPercent).toBe(-0.61);
      expect(body.data.diffSell).toBe(100);
      expect(body.data.diffSellPercent).toBe(0.43);
      expect(body.data.provider).toBe("Pegadaian (Tring!)");
    } finally {
      global.fetch = originalFetch;
    }
  });

  it("handles upstream failure gracefully by providing fallback data", async () => {
    const originalFetch = global.fetch;
    global.fetch = vi.fn().mockRejectedValue(new Error("Network connection error"));

    try {
      const response = await GET();
      const body = await response.json();

      expect(body.success).toBe(true);
      expect(body.isFallback).toBe(true);
      expect(body.data.buyPrice).toBeGreaterThan(0);
      expect(body.data.sellPrice).toBeGreaterThan(0);
      expect(body.data.buyPricePerGram).toBe(body.data.buyPrice * 100);
    } finally {
      global.fetch = originalFetch;
    }
  });
});

