import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Skeleton } from "../../../components/ui/skeleton";
import { useChartColors } from "../../../hooks/useChartColors";
import { useOrdersHistory } from "../hooks";

export function OrdersChart() {
  const { data, isLoading } = useOrdersHistory();
  const { chartColors, gridStroke } = useChartColors();

  if (isLoading || !data) {
    return <OrdersChartSkeleton />;
  }

  const chartData = data.map((item) => ({
    mes: item.month,
    abertas: item.opened,
    concluidas: item.completed,
  }));

  return (
    <div className="bg-white dark:bg-card rounded-xl border border-gray-200 dark:border-border shadow-sm p-6">
      <h3 className="text-base font-semibold text-gray-900 dark:text-foreground mb-4">
        Ordens abertas vs concluídas
      </h3>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
          <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="abertas"
            stroke={chartColors[1] || "#F59E0B"}
            strokeWidth={2}
            dot={{ r: 4 }}
            name="Abertas"
          />
          <Line
            type="monotone"
            dataKey="concluidas"
            stroke={chartColors[2] || "#10B981"}
            strokeWidth={2}
            dot={{ r: 4 }}
            name="Concluídas"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function OrdersChartSkeleton() {
  return (
    <div className="bg-white dark:bg-card rounded-xl border border-gray-200 dark:border-border shadow-sm p-6">
      <Skeleton className="h-5 w-48 mb-4" />
      <Skeleton className="h-[250px] w-full rounded-lg" />
    </div>
  );
}
