import { useMemo } from "react";
import { Plus, AlertTriangle, Package, Clock } from "lucide-react";
import { Link } from "react-router";
import { Skeleton } from "../../../components/ui/skeleton";
import { useServiceOrders, useClients } from "../hooks";
import type { ServiceOrderResponse } from "../types";

type StatusColumn = {
  status: string;
  titulo: string;
  cor: string;
};

const colunas: StatusColumn[] = [
  { status: "DRAFT", titulo: "Rascunho", cor: "border-gray-400" },
  { status: "APPROVED", titulo: "Aprovada", cor: "border-blue-500" },
  { status: "IN_PROGRESS", titulo: "Em Execução", cor: "border-amber-500" },
  { status: "DONE", titulo: "Finalizada", cor: "border-green-500" },
  { status: "CANCELLED", titulo: "Cancelada", cor: "border-red-500" },
];

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

const TERMINAL_STATUSES = new Set(["DONE", "CANCELLED"]);

function timeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "agora";
  if (minutes < 60) return `${minutes}min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

export function OrdensServicoPage() {
  const {
    data: orders,
    isLoading: ordersLoading,
    error: ordersError,
    refetch,
  } = useServiceOrders();
  const { data: clients, isLoading: clientsLoading } = useClients();

  const clientMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of clients) {
      map.set(c.id, c.tradeName ?? c.name);
    }
    return map;
  }, [clients]);

  const ordersByStatus = useMemo(() => {
    const grouped = new Map<string, ServiceOrderResponse[]>();
    for (const col of colunas) {
      grouped.set(col.status, []);
    }
    for (const order of orders) {
      const list = grouped.get(order.status);
      if (list) {
        list.push(order);
      }
    }
    return grouped;
  }, [orders]);

  const isLoading = ordersLoading || clientsLoading;

  if (ordersError) {
    return (
      <div className="p-6">
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <AlertTriangle className="w-10 h-10 text-destructive mb-3" />
          <p className="text-sm text-destructive font-medium mb-1">
            Erro ao carregar ordens de serviço
          </p>
          <p className="text-xs text-muted-foreground mb-4">{ordersError}</p>
          <button
            onClick={refetch}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Ordens de Serviço
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gerenciamento visual de todas as ordens
          </p>
        </div>
        <Link
          to="/ordens-servico/nova"
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Nova Ordem de Serviço
        </Link>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {colunas.map((coluna) => {
          const ordensColuna = ordersByStatus.get(coluna.status) ?? [];
          return (
            <div key={coluna.status} className="flex-shrink-0 w-80">
              <div className="bg-card rounded-lg border border-border overflow-hidden">
                <div className={`border-t-4 ${coluna.cor} p-4 bg-muted`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">
                      {coluna.titulo}
                    </h3>
                    <span className="px-2 py-1 bg-card rounded-full text-xs font-medium text-muted-foreground">
                      {isLoading ? "-" : ordensColuna.length}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-3 max-h-[calc(100vh-300px)] overflow-y-auto">
                  {isLoading ? (
                    <ColumnSkeleton />
                  ) : (
                    <>
                      {ordensColuna.map((ordem) => (
                        <OrderCard
                          key={ordem.id}
                          order={ordem}
                          clientName={clientMap.get(ordem.clientId)}
                        />
                      ))}
                      {ordensColuna.length === 0 && (
                        <div className="text-center py-8 text-sm text-muted-foreground">
                          Nenhuma ordem
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-card rounded-lg border border-border p-4">
        <div className="flex items-center gap-6 flex-wrap">
          <span className="text-sm font-medium text-foreground">Status:</span>
          {colunas.map((c) => (
            <div key={c.status} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${c.cor.replace("border-", "bg-")}`} />
              <span className="text-sm text-muted-foreground">{c.titulo}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function OrderCard({
  order,
  clientName,
}: {
  order: ServiceOrderResponse;
  clientName?: string;
}) {
  return (
    <Link
      to={`/ordens-servico/${order.id}`}
      className="block bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-sm font-semibold text-foreground">
          {order.code}
        </span>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Package className="w-3 h-3" />
          {order.items.length}
        </div>
      </div>

      <p className="text-sm font-medium text-foreground mb-1 truncate">
        {clientName ?? "Cliente não encontrado"}
      </p>

      <div className="flex items-center justify-between pt-3 border-t border-border">
        <span className="text-sm font-semibold text-foreground">
          {formatCurrency(order.financial.total)}
        </span>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          {TERMINAL_STATUSES.has(order.status)
            ? "Concluída"
            : timeAgo(order.createdAt)}
        </div>
      </div>
    </Link>
  );
}

function ColumnSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 2 }).map((_, i) => (
        <div
          key={i}
          className="bg-card border border-border rounded-lg p-4 space-y-3"
        >
          <div className="flex justify-between">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-6" />
          </div>
          <Skeleton className="h-4 w-32" />
          <div className="pt-3 border-t border-border">
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}
