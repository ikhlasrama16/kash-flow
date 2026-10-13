"use client";

import React, { useState, useMemo } from "react";
import { Transaction } from "@/types/transaction";
import { formatIDR } from "@/lib/utils";
import { getDateRangeForPeriod } from "@/lib/utils/date-filter";
import { TrendingUp, BarChart2 } from "lucide-react";

interface AppleTrendChartProps {
  transactions: Transaction[];
  period: string;
}

export interface TrendBucket {
  key: string;
  shortLabel: string;
  fullLabel: string;
  income: number;
  expense: number;
  txCount: number;
  isFuture?: boolean;
}

export function buildTrendBuckets(
  transactions: Transaction[],
  period: string,
  granularity: "weekly" | "daily"
): TrendBucket[] {
  const { start, end } = getDateRangeForPeriod(period);
  const isMonth = period.includes("month");
  const isWeek = period === "this_week" || period === "last_week" || period === "weekly";
  const isToday = period === "today";
  const now = new Date();
  const isCurrentMonth = start.getFullYear() === now.getFullYear() && start.getMonth() === now.getMonth();
  const currentDay = now.getDate();

  // Filter out reconciliations and transactions outside range
  const validTx = transactions.filter((tx) => {
    if (tx.source === "reconcile") return false;
    const t = new Date(tx.occurred_at).getTime();
    return t >= start.getTime() && t <= end.getTime();
  });

  if (isToday) {
    const currentHour = now.getHours();
    const slots = [
      { label: "00:00", full: "Pukul 00:00 – 04:00", h1: 0, h2: 4 },
      { label: "04:00", full: "Pukul 04:00 – 08:00", h1: 4, h2: 8 },
      { label: "08:00", full: "Pukul 08:00 – 12:00", h1: 8, h2: 12 },
      { label: "12:00", full: "Pukul 12:00 – 16:00", h1: 12, h2: 16 },
      { label: "16:00", full: "Pukul 16:00 – 20:00", h1: 16, h2: 20 },
      { label: "20:00", full: "Pukul 20:00 – 24:00", h1: 20, h2: 24 },
    ];
    return slots.map((s) => {
      let inc = 0;
      let exp = 0;
      let count = 0;
      for (const tx of validTx) {
        const h = new Date(tx.occurred_at).getHours();
        if (h >= s.h1 && h < s.h2) {
          count++;
          if (tx.type === "income") inc += Number(tx.amount) || 0;
          if (tx.type === "expense") exp += Number(tx.amount) || 0;
        }
      }
      return {
        key: s.label,
        shortLabel: s.label,
        fullLabel: s.full,
        income: inc,
        expense: exp,
        txCount: count,
        isFuture: s.h1 > currentHour,
      };
    });
  }

  if (isWeek) {
    const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
    const DAY_NAMES_FULL = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const buckets: TrendBucket[] = [];
    const cur = new Date(start);

    for (let i = 0; i < 7; i++) {
      const dStart = new Date(cur);
      dStart.setHours(0, 0, 0, 0);
      const dEnd = new Date(cur);
      dEnd.setHours(23, 59, 59, 999);

      let inc = 0;
      let exp = 0;
      let count = 0;

      for (const tx of validTx) {
        const t = new Date(tx.occurred_at).getTime();
        if (t >= dStart.getTime() && t <= dEnd.getTime()) {
          count++;
          if (tx.type === "income") inc += Number(tx.amount) || 0;
          if (tx.type === "expense") exp += Number(tx.amount) || 0;
        }
      }

      const dayIdx = cur.getDay();
      const isFuture = period === "this_week" && cur.getTime() > now.getTime();

      buckets.push({
        key: `${cur.getDate()}-${cur.getMonth()}`,
        shortLabel: DAY_NAMES[dayIdx],
        fullLabel: `${DAY_NAMES_FULL[dayIdx]}, ${cur.getDate()} ${cur.toLocaleDateString("id-ID", { month: "short" })}`,
        income: inc,
        expense: exp,
        txCount: count,
        isFuture,
      });

      cur.setDate(cur.getDate() + 1);
    }
    return buckets;
  }

  // Monthly
  if (isMonth) {
    if (granularity === "weekly") {
      // 5 weekly buckets (M1..M5)
      const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
      const monthShort = start.toLocaleDateString("id-ID", { month: "short" });
      const weekRanges = [
        { start: 1, end: 7, label: "M1", full: `1–7 ${monthShort}` },
        { start: 8, end: 14, label: "M2", full: `8–14 ${monthShort}` },
        { start: 15, end: 21, label: "M3", full: `15–21 ${monthShort}` },
        { start: 22, end: 28, label: "M4", full: `22–28 ${monthShort}` },
        { start: 29, end: daysInMonth, label: "M5", full: `29–${daysInMonth} ${monthShort}` },
      ];

      return weekRanges.map((w) => {
        let inc = 0;
        let exp = 0;
        let count = 0;

        for (const tx of validTx) {
          const d = new Date(tx.occurred_at);
          if (d.getFullYear() === start.getFullYear() && d.getMonth() === start.getMonth()) {
            const dateNum = d.getDate();
            if (dateNum >= w.start && dateNum <= w.end) {
              count++;
              if (tx.type === "income") inc += Number(tx.amount) || 0;
              if (tx.type === "expense") exp += Number(tx.amount) || 0;
            }
          }
        }

        const isFuture = isCurrentMonth && w.start > currentDay;

        return {
          key: w.label,
          shortLabel: w.label,
          fullLabel: `Minggu ${w.label.slice(1)} (${w.full})`,
          income: inc,
          expense: exp,
          txCount: count,
          isFuture,
        };
      });
    }

    // Daily breakdown
    const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
    const buckets: TrendBucket[] = [];
    const monthShort = start.toLocaleDateString("id-ID", { month: "short" });

    for (let d = 1; d <= daysInMonth; d++) {
      let inc = 0;
      let exp = 0;
      let count = 0;

      for (const tx of validTx) {
        const dateObj = new Date(tx.occurred_at);
        if (
          dateObj.getFullYear() === start.getFullYear() &&
          dateObj.getMonth() === start.getMonth() &&
          dateObj.getDate() === d
        ) {
          count++;
          if (tx.type === "income") inc += Number(tx.amount) || 0;
          if (tx.type === "expense") exp += Number(tx.amount) || 0;
        }
      }

      const isKeyDate = d === 1 || d === 5 || d === 10 || d === 15 || d === 20 || d === 25 || d === daysInMonth;
      const isFuture = isCurrentMonth && d > currentDay;

      buckets.push({
        key: `d-${d}`,
        shortLabel: isKeyDate ? String(d) : "",
        fullLabel: `Tgl ${d} ${monthShort}`,
        income: inc,
        expense: exp,
        txCount: count,
        isFuture,
      });
    }

    return buckets;
  }

  // Fallback for all_time or other periods: group by month
  const monthMap = new Map<string, TrendBucket>();
  for (const tx of validTx) {
    const d = new Date(tx.occurred_at);
    const mKey = `${d.getFullYear()}-${d.getMonth()}`;
    const mLabel = d.toLocaleDateString("id-ID", { month: "short" });
    const full = d.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
    const ex = monthMap.get(mKey) || {
      key: mKey,
      shortLabel: mLabel,
      fullLabel: full,
      income: 0,
      expense: 0,
      txCount: 0,
    };
    ex.txCount++;
    if (tx.type === "income") ex.income += Number(tx.amount) || 0;
    if (tx.type === "expense") ex.expense += Number(tx.amount) || 0;
    monthMap.set(mKey, ex);
  }

  return Array.from(monthMap.values()).slice(-6);
}

