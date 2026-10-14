import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import manifest from "../app/manifest";

describe("PWA Configuration and Assets", () => {
  it("generates a valid Next.js web manifest with standalone display", () => {
    const data = manifest();
    expect(data.name).toBe("KashFlow — Keuangan Pribadi");
    expect(data.short_name).toBe("KashFlow");
    expect(data.display).toBe("standalone");
    expect(data.start_url).toBe("/dashboard");
    expect(data.icons).toBeDefined();
    expect(data.icons?.length).toBeGreaterThan(0);

    const has192 = data.icons?.some((icon) => icon.sizes === "192x192");
    const has512 = data.icons?.some((icon) => icon.sizes === "512x512");
    expect(has192).toBe(true);
    expect(has512).toBe(true);
  });

  it("provides valid public/manifest.json matching requirements", () => {
    const manifestPath = path.resolve(process.cwd(), "public/manifest.json");
    expect(fs.existsSync(manifestPath)).toBe(true);

    const raw = fs.readFileSync(manifestPath, "utf-8");
    const json = JSON.parse(raw);
    expect(json.short_name).toBe("KashFlow");
    expect(json.display).toBe("standalone");
    expect(Array.isArray(json.icons)).toBe(true);
  });

  it("verifies all required iOS and PWA icon files exist on disk", () => {
    const icons = [
      "public/icons/apple-touch-icon.png",
      "public/icons/icon-192x192.png",
      "public/icons/icon-512x512.png",
      "public/icons/icon-maskable-512x512.png",
      "public/icons/icon.svg",
      "public/apple-touch-icon.png",
      "public/sw.js",
    ];

    for (const relPath of icons) {
      const fullPath = path.resolve(process.cwd(), relPath);
      expect(fs.existsSync(fullPath), `Expected ${relPath} to exist`).toBe(true);
      const stat = fs.statSync(fullPath);
      expect(stat.size, `Expected ${relPath} to be non-empty`).toBeGreaterThan(0);
    }
  });
});
