"use client";

import { useState, useRef, useEffect } from "react";
import { Calendar, ChevronDown, Check, Clock } from "lucide-react";
import { AvailableMonth } from "@/lib/utils/date-filter";

interface PeriodSelectorProps {
  period: string;
  onChange: (value: string) => void;
  months: AvailableMonth[];
  activeLabel: string;
}

const PRESET_OPTIONS = [
  { value: "this_month", label: "Bulan ini" },
  { value: "last_month", label: "Bulan lalu" },
  { value: "today", label: "Hari ini" },
  { value: "this_week", label: "Minggu ini" },
  { value: "last_week", label: "Minggu lalu" },
  { value: "all_time", label: "Semua waktu" },
];

export function PeriodSelector({
  period,
  onChange,
  months,
  activeLabel,
}: PeriodSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelect = (val: string) => {
    onChange(val);
    setOpen(false);
  };

  return (
    <div className="period-selector-container" ref={containerRef}>
      <button
        type="button"
        className={`period-selector-trigger ${open ? "open" : ""}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        id="overview-period-trigger"
      >
        <span className="period-trigger-icon">
          <Calendar size={15} />
        </span>
        <span className="period-trigger-text">{activeLabel}</span>
        <ChevronDown
          size={14}
          className={`period-trigger-chevron ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          className="period-dropdown-menu"
          role="listbox"
          aria-labelledby="overview-period-trigger"
        >
          <div className="period-menu-section">
            <span className="period-menu-section-title">
              <Clock size={11} /> Periode Cepat
            </span>
            <div className="period-menu-items">
              {PRESET_OPTIONS.map((opt) => {
                const isSelected = period === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`period-menu-item ${isSelected ? "selected" : ""}`}
                    onClick={() => handleSelect(opt.value)}
                  >
                    <span>{opt.label}</span>
                    {isSelected && (
                      <Check size={14} className="period-item-check" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {months.length > 0 && (
            <div className="period-menu-section">
              <span className="period-menu-section-title">
                <Calendar size={11} /> Riwayat Bulanan
              </span>
              <div className="period-menu-items period-menu-scrollable">
                {months.map((m) => {
                  const isSelected = period === m.value;
                  return (
                    <button
                      key={m.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={`period-menu-item ${isSelected ? "selected" : ""}`}
                      onClick={() => handleSelect(m.value)}
                    >
                      <span className="truncate">{m.label}</span>
                      <div className="period-item-right">
                        <span className="period-item-count">{m.count} tx</span>
                        {isSelected && (
                          <Check size={14} className="period-item-check" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

