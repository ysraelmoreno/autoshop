import {
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import type { MonthlyBalance } from "../types";

function fmt(value: number) {
  return `R$ ${value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

interface Props {
  balance: MonthlyBalance | null;
  loading: boolean;
}

const cards = [
  {
    key: "revenue" as const,
    title: "Receita do mês",
    icon: ArrowUpRight,
    colorClass: "text-green-600",
    bgClass: "bg-green-50 dark:bg-green-950/30",
    getValue: (b: MonthlyBalance) => b.totalRevenue,
  },
  {
    key: "expenses" as const,
    title: "Despesas do mês",
    icon: ArrowDownRight,
    colorClass: "text-red-600",
    bgClass: "bg-red-50 dark:bg-red-950/30",
    getValue: (b: MonthlyBalance) => b.totalExpenses,
  },
  {
    key: "profit" as const,
    title: "Lucro",
    icon: TrendingUp,
    colorClass: "text-blue-600",
    bgClass: "bg-blue-50 dark:bg-blue-950/30",
    getValue: (b: MonthlyBalance) => b.profit,
  },
  {
    key: "receivables" as const,
    title: "A receber",
    icon: Clock,
    colorClass: "text-amber-600",
    bgClass: "bg-amber-50 dark:bg-amber-950/30",
    getValue: (b: MonthlyBalance) => b.pendingReceivables,
  },
  {
    key: "payables" as const,
    title: "A pagar",
    icon: DollarSign,
    colorClass: "text-orange-600",
    bgClass: "bg-orange-50 dark:bg-orange-950/30",
    getValue: (b: MonthlyBalance) => b.pendingPayables,
  },
];

export function SummaryCards({ balance, loading }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((c) => (
        <div
          key={c.key}
          className="bg-card rounded-lg border border-border p-5"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-sm text-muted-foreground mb-1">
                {c.title}
              </p>
              {loading || !balance ? (
                <div className="h-8 w-28 bg-muted animate-pulse rounded" />
              ) : (
                <p className="text-xl font-semibold text-foreground truncate">
                  {fmt(c.getValue(balance))}
                </p>
              )}
            </div>
            <div className={`p-2.5 rounded-lg ${c.bgClass}`}>
              <c.icon className={`w-5 h-5 ${c.colorClass}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
