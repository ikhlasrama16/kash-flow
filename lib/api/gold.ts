import { GoldPriceData } from "@/app/api/gold-price/route";

export interface GoldPriceResponse {
  success: boolean;
  data: GoldPriceData;
  isFallback?: boolean;
}

export async function getGoldPrice(): Promise<GoldPriceData> {
  const res = await fetch("/api/gold-price", {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(`Gagal mengambil data harga emas: ${res.status}`);
  }

  const json = (await res.json()) as GoldPriceResponse;
  if (!json.success || !json.data) {
    throw new Error("Format data harga emas tidak valid");
  }

  return json.data;
}

