"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Coins,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { getGoldPrice } from "@/lib/api/gold";
import { formatIDR } from "@/lib/utils";

export function PegadaianGoldWidget() {
  const [unit, setUnit] = useState<"0.01" | "1">("0.01");

  const goldQuery = useQuery({
    queryKey: ["gold-price"],
    queryFn: getGoldPrice,
    staleTime: 1000 * 60 * 15, // 15 menit
  });

  const { data, isPending, isError, refetch, isFetching } = goldQuery;

  if (isPending) {
    return (
      <div
        className="gold-widget surface skeleton-card"
        aria-label="Memuat harga emas"
      >
        <div className="gold-widget-header">
          <div className="gold-header-left">
            <div className="skeleton-circle" />
            <div className="skeleton-lines">
              <div className="skeleton-line w-28" />
              <div className="skeleton-line w-20" />
            </div>
          </div>
        </div>
        <div className="gold-widget-body">
          <div className="skeleton-metric" />
          <div className="skeleton-metric" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="gold-widget surface gold-widget-error">
        <div className="gold-widget-header">
          <div className="gold-header-left">
            <span className="gold-icon-badge">
              <Coins size={16} />
            </span>
            <div>
              <p className="gold-widget-title">Harga Emas Pegadaian</p>
              <p className="gold-widget-sub">Gagal memuat harga terbaru</p>
            </div>
          </div>
          <button
            type="button"
            className="icon-button mini"
            onClick={() => refetch()}
            aria-label="Coba lagi"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>
    );
  }

  const isPerGram = unit === "1";
  const currentBuy = isPerGram ? data.buyPricePerGram : data.buyPrice;
  const currentSell = isPerGram ? data.sellPricePerGram : data.sellPrice;
  const spreadValue = isPerGram ? data.spreadPerGram : data.spread;

  const diffBuyVal = isPerGram ? data.diffBuy * 100 : data.diffBuy;
  const diffSellVal = isPerGram ? data.diffSell * 100 : data.diffSell;

  const dateFormatted = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(data.recordedDate));

  return (
    <article
      className="gold-widget surface"
      aria-label="Harga Emas Pegadaian Tring"
    >
      <header className="gold-widget-header">
        <div className="gold-header-left">
          <span className="gold-icon-badge" aria-hidden="true">
            <Coins size={16} />
          </span>
          <div>
            <div className="gold-title-row">
              <h3 className="gold-widget-title">Emas Tring! Pegadaian</h3>
              <span className="gold-live-badge">Tabungan Emas</span>
            </div>
            <p className="gold-widget-sub">
              Diperbarui: {dateFormatted}
            </p>
          </div>
        </div>

        <div className="gold-header-right">
          <div
            className="unit-toggle"
            role="group"
            aria-label="Satuan berat emas"
          >
            <button
              type="button"
              className={!isPerGram ? "active" : ""}
              onClick={() => setUnit("0.01")}
              title="Harga per 0.01 gram (Tring nominal)"
            >
              0.01g
            </button>
            <button
              type="button"
              className={isPerGram ? "active" : ""}
              onClick={() => setUnit("1")}
              title="Harga per 1 gram"
            >
              1g
            </button>
          </div>
          <button
            type="button"
            className="icon-button mini refresh-btn"
            onClick={() => refetch()}
            disabled={isFetching}
            aria-label="Segarkan harga emas"
            title="Segarkan harga emas"
          >
            <RefreshCw
              size={13}
              className={isFetching ? "animate-spin" : ""}
            />
          </button>
        </div>
      </header>

      <div className="gold-metrics-grid">
        <div className="gold-metric-box">
          <div className="gold-metric-label-row">
            <span className="gold-metric-label">Harga Beli</span>
            <span className="gold-metric-hint">
              {isPerGram ? "per 1 gr" : "per 0.01 gr"}
            </span>
          </div>
          <p className="gold-metric-value tabular-nums">
            {formatIDR(currentBuy)}
          </p>
          {data.yesterdayBuyPrice !== null && (
            <div
              className={`gold-change-pill ${
                diffBuyVal > 0
                  ? "trend-up"
                  : diffBuyVal < 0
                  ? "trend-down"
                  : "trend-neutral"
              }`}
            >
              {diffBuyVal > 0 ? (
                <TrendingUp size={11} />
              ) : diffBuyVal < 0 ? (
                <TrendingDown size={11} />
              ) : null}
              <span>
                {diffBuyVal > 0 ? "+" : ""}
                {formatIDR(diffBuyVal)} ({data.diffBuyPercent > 0 ? "+" : ""}
                {data.diffBuyPercent}%)
              </span>
            </div>
          )}
        </div>

        <div className="gold-metric-box">
          <div className="gold-metric-label-row">
            <span className="gold-metric-label">Harga Jual (Buyback)</span>
            <span className="gold-metric-hint">
              {isPerGram ? "per 1 gr" : "per 0.01 gr"}
            </span>
          </div>
          <p className="gold-metric-value tabular-nums">
            {formatIDR(currentSell)}
          </p>
          {data.yesterdaySellPrice !== null && (
            <div
              className={`gold-change-pill ${
                diffSellVal > 0
                  ? "trend-up"
                  : diffSellVal < 0
                  ? "trend-down"
                  : "trend-neutral"
              }`}
            >
              {diffSellVal > 0 ? (
                <TrendingUp size={11} />
              ) : diffSellVal < 0 ? (
                <TrendingDown size={11} />
              ) : null}
              <span>
                {diffSellVal > 0 ? "+" : ""}
                {formatIDR(diffSellVal)} ({data.diffSellPercent > 0 ? "+" : ""}
                {data.diffSellPercent}%)
              </span>
            </div>
          )}
        </div>
      </div>

      <footer className="gold-widget-footer">
        <div className="gold-spread-info">
          <span>Spread: </span>
          <strong className="tabular-nums">{formatIDR(spreadValue)}</strong>
          <span className="gold-spread-unit">
            {isPerGram ? "/gr" : "/0.01g"}
          </span>
        </div>
        <a
          href={data.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="gold-source-link"
          title="Buka Sahabat Pegadaian"
        >
          <span>Sahabat Pegadaian</span>
          <ExternalLink size={11} />
        </a>
      </footer>
    </article>
  );
}

