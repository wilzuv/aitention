import type { SupabaseClient } from "@supabase/supabase-js";
import { entityTables, type EntityKind } from "@/lib/entityReferences";

const fields = {
  decision: ["title", "rationale", "context", "status"],
  goal: ["title", "notes", null, "status"],
  project: ["name", "description", null, "status"],
  foundation: ["title", "description", null, null],
  hypothesis: ["statement", "basis", null, null],
  prediction: ["prediction", "reasoning", "resolution", "outcome"],
  experiment: ["title", "conclusion", "protocol", "status"],
} as const;

export interface EntityPreview {
  title: string;
  summary?: string | null;
  status?: string | null;
}

export async function fetchEntityPreview(
  supabase: SupabaseClient,
  kind: Exclude<EntityKind, "task">,
  id: string,
  signal: AbortSignal,
): Promise<EntityPreview | null> {
  const [title, summary, fallback, status] = fields[kind];
  const { data, error } = await supabase
    .from(entityTables[kind])
    .select([title, summary, fallback, status].filter(Boolean).join(","))
    .eq("id", id)
    .abortSignal(signal)
    .maybeSingle<Record<string, string | null>>();
  if (error) throw error;
  if (!data) return null;
  return {
    title: data[title]?.trim() || `Untitled ${kind}`,
    summary: data[summary]?.trim() || (fallback ? data[fallback] : null),
    status: status ? data[status] : null,
  };
}
