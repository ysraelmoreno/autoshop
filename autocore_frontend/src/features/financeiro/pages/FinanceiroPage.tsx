import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "../../../components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { SummaryCards } from "../components/SummaryCards";
import { CashFlowChart } from "../components/CashFlowChart";
import { EntriesTable } from "../components/EntriesTable";
import { CreateEntryDialog } from "../components/CreateEntryDialog";
import { MarkAsPaidDialog } from "../components/MarkAsPaidDialog";
import { useFinancialEntries, useCreateEntry, useCashFlowSummary, useMonthlyBalance } from "../hooks";
import { financeService } from "../services";
import {
  ENTRY_STATUS_LABELS,
  ENTRY_TYPE_LABELS,
  type EntryStatus,
  type EntryType,
  type FinancialEntrySummary,
} from "../types";

export function FinanceiroPage() {
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [createOpen, setCreateOpen] = useState(false);
  const [payingEntry, setPayingEntry] = useState<FinancialEntrySummary | null>(null);

  const { data: balance, loading: balanceLoading, refetch: refetchBalance } = useMonthlyBalance();
  const { data: cashFlow, loading: cfLoading, refetch: refetchCF } = useCashFlowSummary();
  const effectiveType = typeFilter && typeFilter !== "ALL" ? typeFilter : undefined;
  const effectiveStatus = statusFilter && statusFilter !== "ALL" ? statusFilter : undefined;

  const {
    entries,
    loading: entriesLoading,
    refetch: refetchEntries,
  } = useFinancialEntries({
    type: effectiveType,
    status: effectiveStatus,
    limit: 50,
  });
  const { create } = useCreateEntry();

  function refreshAll() {
    refetchBalance();
    refetchCF();
    refetchEntries();
  }

  async function handleMarkAsPaid(id: string, paymentMethod: string) {
    await financeService.markAsPaid(id, paymentMethod);
    refreshAll();
  }

  async function handleCancel(entry: FinancialEntrySummary) {
    if (!confirm(`Cancelar lançamento "${entry.description}"?`)) return;
    await financeService.cancelEntry(entry.id);
    refreshAll();
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Financeiro
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Visão geral do desempenho financeiro
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Novo lançamento
        </Button>
      </div>

      <SummaryCards balance={balance} loading={balanceLoading} />

      <CashFlowChart data={cashFlow} loading={cfLoading} />

      <div className="flex items-center gap-3">
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Todos os tipos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos os tipos</SelectItem>
            {(["REVENUE", "EXPENSE"] as EntryType[]).map((t) => (
              <SelectItem key={t} value={t}>
                {ENTRY_TYPE_LABELS[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Todos os status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos os status</SelectItem>
            {(["PENDING", "PAID", "OVERDUE", "CANCELLED"] as EntryStatus[]).map(
              (s) => (
                <SelectItem key={s} value={s}>
                  {ENTRY_STATUS_LABELS[s]}
                </SelectItem>
              ),
            )}
          </SelectContent>
        </Select>
      </div>

      <EntriesTable
        entries={entries}
        loading={entriesLoading}
        onMarkAsPaid={setPayingEntry}
        onCancel={handleCancel}
      />

      <CreateEntryDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={create}
        onCreated={() => refreshAll()}
      />

      <MarkAsPaidDialog
        entry={payingEntry}
        onClose={() => setPayingEntry(null)}
        onConfirm={handleMarkAsPaid}
      />
    </div>
  );
}
