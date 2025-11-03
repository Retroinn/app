import { useState } from "react";
import TaskCard from "@/components/TaskCard";
import TaskModal from "@/components/TaskModal";

const TaskList = ({ tasks, categories, onUpdateTask, onDeleteTask }) => {
  const [editingTask, setEditingTask] = useState(null);

  const handleEdit = (task) => {
    setEditingTask(task);
  };

  const handleUpdate = async (updates) => {
    await onUpdateTask(editingTask.id, updates);
    setEditingTask(null);
  };

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12" data-testid="empty-tasks">
        <div className="text-center">
          <p className="text-gray-500 text-lg mb-2">No tasks found</p>
          <p className="text-gray-400 text-sm">Create a new task to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="task-list">
      <h2 className="text-2xl font-bold text-gray-900">All Tasks</h2>
      <div className="grid gap-4">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            categories={categories}
            onEdit={handleEdit}
            onDelete={onDeleteTask}
            onStatusChange={(status) => onUpdateTask(task.id, { status })}
          />
        ))}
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

export default TaskList;