import { CheckCircle2, Clock, AlertCircle, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const StatsOverview = ({ stats }) => {
  if (!stats) return null;

  const statCards = [
    {
      title: "Total Tasks",
      value: stats.total_tasks,
      icon: TrendingUp,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50"
    },
    {
      title: "In Progress",
      value: stats.in_progress_tasks,
      icon: Clock,
      color: "from-yellow-500 to-yellow-600",
      bgColor: "bg-yellow-50"
    },
    {
      title: "Completed",
      value: stats.completed_tasks,
      icon: CheckCircle2,
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50"
    },
    {
      title: "Overdue",
      value: stats.overdue_tasks,
      icon: AlertCircle,
      color: "from-red-500 to-red-600",
      bgColor: "bg-red-50"
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" data-testid="stats-overview">
      {statCards.map((stat, index) => (
        <Card key={index} className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 md:p-3 rounded-xl bg-gradient-to-br ${stat.color}`}>
                <stat.icon className="w-4 h-4 md:w-5 md:h-5 text-white" />
              </div>
            </div>
            <h3 className="text-xs md:text-sm font-medium text-gray-600 mb-1">{stat.title}</h3>
            <p className="text-2xl md:text-3xl font-bold text-gray-900" data-testid={`stat-${stat.title.toLowerCase().replace(' ', '-')}`}>{stat.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default StatsOverview;