import { ArrowDownRight, ArrowUpRight, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Badge } from "../../../components/ui/badge";
import {
  CATEGORY_LABELS,
  ENTRY_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  type FinancialEntrySummary,
} from "../types";

function fmt(value: number) {
  return `R$ ${value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR");
}

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  PAID: "default",
  PENDING: "secondary",
  OVERDUE: "destructive",
  CANCELLED: "outline",
};

interface Props {
  entries: FinancialEntrySummary[];
  loading: boolean;
  onMarkAsPaid: (entry: FinancialEntrySummary) => void;
  onCancel: (entry: FinancialEntrySummary) => void;
}

export function EntriesTable({ entries, loading, onMarkAsPaid, onCancel }: Props) {
  if (loading) {
    return (
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="p-6 border-b border-border">
          <div className="h-5 w-48 bg-muted animate-pulse rounded" />
        </div>
        <div className="p-6 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-12 bg-muted animate-pulse rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border border-border overflow-hidden">
      <div className="p-6 border-b border-border">
        <h3 className="text-base font-semibold text-foreground">
          Lançamentos Financeiros
        </h3>
      </div>
      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-12">
          Nenhum lançamento encontrado.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Descrição
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Categoria
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Valor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Vencimento
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Pagamento
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-border">
              {entries.map((e) => {
                const canPay = e.status === "PENDING" || e.status === "OVERDUE";
                const canCancel = canPay;
                return (
                  <tr key={e.id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {e.type === "REVENUE" ? (
                        <div className="flex items-center gap-2">
                          <div className="p-1 bg-green-100 dark:bg-green-950/30 rounded">
                            <ArrowUpRight className="w-4 h-4 text-green-600" />
                          </div>
                          <span className="text-sm text-green-700 dark:text-green-400 font-medium">
                            Receita
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="p-1 bg-red-100 dark:bg-red-950/30 rounded">
                            <ArrowDownRight className="w-4 h-4 text-red-600" />
                          </div>
                          <span className="text-sm text-red-700 dark:text-red-400 font-medium">
                            Despesa
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-foreground max-w-[200px] truncate">
                      {e.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                      {CATEGORY_LABELS[e.category] ?? e.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`text-sm font-medium ${e.type === "REVENUE" ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}
                      >
                        {e.type === "EXPENSE" ? "- " : ""}
                        {fmt(e.amount)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                      {fmtDate(e.dueDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                      {e.paymentMethod
                        ? PAYMENT_METHOD_LABELS[e.paymentMethod]
                        : "—"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={STATUS_VARIANT[e.status] ?? "secondary"}>
                        {ENTRY_STATUS_LABELS[e.status] ?? e.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        {canPay && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onMarkAsPaid(e)}
                            title="Marcar como pago"
                          >
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                          </Button>
                        )}
                        {canCancel && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onCancel(e)}
                            title="Cancelar"
                          >
                            <XCircle className="w-4 h-4 text-red-600" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
