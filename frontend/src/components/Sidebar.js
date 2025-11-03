import { CheckSquare, LayoutGrid, List, Filter, Plus, X, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const Sidebar = ({
  isOpen,
  onClose,
  user,
  onLogout,
  currentPath,
  onNavigate,
  filters,
  onFilterChange,
  categories,
  onCreateCategory
}) => {
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: "", color: "#3b82f6" });

  const navItems = [
    { path: "/", icon: List, label: "List View" },
    { path: "/kanban", icon: LayoutGrid, label: "Kanban Board" }
  ];

  const priorityOptions = [
    { value: "high", label: "High", color: "bg-red-500" },
    { value: "medium", label: "Medium", color: "bg-yellow-500" },
    { value: "low", label: "Low", color: "bg-green-500" }
  ];

  const statusOptions = [
    { value: "todo", label: "To Do" },
    { value: "in_progress", label: "In Progress" },
    { value: "done", label: "Done" }
  ];

  const handleCreateCategory = async () => {
    if (!newCategory.name.trim()) return;
    await onCreateCategory(newCategory);
    setNewCategory({ name: "", color: "#3b82f6" });
    setShowCategoryDialog(false);
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
          data-testid="sidebar-overlay"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
        data-testid="sidebar"
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-xl">
                  <CheckSquare className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  TaskFlow
                </h2>
              </div>
              <button onClick={onClose} className="lg:hidden" data-testid="close-sidebar">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-gray-600">Welcome, {user?.name}!</p>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-2 mb-6">
              <p className="text-xs font-semibold text-gray-500 uppercase px-2 mb-2">Views</p>
              {navItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => {
                    onNavigate(item.path);
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${
                    currentPath === item.path
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                  data-testid={`nav-${item.path}`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </button>
              ))}
            </div>

            <Separator className="my-4" />

            {/* Filters */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 px-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <p className="text-xs font-semibold text-gray-500 uppercase">Filters</p>
              </div>

              {/* Status Filter */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-700 px-2">Status</p>
                <div className="space-y-1">
                  {statusOptions.map((status) => (
                    <button
                      key={status.value}
                      onClick={() =>
                        onFilterChange({
                          ...filters,
                          status: filters.status === status.value ? null : status.value
                        })
                      }
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        filters.status === status.value
                          ? "bg-blue-50 text-blue-600 font-medium"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                      data-testid={`filter-status-${status.value}`}
                    >
                      {status.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Priority Filter */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-700 px-2">Priority</p>
                <div className="space-y-1">
                  {priorityOptions.map((priority) => (
                    <button
                      key={priority.value}
                      onClick={() =>
                        onFilterChange({
                          ...filters,
                          priority: filters.priority === priority.value ? null : priority.value
                        })
                      }
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                        filters.priority === priority.value
                          ? "bg-blue-50 text-blue-600 font-medium"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                      data-testid={`filter-priority-${priority.value}`}
                    >
                      <span className={`w-2 h-2 rounded-full ${priority.color}`}></span>
                      {priority.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Filter */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-2">
                  <p className="text-xs font-medium text-gray-700">Categories</p>
                  <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
                    <DialogTrigger asChild>
                      <button className="text-blue-600 hover:text-blue-700" data-testid="add-category-button">
                        <Plus className="w-4 h-4" />
                      </button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Create Category</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Name</Label>
                          <Input
                            value={newCategory.name}
                            onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                            placeholder="e.g., Work"
                            data-testid="category-name-input"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Color</Label>
                          <input
                            type="color"
                            value={newCategory.color}
                            onChange={(e) => setNewCategory({ ...newCategory, color: e.target.value })}
                            className="w-full h-10 rounded cursor-pointer"
                            data-testid="category-color-input"
                          />
                        </div>
                        <Button onClick={handleCreateCategory} className="w-full" data-testid="create-category-submit">
                          Create Category
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                <div className="space-y-1">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() =>
                        onFilterChange({
                          ...filters,
                          category: filters.category === category.id ? null : category.id
                        })
                      }
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                        filters.category === category.id
                          ? "bg-blue-50 text-blue-600 font-medium"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                      data-testid={`filter-category-${category.id}`}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: category.color }}
                      ></span>
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clear Filters */}
              {(filters.status || filters.priority || filters.category) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onFilterChange({ status: null, priority: null, category: null })}
                  className="w-full"
                  data-testid="clear-filters-button"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t">
            <Button
              variant="outline"
              onClick={onLogout}
              className="w-full flex items-center gap-2 text-red-600 border-red-200 hover:bg-red-50"
              data-testid="logout-button"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;