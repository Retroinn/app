import { Calendar, Tag, Edit, Trash2, CheckCircle2, Circle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { format } from "date-fns";

const TaskCard = ({ task, categories, onEdit, onDelete, onStatusChange }) => {
  const category = categories.find((c) => c.id === task.category_id);

  const priorityColors = {
    high: "bg-red-100 text-red-700 border-red-200",
    medium: "bg-yellow-100 text-yellow-700 border-yellow-200",
    low: "bg-green-100 text-green-700 border-green-200"
  };

  const statusLabels = {
    todo: "To Do",
    in_progress: "In Progress",
    done: "Done"
  };

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== "done";

  return (
    <Card
      className={`group hover:shadow-lg transition-all border-l-4 ${
        task.status === "done" ? "opacity-60" : ""
      }`}
      style={{ borderLeftColor: category?.color || "#3b82f6" }}
      data-testid={`task-card-${task.id}`}
    >
      <CardContent className="p-4 md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-3 mb-3">
              <button
                onClick={() =>
                  onStatusChange(task.status === "done" ? "todo" : "done")
                }
                className="mt-1 flex-shrink-0"
                data-testid={`task-checkbox-${task.id}`}
              >
                {task.status === "done" ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-400 hover:text-blue-600 transition-colors" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <h3
                  className={`text-lg font-semibold text-gray-900 mb-1 break-words ${
                    task.status === "done" ? "line-through" : ""
                  }`}
                  data-testid={`task-title-${task.id}`}
                >
                  {task.title}
                </h3>
                {task.description && (
                  <p className="text-sm text-gray-600 mb-3 break-words" data-testid={`task-description-${task.id}`}>
                    {task.description}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              <Badge
                variant="outline"
                className={priorityColors[task.priority]}
                data-testid={`task-priority-${task.id}`}
              >
                {task.priority.toUpperCase()}
              </Badge>
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                {statusLabels[task.status]}
              </Badge>
              {category && (
                <Badge
                  variant="outline"
                  style={{
                    backgroundColor: `${category.color}20`,
                    color: category.color,
                    borderColor: `${category.color}40`
                  }}
                  data-testid={`task-category-${task.id}`}
                >
                  {category.name}
                </Badge>
              )}
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
              {task.due_date && (
                <div
                  className={`flex items-center gap-1 ${
                    isOverdue ? "text-red-600 font-medium" : ""
                  }`}
                  data-testid={`task-due-date-${task.id}`}
                >
                  <Calendar className="w-4 h-4" />
                  {format(new Date(task.due_date), "MMM dd, yyyy")}
                  {isOverdue && <span className="ml-1">(Overdue)</span>}
                </div>
              )}
              {task.tags && task.tags.length > 0 && (
                <div className="flex items-center gap-1" data-testid={`task-tags-${task.id}`}>
                  <Tag className="w-4 h-4" />
                  <span>{task.tags.join(", ")}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-2 flex-shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(task)}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              data-testid={`task-edit-${task.id}`}
            >
              <Edit className="w-4 h-4" />
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-red-600 hover:text-red-700 hover:bg-red-50"
                  data-testid={`task-delete-${task.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Task</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this task? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel data-testid="delete-cancel">Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(task.id)}
                    className="bg-red-600 hover:bg-red-700"
                    data-testid="delete-confirm"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TaskCard;