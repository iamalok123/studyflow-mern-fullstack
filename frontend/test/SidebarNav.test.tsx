import { describe, expect, it, vi } from "vitest";
import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { TooltipProvider } from "../src/components/ui/tooltip";
import SidebarNav from "../src/components/layout/SidebarNav";

vi.mock("../src/services/progressService", () => ({
  default: { getDashboardData: vi.fn().mockResolvedValue({ data: { overview: { dueFlashcards: 0 } } }) },
}));

const renderAt = (path: string, collapsed: boolean) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <TooltipProvider>
        <SidebarNav collapsed={collapsed} />
      </TooltipProvider>
    </MemoryRouter>
  );

describe("SidebarNav", () => {
  it.each([false, true])("styles the current page's link as active (collapsed: %s)", (collapsed) => {
    renderAt("/documents", collapsed);
    const link = screen.getByRole("link", { name: "Documents" });
    expect(link.className).toContain("text-white");
    expect(link.className).not.toContain("=>");
    expect(screen.getByRole("link", { name: "Quizzes" }).className).not.toContain("text-white");
  });
});
