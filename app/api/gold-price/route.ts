import { NextResponse } from "next/server";

interface PegadaianRawItem {
  source: string;
  material: string;
  materialType: string;
  weight: number;
  weightUnit: string;
  sellPrice: number;
  buybackPrice: number;
  currency: string;
  recordedDate: string;
  createdAt?: string;
  urlHomepage?: string;
}

interface PegadaianApiResponse {
  success: boolean;
  data: PegadaianRawItem[];
  pagination?: {
    page: number;
    length: number;
    total: number;
    totalPages: number;
  };
}

export interface GoldPriceData {
  buyPrice: number; // Harga beli di Pegadaian/Tring (per 0.01 gr)
  sellPrice: number; // Harga jual/buyback ke Pegadaian (per 0.01 gr)
  buyPricePerGram: number; // Harga beli per 1 gr
  sellPricePerGram: number; // Harga jual per 1 gr
  spread: number; // Selisih beli - jual per 0.01 gr
  spreadPerGram: number;
  yesterdayBuyPrice: number | null;
  yesterdaySellPrice: number | null;
  diffBuy: number; // Selisih buyPrice vs kemarin
  diffBuyPercent: number; // % perubahan buyPrice vs kemarin
  diffSell: number; // Selisih sellPrice vs kemarin
  diffSellPercent: number; // % perubahan sellPrice vs kemarin
  recordedDate: string;
  updatedAt: string;
  provider: string;
  sourceUrl: string;
}

export const revalidate = 1800; // Cache 30 menit di Next.js

export async function GET() {
  try {
    const endpoint =
      "https://logam-mulia-api.iamutaki.workers.dev/api/prices/pegadaian/history?page=1&length=2";

    const res = await fetch(endpoint, {
      next: { revalidate: 1800 },
      headers: {
        Accept: "application/json",
        "User-Agent": "KashFlow/1.0",
      },
    });

    if (!res.ok) {
      throw new Error(`Upstream API returned status ${res.status}`);
    }

    const json = (await res.json()) as PegadaianApiResponse;

    if (!json.success || !Array.isArray(json.data) || json.data.length === 0) {
      throw new Error("Invalid upstream data format");
    }

    const today = json.data[0];
    const yesterday = json.data.length > 1 ? json.data[1] : null;

    // Pegadaian API:
    // sellPrice = harga jual Pegadaian kepada nasabah = HARGA BELI NASABAH di Tring
    // buybackPrice = harga beli Pegadaian dari nasabah = HARGA JUAL/BUYBACK NASABAH di Tring
    const buyPrice = Number(today.sellPrice || 0);
    const sellPrice = Number(today.buybackPrice || 0);
    const buyPricePerGram = buyPrice * 100;
    const sellPricePerGram = sellPrice * 100;
    const spread = Math.max(0, buyPrice - sellPrice);
    const spreadPerGram = spread * 100;

    let diffBuy = 0;
    let diffBuyPercent = 0;
    let diffSell = 0;
    let diffSellPercent = 0;
    let yesterdayBuyPrice: number | null = null;
    let yesterdaySellPrice: number | null = null;

    if (yesterday) {
      yesterdayBuyPrice = Number(yesterday.sellPrice || 0);
      yesterdaySellPrice = Number(yesterday.buybackPrice || 0);

      if (yesterdayBuyPrice > 0) {
        diffBuy = buyPrice - yesterdayBuyPrice;
        diffBuyPercent = Number(((diffBuy / yesterdayBuyPrice) * 100).toFixed(2));
      }

      if (yesterdaySellPrice > 0) {
        diffSell = sellPrice - yesterdaySellPrice;
        diffSellPercent = Number(((diffSell / yesterdaySellPrice) * 100).toFixed(2));
      }
    }

    const result: GoldPriceData = {
      buyPrice,
      sellPrice,
      buyPricePerGram,
      sellPricePerGram,
      spread,
      spreadPerGram,
      yesterdayBuyPrice,
      yesterdaySellPrice,
      diffBuy,
      diffBuyPercent,
      diffSell,
      diffSellPercent,
      recordedDate: today.recordedDate,
      updatedAt: today.createdAt || new Date().toISOString(),
      provider: "Pegadaian (Tring!)",
      sourceUrl: today.urlHomepage || "https://sahabat.pegadaian.co.id",
    };

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("[Gold Price API Error]:", error);

    // Graceful fallback data jika upstream sedang offline agar UI tetap berfungsi
    const fallbackData: GoldPriceData = {
      buyPrice: 24510,
      sellPrice: 23520,
      buyPricePerGram: 2451000,
      sellPricePerGram: 2352000,
      spread: 990,
      spreadPerGram: 99000,
      yesterdayBuyPrice: 24660,
      yesterdaySellPrice: 23420,
      diffBuy: -150,
      diffBuyPercent: -0.61,
      diffSell: 100,
      diffSellPercent: 0.43,
      recordedDate: new Date().toISOString().split("T")[0],
      updatedAt: new Date().toISOString(),
      provider: "Pegadaian (Tring!)",
      sourceUrl: "https://sahabat.pegadaian.co.id",
    };

    return NextResponse.json({
      success: true,
      data: fallbackData,
      isFallback: true,
    });
  }
}

