import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useChartColors } from "../../../hooks/useChartColors";
import type { CashFlowSummary } from "../types";

interface Props {
  data: CashFlowSummary | null;
  loading: boolean;
}

function formatDate(iso: string) {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

export function CashFlowChart({ data, loading }: Props) {
  const { chartColors, gridStroke } = useChartColors();

  if (loading) {
    return (
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="h-6 w-48 bg-muted animate-pulse rounded mb-4" />
        <div className="h-[300px] bg-muted animate-pulse rounded" />
      </div>
    );
  }

  const points = (data?.dataPoints ?? []).map((p) => ({
    data: formatDate(p.date),
    receita: p.revenue,
    despesa: p.expense,
  }));

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <h3 className="text-base font-semibold text-foreground mb-4">
        Fluxo de Caixa
      </h3>
      {points.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-12">
          Nenhum dado de fluxo de caixa para o período selecionado.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={points}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
            <XAxis dataKey="data" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              formatter={(value: number) =>
                `R$ ${value.toLocaleString("pt-BR")}`
              }
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="receita"
              stroke={chartColors[1] || "#10B981"}
              strokeWidth={2}
              dot={{ r: 3 }}
              name="Receita"
            />
            <Line
              type="monotone"
              dataKey="despesa"
              stroke={chartColors[3] || "#EF4444"}
              strokeWidth={2}
              dot={{ r: 3 }}
              name="Despesa"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