// Generate smooth cubic Bézier spline
function getCurvedPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  if (pts.length === 2) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)}`;

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i === 0 ? i : i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;

    const cp1x = p1.x + (p2.x - p0.x) * 0.2;
    const cp1y = p1.y + (p2.y - p0.y) * 0.2;
    const cp2x = p2.x - (p3.x - p1.x) * 0.2;
    const cp2y = p2.y - (p3.y - p1.y) * 0.2;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function getAreaPath(pts: { x: number; y: number }[], baseY: number): string {
  if (pts.length < 2) return "";
  const curve = getCurvedPath(pts);
  const firstX = pts[0].x.toFixed(1);
  const lastX = pts[pts.length - 1].x.toFixed(1);
  return `${curve} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
}

export function AppleTrendChart({ transactions, period }: AppleTrendChartProps) {
  const isMonth = period.includes("month");
  const [chartStyle, setChartStyle] = useState<"area" | "bar">("area");
  const [granularity, setGranularity] = useState<"weekly" | "daily">("weekly");
  const [hovered, setHovered] = useState<TrendBucket | null>(null);

  const buckets = useMemo(() => {
    return buildTrendBuckets(transactions, period, granularity);
  }, [transactions, period, granularity]);

  const maxScale = useMemo(() => {
    let max = 1;
    for (const b of buckets) {
      if (b.expense > max) max = b.expense;
      if (b.income > max) max = b.income;
    }
    return max;
  }, [buckets]);

  const activeItem = hovered || null;

  // Determine peak expense item
  const peakExpense = useMemo(() => {
    if (buckets.length === 0) return null;
    let peak = buckets[0];
    for (const b of buckets) {
      if (b.expense > peak.expense) peak = b;
    }
    return peak.expense > 0 ? peak : null;
  }, [buckets]);

  // Dimensions for SVG
  const width = 640;
  const height = 180;
  const baseY = 150;
  const topY = 22;
  const usableHeight = baseY - topY;
  const padX = buckets.length > 10 ? 20 : 36;
  const graphWidth = width - padX * 2;

  const pointsIncome = useMemo(() => {
    return buckets.map((b, i) => ({
      x: padX + (buckets.length > 1 ? i * (graphWidth / (buckets.length - 1)) : graphWidth / 2),
      y: baseY - (b.income / maxScale) * usableHeight,
      bucket: b,
    }));
  }, [buckets, maxScale, padX, graphWidth, baseY, usableHeight]);

  const pointsExpense = useMemo(() => {
    return buckets.map((b, i) => ({
      x: padX + (buckets.length > 1 ? i * (graphWidth / (buckets.length - 1)) : graphWidth / 2),
      y: baseY - (b.expense / maxScale) * usableHeight,
      bucket: b,
    }));
  }, [buckets, maxScale, padX, graphWidth, baseY, usableHeight]);

  const incomeArea = useMemo(() => getAreaPath(pointsIncome, baseY), [pointsIncome, baseY]);
  const expenseArea = useMemo(() => getAreaPath(pointsExpense, baseY), [pointsExpense, baseY]);
  const incomeCurve = useMemo(() => getCurvedPath(pointsIncome), [pointsIncome]);
  const expenseCurve = useMemo(() => getCurvedPath(pointsExpense), [pointsExpense]);

  // Active hover coordinates
  const activeIndex = activeItem ? buckets.findIndex((b) => b.key === activeItem.key) : -1;
  const activeX = activeIndex >= 0 ? pointsIncome[activeIndex]?.x : null;

  return (
    <div className="apple-chart-container">
      {/* 1. Top control bar & dynamic inspection header */}
      <div className="trend-inspection-header">
        <div className="flex items-center gap-2">
          <span className="inspection-title">
            {activeItem ? activeItem.fullLabel : "Tren Arus Kas"}
          </span>
          {activeItem?.isFuture && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--app-icon)] text-[var(--app-muted)] font-medium">
              Akan datang
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Chart style toggle (Kurva Area vs Batang Kapsul) */}
          <div className="granularity-toggle">
            <button
              type="button"
              className={chartStyle === "area" ? "active" : ""}
              onClick={() => setChartStyle("area")}
              title="Grafik Kurva Area"
            >
              <TrendingUp size={11} className="inline mr-1" />
              Kurva
            </button>
            <button
              type="button"
              className={chartStyle === "bar" ? "active" : ""}
              onClick={() => setChartStyle("bar")}
              title="Diagram Batang Kapsul"
            >
              <BarChart2 size={11} className="inline mr-1" />
              Batang
            </button>
          </div>

          {/* Granularity toggle (Minggu vs Hari) */}
          {isMonth && (
            <div className="granularity-toggle">
              <button
                type="button"
                className={granularity === "weekly" ? "active" : ""}
                onClick={() => setGranularity("weekly")}
              >
                Minggu
              </button>
              <button
                type="button"
                className={granularity === "daily" ? "active" : ""}
                onClick={() => setGranularity("daily")}
              >
                Hari
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2. Dynamic Inspection / Peak Highlights */}
      <div className="flex items-center justify-between text-xs px-0.5 min-h-[22px]">
        {activeItem ? (
          <div className="flex items-center gap-3 font-medium">
            <span className="text-[var(--app-blue)]">
              Masuk: +{formatIDR(activeItem.income)}
            </span>
            <span className="text-[var(--app-expense)]">
              Keluar: -{formatIDR(activeItem.expense)}
            </span>
            <span className="text-[var(--app-muted)]">
              ({activeItem.txCount} transaksi)
            </span>
          </div>
        ) : peakExpense ? (
          <div className="flex items-center gap-2 text-[var(--app-muted)]">
            <span>
              Puncak keluar:{" "}
              <strong className="text-[var(--app-expense)] font-semibold">
                {peakExpense.shortLabel}
              </strong>{" "}
              ({formatIDR(peakExpense.expense)})
            </span>
          </div>
        ) : (
          <span className="text-[var(--app-muted)] text-[11px]">
            Arahkan kursor ke grafik untuk memeriksa detail periode
          </span>
        )}
      </div>

      {/* 3. The Graphic: Area Spline or Capsule Bars */}
      {chartStyle === "area" ? (
        <div className="cashflow-line-chart relative" role="img" aria-label="Grafik tren visual keuangan">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="appleIncomeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--app-blue)" stopOpacity="0.32" />
                <stop offset="60%" stopColor="var(--app-blue)" stopOpacity="0.08" />
                <stop offset="100%" stopColor="var(--app-blue)" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="appleExpenseGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--app-expense)" stopOpacity="0.28" />
                <stop offset="60%" stopColor="var(--app-expense)" stopOpacity="0.06" />
                <stop offset="100%" stopColor="var(--app-expense)" stopOpacity="0.0" />
              </linearGradient>
              <filter id="appleLineGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodOpacity="0.2" />
              </filter>
            </defs>

            {/* Horizontal Grid lines */}
            {[0, 1, 2, 3].map((line) => {
              const y = topY + line * (usableHeight / 3);
              return (
                <line
                  key={line}
                  x1={padX}
                  x2={width - padX}
                  y1={y}
                  y2={y}
                  stroke="var(--app-line)"
                  strokeWidth="1"
                  strokeDasharray="3 6"
                />
              );
            })}

            {/* Baseline */}
            <line
              x1={padX}
              x2={width - padX}
              y1={baseY}
              y2={baseY}
              stroke="var(--app-line)"
              strokeWidth="1.2"
            />

            {/* Area Gradients */}
            {incomeArea && (
              <path d={incomeArea} fill="url(#appleIncomeGrad)" className="transition-all duration-300" />
            )}
            {expenseArea && (
              <path d={expenseArea} fill="url(#appleExpenseGrad)" className="transition-all duration-300" />
            )}

            {/* Smooth Spline Curves */}
            {incomeCurve && (
              <path
                d={incomeCurve}
                fill="none"
                stroke="var(--app-blue)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#appleLineGlow)"
              />
            )}
            {expenseCurve && (
              <path
                d={expenseCurve}
                fill="none"
                stroke="var(--app-expense)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#appleLineGlow)"
              />
            )}

            {/* Vertical hover scrubber line */}
            {activeX !== null && (
              <line
                x1={activeX}
                x2={activeX}
                y1={topY}
                y2={baseY}
                stroke="var(--foreground)"
                strokeWidth="1.5"
                strokeDasharray="3 3"
                opacity="0.6"
              />
            )}

            {/* Interactive Points */}
            {buckets.map((b, i) => {
              const ptInc = pointsIncome[i];
              const ptExp = pointsExpense[i];
              const isActive = activeItem?.key === b.key;

              return (
                <g
                  key={b.key}
                  className="cursor-pointer"
                  onMouseEnter={() => setHovered(b)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => setHovered(b)}
                >
                  {/* Invisible wide hit area for easy hover */}
                  <rect
                    x={ptInc.x - 18}
                    y={topY}
                    width={36}
                    height={height - topY}
                    fill="transparent"
                  />

                  {/* Income point */}
                  <circle
                    cx={ptInc.x}
                    cy={ptInc.y}
                    r={isActive ? 6 : b.income > 0 ? 3.5 : 2}
                    fill="var(--app-surface)"
                    stroke="var(--app-blue)"
                    strokeWidth={isActive ? 3 : 2}
                    className="transition-all duration-150"
                  />

                  {/* Expense point */}
                  <circle
                    cx={ptExp.x}
                    cy={ptExp.y}
                    r={isActive ? 6 : b.expense > 0 ? 3.5 : 2}
                    fill="var(--app-surface)"
                    stroke="var(--app-expense)"
                    strokeWidth={isActive ? 3 : 2}
                    className="transition-all duration-150"
                  />
                </g>
              );
            })}
          </svg>

          {/* X-axis labels */}
          <div className="cashflow-line-labels mt-2">
            {buckets.map((b) => (
              <span
                key={b.key}
                className={`transition-colors text-[10px] ${
                  activeItem?.key === b.key
                    ? "font-bold text-[var(--foreground)]"
                    : b.isFuture
                    ? "text-[var(--app-muted)]/50"
                    : "text-[var(--app-muted)]"
                }`}
              >
                {b.shortLabel}
              </span>
            ))}
          </div>
        </div>
      ) : (
        /* Capsule Bars (Apple Health style) */
        <div className="pt-2 pb-1">
          <div className="apple-bars-row">
            {buckets.map((b) => {
              const isActive = activeItem?.key === b.key;
              const incPct = maxScale > 0 ? Math.min(100, Math.max(b.income > 0 ? 6 : 0, (b.income / maxScale) * 100)) : 0;
              const expPct = maxScale > 0 ? Math.min(100, Math.max(b.expense > 0 ? 6 : 0, (b.expense / maxScale) * 100)) : 0;

              return (
                <div
                  key={b.key}
                  className={`apple-bar-slot ${isActive ? "active" : ""} ${b.isFuture ? "opacity-45" : ""}`}
                  onMouseEnter={() => setHovered(b)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => setHovered(b)}
                >
                  <div className="apple-bar-track-wrap">
                    {/* Income pill capsule */}
                    <div className="apple-bar-ghost">
                      <div
                        className="apple-bar-fill income"
                        style={{ height: `${incPct}%` }}
                      />
                    </div>
                    {/* Expense pill capsule */}
                    <div className="apple-bar-ghost">
                      <div
                        className="apple-bar-fill expense"
                        style={{ height: `${expPct}%` }}
                      />
                    </div>
                  </div>
                  <span className="apple-bar-label">{b.shortLabel}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Legend Indicators */}
      <div className="apple-chart-legend">
        <div className="legend-item">
          <span className="legend-dot income" />
          <span>Pemasukan</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot expense" />
          <span>Pengeluaran</span>
        </div>
      </div>
    </div>
  );
}
