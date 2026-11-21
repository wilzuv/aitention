import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { EntityText } from "@/components/ui/EntityText";

interface TaskTextFieldProps {
  label: string;
  value: string | null;
  placeholder: string;
  onSave: (value: string | null) => void;
}

export function TaskTextField({ label, value, placeholder, onSave }: TaskTextFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{label}</h2>
        {value && draft === null && (
          <button
            type="button"
            onClick={() => setDraft(value)}
            aria-label={`Edit ${label.toLowerCase()}`}
            className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {draft !== null ? (
        <Textarea
          autoFocus
          aria-label={label}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => {
            const next = draft.trim() || null;
            if (next !== value) onSave(next);
            setDraft(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              setDraft(null);
            }
          }}
          placeholder={placeholder}
          className="min-h-[90px] text-sm"
        />
      ) : value ? (
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
          <EntityText text={value} />
        </p>
      ) : (
        <button
          type="button"
          onClick={() => setDraft("")}
          className="inline-flex items-center gap-1.5 rounded-md border border-dashed px-2.5 py-1.5 text-xs text-muted-foreground hover:border-foreground/30 hover:text-foreground"
        >
          <Plus className="h-3 w-3" />
          Add {label.toLowerCase()}
        </button>
      )}
    </section>
  );
}
