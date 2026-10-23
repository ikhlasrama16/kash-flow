"use client";
import { useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation } from "./navigation";

export function MobileNav() {
  const pathname = usePathname();
  const [pressedHref, setPressedHref] = useState<string | null>(null);

  const handleTouchStart = useCallback((href: string) => {
    setPressedHref(href);
  }, []);

  const handleTouchEnd = useCallback(() => {
    setPressedHref(null);
  }, []);

  return (
    <nav className="mobile-dock" aria-label="Navigasi bawah">
      {navigation
        .filter((item) =>
          ["/dashboard", "/transactions", "/accounts", "/analytics"].includes(
            item.href,
          ),
        )
        .map(({ name, href, icon: Icon }) => {
          const isActive = pathname.startsWith(href);
          const isPressed = pressedHref === href;

          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              data-pressed={isPressed ? "true" : undefined}
              className={`mobile-dock-item ${isPressed ? "is-pressed" : ""}`}
              onTouchStart={() => handleTouchStart(href)}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={handleTouchEnd}
              onMouseDown={() => setPressedHref(href)}
              onMouseUp={() => setPressedHref(null)}
              onMouseLeave={() => setPressedHref(null)}
            >
              <span className="dock-glass-capsule" aria-hidden="true" />
              <Icon className="dock-icon" aria-hidden="true" />
              <span className="dock-label">{name}</span>
            </Link>
          );
        })}
    </nav>
  );
}

