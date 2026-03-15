import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Skeleton } from "../../../components/ui/skeleton";
import { useChartColors } from "../../../hooks/useChartColors";
import { useRevenueHistory } from "../hooks";

export function RevenueChart() {
  const { data, isLoading } = useRevenueHistory();
  const { chartColors, gridStroke } = useChartColors();

  if (isLoading || !data) {
    return <RevenueChartSkeleton />;
  }

  const chartData = data.map((item) => ({
    mes: item.month,
    valor: item.revenue,
  }));

  return (
    <div className="bg-white dark:bg-card rounded-xl border border-gray-200 dark:border-border shadow-sm p-6">
      <h3 className="text-base font-semibold text-gray-900 dark:text-foreground mb-4">
        Faturamento últimos 6 meses
      </h3>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
          <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip
            formatter={(value: number) =>
              `R$ ${value.toLocaleString("pt-BR")}`
            }
          />
          <Bar
            dataKey="valor"
            fill={chartColors[0] || "#2563EB"}
            radius={[8, 8, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RevenueChartSkeleton() {
  return (
    <div className="bg-white dark:bg-card rounded-xl border border-gray-200 dark:border-border shadow-sm p-6">
      <Skeleton className="h-5 w-48 mb-4" />
      <Skeleton className="h-[250px] w-full rounded-lg" />
    </div>
  );
}
