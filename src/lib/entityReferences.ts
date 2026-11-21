export const entityTables = {
  task: "tasks",
  decision: "decisions",
  goal: "goals",
  project: "projects",
  foundation: "foundations",
  hypothesis: "hypotheses",
  prediction: "predictions",
  experiment: "experiments",
} as const;

export type EntityKind = keyof typeof entityTables;

const uuid = "[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}";
const entityIdPattern = new RegExp(`^${uuid}$`, "i");
export const isEntityId = (value: string) => entityIdPattern.test(value);
const reference = new RegExp(
  `(?<![\\w/-])(?:(${Object.keys(entityTables).join("|")})(?:[ \\t]*:[ \\t]*|[ \\t]+))?(${uuid})(?![\\w/-])`,
  "gi",
);

export interface EntityReference {
  text: string;
  kind?: EntityKind;
  id: string;
}

export function splitEntityReferences(text: string): (string | EntityReference)[] {
  const parts: (string | EntityReference)[] = [];
  let start = 0;
  for (const match of text.matchAll(reference)) {
    if (match.index > start) parts.push(text.slice(start, match.index));
    const [original, kind, id] = match;
    parts.push({
      text: original,
      kind: kind?.toLowerCase() as EntityKind | undefined,
      id: id.toLowerCase(),
    });
    start = match.index + original.length;
  }
  if (start < text.length) parts.push(text.slice(start));
  return parts;
}
