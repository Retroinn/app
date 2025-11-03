import { Menu, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import TaskModal from "@/components/TaskModal";

const Header = ({ user, onMenuClick, onCreateTask, categories }) => {
  const [showTaskModal, setShowTaskModal] = useState(false);

  const handleCreateTask = async (taskData) => {
    await onCreateTask(taskData);
    setShowTaskModal(false);
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm" data-testid="dashboard-header">
      <div className="flex items-center justify-between px-4 md:px-6 lg:px-8 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
            data-testid="menu-button"
          >
            <Menu className="w-6 h-6 text-gray-700" />
          </button>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">My Tasks</h1>
            <p className="text-sm text-gray-500 hidden sm:block">Organize and track your work</p>
          </div>
        </div>

        <Button
          onClick={() => setShowTaskModal(true)}
          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium shadow-lg"
          data-testid="create-task-button"
        >
          <Plus className="w-4 h-4 mr-2" />
          <span className="hidden sm:inline">New Task</span>
          <span className="sm:hidden">Task</span>
        </Button>
      </div>

      <TaskModal
        isOpen={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        onSubmit={handleCreateTask}
        categories={categories}
      />
    </header>
  );
};

export default Header;