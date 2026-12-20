import { EntityText } from "@/components/ui/EntityText";
import { useState } from "react";
import { format } from "date-fns";
import { ChevronRight } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useGoalLogs, type GoalLog } from "@/hooks/useGoalLogs";

interface GoalLogListProps {
  goalId: string;
}

function formatLoggedAt(iso: string): string {
  return format(new Date(iso), "MMM d, h:mm a");
}

function statusLabel(status: string | null): string {
  if (!status) return "Open";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function StatusChangeRow({ log }: { log: GoalLog }) {
  return (
    <span className="text-xs text-foreground/80 flex items-center gap-1.5">
      <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
        {statusLabel(log.from_status)}
      </span>
      <span className="text-muted-foreground">→</span>
      <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium">
        {statusLabel(log.to_status)}
      </span>
    </span>
  );
}

export function GoalLogList({ goalId }: GoalLogListProps) {
  const { logs, isLoading, insertLog } = useGoalLogs(goalId);
  const [note, setNote] = useState("");
  const [kind, setKind] = useState<"note" | "review">("note");
  const [open, setOpen] = useState(false);
  const saving = insertLog.isPending;

  async function handleLog() {
    const trimmed = note.trim();
    if (!trimmed || saving) return;
    await insertLog.mutateAsync({ goal_id: goalId, note: trimmed, kind });
    setNote("");
  }

  const ordered = [...logs].reverse();
  const last = logs[logs.length - 1];
  const summary =
    logs.length === 0
      ? "No activity yet"
      : `${logs.length} ${logs.length === 1 ? "entry" : "entries"}${
          last ? ` · last ${format(new Date(last.logged_at), "MMM d")}` : ""
        }`;

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="space-y-3">
      <CollapsibleTrigger className="flex w-full items-center gap-1.5 text-sm font-medium">
        <ChevronRight
          className={`h-4 w-4 transition-transform ${open ? "rotate-90" : ""}`}
        />
        <span>History</span>
        <span className="text-xs font-normal text-muted-foreground">
          {summary}
        </span>
      </CollapsibleTrigger>

      <CollapsibleContent className="space-y-3">
        <label className="text-xs text-muted-foreground flex items-center gap-2">
          Entry type
          <select className="rounded border border-input bg-background px-2 py-1" value={kind}
            onChange={(event) => setKind(event.target.value === "review" ? "review" : "note")}>
            <option value="note">Update</option>
            <option value="review">Review</option>
          </select>
        </label>
        <div className="flex gap-2">
          <textarea
            className="flex-1 min-h-[60px] rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring"
            placeholder={kind === "review" ? "What did the review find?" : "Log an update..."}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleLog();
            }}
          />
          <button
            onClick={handleLog}
            disabled={saving || !note.trim()}
            className="self-end px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50 hover:bg-primary/90 transition-colors"
          >
            {saving ? "…" : kind === "review" ? "Save review" : "Log"}
          </button>
        </div>

        {isLoading ? (
          <p className="text-xs text-muted-foreground py-1">Loading…</p>
        ) : ordered.length === 0 ? (
          <p className="text-xs text-muted-foreground py-1">No activity yet.</p>
        ) : (
          <ul className="divide-y divide-border rounded-md border">
            {ordered.map((log) => (
              <li key={log.id} className="flex items-start gap-2 px-2.5 py-2">
                <span className="text-xs text-muted-foreground shrink-0 w-24 pt-0.5">
                  {formatLoggedAt(log.logged_at)}
                </span>
                {log.kind === "status_change" ? (
                  <StatusChangeRow log={log} />
                ) : (
                  <span className="text-xs text-foreground/80 break-words whitespace-pre-wrap">
                    {log.kind === "review" && <strong className="mr-1">Review:</strong>}
                    <EntityText text={log.note} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}
