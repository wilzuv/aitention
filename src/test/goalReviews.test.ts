import { describe, expect, it, vi } from "vitest";
// Vite loads the Deno module at test runtime without including its remote
// type-only dependencies in the browser TypeScript project.
const path = "../../supabase/functions/mcp/writeTools.ts";
const { WRITE_HANDLERS, WRITE_TOOLS } = import.meta.glob<{
  WRITE_TOOLS: { name: string }[];
  WRITE_HANDLERS: Record<string, (client: unknown, params: Record<string, unknown>) => Promise<unknown>>;
}>("../../supabase/functions/mcp/writeTools.ts", { eager: true })[path];

describe("goal review MCP action", () => {
  it("registers the action and inserts a review rather than a note", async () => {
    const row = { goal_id: "goal-id", kind: "review", note: "Evidence reviewed", logged_at: "2026-12-20T07:09:50Z" };
    const insert = vi.fn(() => ({ select: () => ({ single: async () => ({ data: row, error: null }) }) }));
    const from = vi.fn(() => ({ insert }));
    expect(WRITE_TOOLS.some((tool) => tool.name === "aitention_review_goal")).toBe(true);
    const client = { from };
    const result = await WRITE_HANDLERS.aitention_review_goal(client, { goal_id: row.goal_id, note: " Evidence reviewed ", logged_at: row.logged_at });
    expect(from).toHaveBeenCalledWith("goal_logs");
    expect(insert).toHaveBeenCalledWith(row);
    expect(result).toEqual({ log: row });
  });
});
