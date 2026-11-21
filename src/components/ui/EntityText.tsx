import { EntityReferenceLink } from "./EntityReferenceLink";
import { splitEntityReferences } from "@/lib/entityReferences";

export function EntityText({ text }: { text: string }) {
  return <>{splitEntityReferences(text).map((part, index) =>
    typeof part === "string" ? part : <EntityReferenceLink key={index} {...part} />,
  )}</>;
}
