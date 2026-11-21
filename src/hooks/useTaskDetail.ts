import { queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { isEntityId } from "@/lib/entityReferences";
import { fetchTaskById } from "@/services/taskService";

export const taskDetailKey = (id: string) => ["tasks", "detail", id] as const;

export function taskDetailOptions(id: string) {
  return queryOptions({
    queryKey: taskDetailKey(id),
    queryFn: ({ signal }) => fetchTaskById(supabase, id, signal),
    enabled: isEntityId(id),
  });
}

export function useTaskDetail(id: string) {
  return useQuery(taskDetailOptions(id));
}
