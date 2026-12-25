import { describe, expect, it } from "vitest";
import { sampleDocuments, sampleText } from "../utils/textSampler.js";

const longText = (paragraphs: number, label = "P") =>
  Array.from({ length: paragraphs }, (_, i) => `${label}${i} ${"word ".repeat(30).trim()}.`).join("\n\n");

describe("sampleText", () => {
  it("returns short text unchanged", () => {
    expect(sampleText("short", 100)).toBe("short");
  });

  it("covers start, middle and end within the budget", () => {
    const text = longText(1000);
    const sample = sampleText(text, 12000);
    expect(sample.length).toBeLessThanOrEqual(12000);
    expect(sample.length).toBeGreaterThan(9000);
    expect(sample.startsWith("P0 ")).toBe(true);
    expect(sample).toContain("P999 ");
    const seen = [...sample.matchAll(/P(\d+) /g)].map((m) => Number(m[1]));
    expect(seen.some((n) => n > 400 && n < 600)).toBe(true);
    expect(seen).toEqual([...new Set(seen)].sort((a, b) => a - b)); // in order, no overlap
  });

  it("cuts at paragraph boundaries", () => {
    const excerpts = sampleText(longText(1000), 12000).split("\n\n[...]\n\n");
    expect(excerpts.length).toBeGreaterThanOrEqual(3);
    for (const excerpt of excerpts) {
      expect(excerpt).toMatch(/^P\d+ /);
      expect(excerpt.endsWith("word.")).toBe(true);
    }
  });

  it("stays within budget for text without any boundary and for tiny budgets", () => {
    const text = "x".repeat(100000);
    for (const budget of [40000, 5000, 200, 0]) {
      expect(sampleText(text, budget).length).toBeLessThanOrEqual(budget);
    }
  });
});

describe("sampleDocuments", () => {
  it("includes every document and gives unused budget to longer ones", () => {
    const combined = sampleDocuments(
      [
        { title: "Long A", text: longText(1000, "A") },
        { title: "Short", text: "short text" },
        { title: "Long B", text: longText(1000, "B") },
      ],
      20000
    );
    expect(combined.length).toBeLessThanOrEqual(20000);
    expect(combined.length).toBeGreaterThan(15000);
    expect(combined).toContain('=== DOCUMENT: "Short" ===\nshort text');
    for (const marker of ["A0 ", "A999 ", "B0 ", "B999 "]) expect(combined).toContain(marker);
    expect(combined.indexOf("Long A")).toBeLessThan(combined.indexOf("Long B"));
  });

  it("keeps small workspaces whole", () => {
    expect(sampleDocuments([{ title: "A", text: "a" }, { title: "B", text: "b" }])).toBe(
      '=== DOCUMENT: "A" ===\na\n\n=== DOCUMENT: "B" ===\nb'
    );
  });
});
