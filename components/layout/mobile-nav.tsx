"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { navigation } from "./navigation";

const dockItems = navigation.filter((item) =>
  ["/dashboard", "/transactions", "/accounts", "/analytics"].includes(item.href)
);

export function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const navRef = useRef<HTMLElement>(null);
  const [pressedIndex, setPressedIndex] = useState<number | null>(null);
  const pressedIndexRef = useRef<number | null>(null);
  const isTouchActiveRef = useRef<boolean>(false);
  const touchStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const hasMovedRef = useRef<boolean>(false);

  // Sync ref with state and trigger light haptic feedback on tab change
  const updatePressedIndex = useCallback((index: number | null) => {
    if (pressedIndexRef.current !== index) {
      if (
        index !== null &&
        typeof navigator !== "undefined" &&
        "vibrate" in navigator
      ) {
        try {
          navigator.vibrate(8);
        } catch {
          // ignore
        }
      }
      pressedIndexRef.current = index;
      setPressedIndex(index);
    }
  }, []);

  const getIndexFromTouch = useCallback(
    (clientX: number, clientY: number): number | null => {
      const nav = navRef.current;
      if (!nav) return null;
      const rect = nav.getBoundingClientRect();

      // Check bounds with vertical tolerance (up to 55px above dock, 40px below)
      const horizontalTolerance = 30;
      const verticalTolerance = 55;
      if (
        clientX < rect.left - horizontalTolerance ||
        clientX > rect.right + horizontalTolerance ||
        clientY < rect.top - verticalTolerance ||
        clientY > rect.bottom + 40
      ) {
        return null;
      }

      // Calculate slot index based on touch clientX
      const padding = 6;
      const usableWidth = rect.width - padding * 2;
      if (usableWidth <= 0) return null;

      const relativeX = clientX - (rect.left + padding);
      const itemWidth = usableWidth / dockItems.length;
      const index = Math.floor(relativeX / itemWidth);
      return Math.max(0, Math.min(dockItems.length - 1, index));
    },
    []
  );

  // Native non-passive touch listeners for 100% responsive hold-and-slide on iOS PWA
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      isTouchActiveRef.current = true;
      hasMovedRef.current = false;
      touchStartPosRef.current = { x: touch.clientX, y: touch.clientY };

      const index = getIndexFromTouch(touch.clientX, touch.clientY);
      updatePressedIndex(index);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isTouchActiveRef.current) return;
      const touch = e.touches[0];
      if (!touch) return;

      if (touchStartPosRef.current) {
        const dx = Math.abs(touch.clientX - touchStartPosRef.current.x);
        const dy = Math.abs(touch.clientY - touchStartPosRef.current.y);
        if (dx > 5 || dy > 5) {
          hasMovedRef.current = true;
        }
      }

      // Prevent page scrolling while sliding across the dock
      if (e.cancelable) {
        e.preventDefault();
      }

      const index = getIndexFromTouch(touch.clientX, touch.clientY);
      updatePressedIndex(index);
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!isTouchActiveRef.current) return;
      isTouchActiveRef.current = false;

      const finalIndex = pressedIndexRef.current;
      if (finalIndex !== null) {
        const target = dockItems[finalIndex];
        if (target) {
          // If user performed hold-and-slide gesture, navigate directly
          if (hasMovedRef.current) {
            if (e.cancelable) e.preventDefault();
            if (!pathname.startsWith(target.href)) {
              router.push(target.href);
            }
          }
        }
      }

      updatePressedIndex(null);
      touchStartPosRef.current = null;
      hasMovedRef.current = false;
    };

    const handleTouchCancel = () => {
      isTouchActiveRef.current = false;
      updatePressedIndex(null);
      touchStartPosRef.current = null;
      hasMovedRef.current = false;
    };

    nav.addEventListener("touchstart", handleTouchStart, { passive: true });
    nav.addEventListener("touchmove", handleTouchMove, { passive: false });
    nav.addEventListener("touchend", handleTouchEnd, { passive: false });
    nav.addEventListener("touchcancel", handleTouchCancel, { passive: true });

    return () => {
      nav.removeEventListener("touchstart", handleTouchStart);
      nav.removeEventListener("touchmove", handleTouchMove);
      nav.removeEventListener("touchend", handleTouchEnd);
      nav.removeEventListener("touchcancel", handleTouchCancel);
    };
  }, [getIndexFromTouch, updatePressedIndex, pathname, router]);

  // Desktop mouse drag support
  const handleMouseDown = (index: number) => {
    updatePressedIndex(index);
  };

  const handleMouseEnter = (index: number, e: React.MouseEvent) => {
    if (e.buttons === 1) {
      updatePressedIndex(index);
    }
  };

  const handleMouseUp = () => {
    if (pressedIndexRef.current !== null) {
      const target = dockItems[pressedIndexRef.current];
      if (target && !pathname.startsWith(target.href)) {
        router.push(target.href);
      }
    }
    updatePressedIndex(null);
  };

  return (
    <nav
      ref={navRef}
      className="mobile-dock"
      aria-label="Navigasi bawah"
      onMouseLeave={handleMouseUp}
      onMouseUp={handleMouseUp}
    >
      {/* Dynamic Sliding Liquid Glass Capsule */}
      <div
        className="dock-slider-pill"
        style={{
          transform:
            pressedIndex !== null
              ? `translateX(${pressedIndex * 100}%) scale(0.96) translateZ(0)`
              : "scale(0.85) translateZ(0)",
          opacity: pressedIndex !== null ? 1 : 0,
        }}
        aria-hidden="true"
      >
        <span className="dock-glass-capsule" />
      </div>

      {dockItems.map(({ name, href, icon: Icon }, index) => {
        const isActive = pathname.startsWith(href);
        const isPressed = pressedIndex === index;

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            data-pressed={isPressed ? "true" : undefined}
            className={`mobile-dock-item ${isPressed ? "is-pressed" : ""}`}
            onMouseDown={() => handleMouseDown(index)}
            onMouseEnter={(e) => handleMouseEnter(index, e)}
          >
            <Icon className="dock-icon" aria-hidden="true" />
            <span className="dock-label">{name}</span>
          </Link>
        );
      })}
    </nav>
  );
}

