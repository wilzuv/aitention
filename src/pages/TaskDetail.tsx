import { ArrowLeft, ListTodo } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { TaskDetails } from "@/components/today/TaskDetailModal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTaskDetail } from "@/hooks/useTaskDetail";
import { useTasks } from "@/hooks/useTasks";
import { showErrorToast } from "@/lib/utils";

export default function TaskDetail() {
  const { id = "" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const previousPage = location.state?.from;
  const backTo = typeof previousPage === "string" && /^\/(?!\/)/.test(previousPage)
    ? previousPage
    : "/tasks";
  const { data: task, isLoading, isError, refetch } = useTaskDetail(id.toLowerCase());
  const { updateTask, completeTask, rescheduleTask, discardTask, deleteTask } = useTasks({
    skipList: true,
    onOpenTask: (taskId) => navigate(`/tasks/${taskId}`, { state: { from: backTo } }),
  });

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:py-10">
      <nav aria-label="Task navigation" className="mb-6 flex flex-wrap items-center gap-3 text-sm">
        {backTo !== "/tasks" && (
          <Link to={backTo} className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        )}
        <Link to="/tasks" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
          <ListTodo className="h-4 w-4" />
          Tasks
        </Link>
      </nav>
      {isLoading ? (
        <div aria-label="Loading task" className="space-y-6">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-36 w-full" />
        </div>
      ) : isError && !task ? (
        <div className="space-y-3" role="alert">
          <p className="text-sm text-muted-foreground">Could not load this task.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>Try again</Button>
        </div>
      ) : task ? (
        <TaskDetails
          key={task.id}
          page
          task={task}
          open
          onOpenChange={() => {}}
          completing={completeTask.isPending}
          onUpdate={(taskId, updates) => updateTask.mutate(
            { id: taskId, updates },
            { onError: (error) => showErrorToast("Could not update task", error) },
          )}
          onComplete={(taskId) => completeTask.mutate(taskId, {
            onError: (error) => showErrorToast("Could not complete task", error),
          })}
          onReschedule={(taskId, toDate) => rescheduleTask.mutate(
            { id: taskId, toDate },
            { onError: (error) => showErrorToast("Could not reschedule task", error) },
          )}
          onDiscard={(taskId) => discardTask.mutate(taskId, {
            onError: (error) => showErrorToast("Could not discard task", error),
          })}
          onDelete={(taskId) => deleteTask.mutate(taskId, {
            onSuccess: () => navigate(backTo, { replace: true }),
            onError: (error) => showErrorToast("Could not delete task", error),
          })}
        />
      ) : (
        <p className="text-sm text-muted-foreground">Task not found.</p>
      )}
    </div>
  );
}
