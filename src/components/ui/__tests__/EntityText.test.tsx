import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { EntityText } from "../EntityText";
import { TooltipProvider } from "../tooltip";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

describe("EntityText", () => {
  it("links a resolved decision by title and leaves a missing reference readable", () => {
    const id = "b1ce0578-1db2-44a5-9453-a10bbdccb442";
    const missing = "87654321-1234-1234-1234-1234567890ab";
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
    client.setQueryData(["decisions", "reference", id], { title: "Release in stages" });
    client.setQueryData(["decisions", "reference", missing], null);

    const { container } = render(
      <QueryClientProvider client={client}>
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <TooltipProvider>
            <p>See <EntityText text={`decision ${id.toUpperCase()}. Missing decision: ${missing}.`} /></p>
          </TooltipProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByRole("link", { name: "decision: Release in stages" }))
      .toHaveAttribute("href", `/decisions?open=${id}`);
    expect(container.querySelector("p")).toHaveTextContent(`. Missing decision: ${missing}.`);
    expect(screen.getAllByRole("link")).toHaveLength(1);
    client.clear();
  });
});
