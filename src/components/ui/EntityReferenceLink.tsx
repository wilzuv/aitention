import { useQueries, type UseQueryOptions } from "@tanstack/react-query";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { entityTables, type EntityKind, type EntityReference } from "@/lib/entityReferences";
import { fetchEntityPreview, type EntityPreview } from "@/services/entityReferenceService";
import { useTaskDetail } from "@/hooks/useTaskDetail";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { truncate } from "@/lib/undoToast";

const entityKinds = Object.keys(entityTables) as EntityKind[];
type RecordKind = Exclude<EntityKind, "task">;
const recordKinds = entityKinds.filter((kind): kind is RecordKind => kind !== "task");

export function EntityReferenceLink({ kind, id, text }: EntityReference) {
  const task = useTaskDetail(!kind || kind === "task" ? id : "");
  const kinds = kind ? recordKinds.filter((item) => item === kind) : recordKinds;
  const records = useQueries({
    queries: kinds.map((item): UseQueryOptions<EntityPreview | null> => ({
      queryKey: [entityTables[item], "reference", id],
      queryFn: ({ signal }) => fetchEntityPreview(supabase, item, id, signal),
      retry: false,
    })),
  });

  const matches: (EntityPreview & { kind: EntityKind })[] = records.flatMap(({ data }, index) => data ? [{ kind: kinds[index], ...data }] : []);
  if (task.data) {
    matches.push({
      kind: "task",
      title: task.data.title,
      summary: task.data.notes || task.data.success_criteria,
      status: task.data.status,
    });
  }

  if (matches.length !== 1) return <>{text}</>;
  return <EntityPill id={id} {...matches[0]} />;
}

function EntityPill({ id, kind, title, summary, status }: EntityPreview & { id: string; kind: EntityKind }) {
  const location = useLocation();
  const collection = `/${entityTables[kind]}`;
  const direct = kind === "task" || kind === "project";
  const to = direct ? `${collection}/${id}` : `${collection}?open=${id}`;
  const detail = summary?.replace(/\s+/g, " ").trim();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          to={to}
          state={kind === "task" ? { from: location.pathname + location.search } : undefined}
          aria-label={`${kind}: ${title}`}
          className="mx-0.5 inline-flex max-w-[min(100%,19rem)] items-center gap-1.5 rounded-md border border-primary/20 bg-primary/5 px-1.5 py-0.5 align-middle text-xs font-medium leading-tight text-primary no-underline hover:bg-primary/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
          onClick={(event) => event.stopPropagation()}
        >
          <span className="shrink-0 capitalize">{kind}</span>
          <span className="min-w-0 truncate text-foreground">{title}</span>
          <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
        </Link>
      </TooltipTrigger>
      <TooltipContent className="w-72 max-w-[calc(100vw-2rem)] space-y-1.5 p-3" sideOffset={6}>
        <div className="text-xs capitalize text-muted-foreground">
          {kind}{status ? ` · ${status.replace(/_/g, " ")}` : ""}
        </div>
        <div className="break-words font-medium">{title}</div>
        {detail && <div className="break-words text-xs leading-relaxed text-muted-foreground">{truncate(detail, 240)}</div>}
      </TooltipContent>
    </Tooltip>
  );
}
