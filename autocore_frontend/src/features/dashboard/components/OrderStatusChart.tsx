import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Skeleton } from "../../../components/ui/skeleton";
import { useChartColors } from "../../../hooks/useChartColors";
import { useOrderStatusDistribution } from "../hooks";

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Aberta",
  APPROVED: "Aprovada",
  IN_PROGRESS: "Em execução",
  DONE: "Finalizada",
  CANCELLED: "Cancelada",
};

function labelFor(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

export function OrderStatusChart() {
  const { data, isLoading } = useOrderStatusDistribution();
  const { chartColors } = useChartColors();

  if (isLoading || !data) {
    return <OrderStatusChartSkeleton />;
  }

  if (data.length === 0) {
    return (
      <div className="bg-white dark:bg-card rounded-xl border border-gray-200 dark:border-border shadow-sm p-6">
        <h3 className="text-base font-semibold text-gray-900 dark:text-foreground mb-4">
          Status das ordens
        </h3>
        <p className="text-sm text-gray-500 dark:text-muted-foreground text-center py-12">
          Nenhuma ordem de serviço encontrada
        </p>
      </div>
    );
  }

  const chartData = data.map((item, i) => ({
    name: labelFor(item.status),
    value: item.count,
    color: chartColors[i] || FALLBACK_COLORS[i % FALLBACK_COLORS.length],
  }));

  return (
    <div className="bg-white dark:bg-card rounded-xl border border-gray-200 dark:border-border shadow-sm p-6">
      <h3 className="text-base font-semibold text-gray-900 dark:text-foreground mb-4">
        Status das ordens
      </h3>
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-4 space-y-2">
        {chartData.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-sm text-gray-600 dark:text-muted-foreground">
                {item.name}
              </span>
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-foreground">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const FALLBACK_COLORS = [
  "#2563EB",
  "#F59E0B",
  "#10B981",
  "#EF4444",
  "#8B5CF6",
];

export function OrderStatusChartSkeleton() {
  return (
    <div className="bg-white dark:bg-card rounded-xl border border-gray-200 dark:border-border shadow-sm p-6">
      <Skeleton className="h-5 w-40 mb-4" />
      <Skeleton className="h-[250px] w-full rounded-lg" />
      <div className="mt-4 space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="w-3 h-3 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="h-4 w-6" />
          </div>
        ))}
      </div>
    </div>
  );
}
