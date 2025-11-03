import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import TaskCard from "@/components/TaskCard";
import TaskModal from "@/components/TaskModal";

const KanbanBoard = ({ tasks, categories, onUpdateTask, onDeleteTask }) => {
  const [editingTask, setEditingTask] = useState(null);

  const columns = [
    { id: "todo", title: "To Do", color: "from-gray-500 to-gray-600" },
    { id: "in_progress", title: "In Progress", color: "from-blue-500 to-blue-600" },
    { id: "done", title: "Done", color: "from-green-500 to-green-600" }
  ];

  const handleEdit = (task) => {
    setEditingTask(task);
  };

  const handleUpdate = async (updates) => {
    await onUpdateTask(editingTask.id, updates);
    setEditingTask(null);
  };

  const handleDragStart = (e, task) => {
    e.dataTransfer.setData("taskId", task.id);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("taskId");
    const task = tasks.find((t) => t.id === taskId);
    if (task && task.status !== newStatus) {
      await onUpdateTask(taskId, { status: newStatus });
    }
  };

  return (
    <div className="space-y-6" data-testid="kanban-board">
      <h2 className="text-2xl font-bold text-gray-900">Kanban Board</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        {columns.map((column) => {
          const columnTasks = tasks.filter((task) => task.status === column.id);
          return (
            <div
              key={column.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.id)}
              className="flex flex-col h-full"
              data-testid={`kanban-column-${column.id}`}
            >
              <Card className="flex-1 border-t-4" style={{ borderTopColor: `var(--tw-gradient-stops)` }}>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between">
                    <span className="text-lg font-semibold">{column.title}</span>
                    <span className="text-sm font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                      {columnTasks.length}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 max-h-[calc(100vh-16rem)] overflow-y-auto">
                  {columnTasks.length === 0 ? (
                    <div className="text-center py-8 text-gray-400 text-sm" data-testid={`empty-column-${column.id}`}>
                      No tasks
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task)}
                        className="cursor-move"
                      >
                        <TaskCard
                          task={task}
                          categories={categories}
                          onEdit={handleEdit}
                          onDelete={onDeleteTask}
                          onStatusChange={(status) => onUpdateTask(task.id, { status })}
                        />
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>

      <TaskModal
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        onSubmit={handleUpdate}
        categories={categories}
        initialData={editingTask}
      />
    </div>
  );
};

export default KanbanBoard;