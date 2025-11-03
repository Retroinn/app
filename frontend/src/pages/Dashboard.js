import { useState, useEffect } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import TaskList from "@/components/TaskList";
import KanbanBoard from "@/components/KanbanBoard";
import StatsOverview from "@/components/StatsOverview";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = ({ user, onLogout }) => {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: null,
    priority: null,
    category: null
  });
  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem('token');
  const axiosConfig = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const fetchTasks = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.category) params.append('category_id', filters.category);
      
      const response = await axios.get(`${API}/tasks?${params.toString()}`, axiosConfig);
      setTasks(response.data);
    } catch (error) {
      toast.error("Failed to fetch tasks");
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API}/categories`, axiosConfig);
      setCategories(response.data);
    } catch (error) {
      toast.error("Failed to fetch categories");
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/tasks/stats`, axiosConfig);
      setStats(response.data);
    } catch (error) {
      toast.error("Failed to fetch stats");
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchTasks(), fetchCategories(), fetchStats()]);
      setLoading(false);
    };
    loadData();
  }, [filters]);

  const handleCreateTask = async (taskData) => {
    try {
      await axios.post(`${API}/tasks`, taskData, axiosConfig);
      toast.success("Task created successfully");
      await Promise.all([fetchTasks(), fetchStats()]);
    } catch (error) {
      toast.error("Failed to create task");
    }
  };

  const handleUpdateTask = async (taskId, updates) => {
    try {
      await axios.put(`${API}/tasks/${taskId}`, updates, axiosConfig);
      toast.success("Task updated successfully");
      await Promise.all([fetchTasks(), fetchStats()]);
    } catch (error) {
      toast.error("Failed to update task");
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await axios.delete(`${API}/tasks/${taskId}`, axiosConfig);
      toast.success("Task deleted successfully");
      await Promise.all([fetchTasks(), fetchStats()]);
    } catch (error) {
      toast.error("Failed to delete task");
    }
  };

  const handleCreateCategory = async (categoryData) => {
    try {
      await axios.post(`${API}/categories`, categoryData, axiosConfig);
      toast.success("Category created successfully");
      await fetchCategories();
    } catch (error) {
      toast.error("Failed to create category");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-gray-50 to-blue-50" data-testid="dashboard">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        onLogout={onLogout}
        currentPath={location.pathname}
        onNavigate={navigate}
        filters={filters}
        onFilterChange={setFilters}
        categories={categories}
        onCreateCategory={handleCreateCategory}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen lg:ml-64">
        <Header
          user={user}
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
          onCreateTask={handleCreateTask}
          categories={categories}
        />

        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
          <Routes>
            <Route
              path="/"
              element={
                <div className="space-y-6">
                  <StatsOverview stats={stats} />
                  <TaskList
                    tasks={tasks}
                    categories={categories}
                    onUpdateTask={handleUpdateTask}
                    onDeleteTask={handleDeleteTask}
                  />
                </div>
              }
            />
            <Route
              path="/kanban"
              element={
                <KanbanBoard
                  tasks={tasks}
                  categories={categories}
                  onUpdateTask={handleUpdateTask}
                  onDeleteTask={handleDeleteTask}
                />
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;