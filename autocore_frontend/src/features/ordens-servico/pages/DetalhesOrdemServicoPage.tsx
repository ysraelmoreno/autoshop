import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Play,
  ClipboardCheck,
  Loader2,
  Package,
  Wrench,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Skeleton } from "../../../components/ui/skeleton";
import { serviceOrderService, clientService } from "../services";
import type { ServiceOrderResponse, ClientSummary } from "../types";
import { useAuth } from "../../auth/state/auth.context";

const STATUS_CONFIG: Record<
  string,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  DRAFT: { label: "Rascunho", variant: "secondary" },
  APPROVED: { label: "Aprovada", variant: "default" },
  IN_PROGRESS: { label: "Em Execução", variant: "default" },
  DONE: { label: "Finalizada", variant: "outline" },
  CANCELLED: { label: "Cancelada", variant: "destructive" },
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

type TransitionAction = {
  label: string;
  icon: React.ElementType;
  action: (id: string) => Promise<ServiceOrderResponse>;
  variant?: "default" | "destructive" | "outline";
  permission: string;
};

function getAllActions(status: string): TransitionAction[] {
  const actions: TransitionAction[] = [];
  switch (status) {
    case "DRAFT":
      actions.push({
        label: "Aprovar",
        icon: ClipboardCheck,
        action: serviceOrderService.approve,
        permission: "service-order:approve",
      });
      actions.push({
        label: "Cancelar",
        icon: XCircle,
        action: serviceOrderService.cancel,
        variant: "destructive",
        permission: "service-order:cancel",
      });
      break;
    case "APPROVED":
      actions.push({
        label: "Iniciar Execução",
        icon: Play,
        action: serviceOrderService.startProgress,
        permission: "service-order:manage",
      });
      actions.push({
        label: "Cancelar",
        icon: XCircle,
        action: serviceOrderService.cancel,
        variant: "destructive",
        permission: "service-order:cancel",
      });
      break;
    case "IN_PROGRESS":
      actions.push({
        label: "Concluir",
        icon: CheckCircle2,
        action: serviceOrderService.complete,
        permission: "service-order:manage",
      });
      actions.push({
        label: "Cancelar",
        icon: XCircle,
        action: serviceOrderService.cancel,
        variant: "destructive",
        permission: "service-order:cancel",
      });
      break;
  }
  return actions;
}

export function DetalhesOrdemServicoPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const [order, setOrder] = useState<ServiceOrderResponse | null>(null);
  const [client, setClient] = useState<ClientSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchOrder = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await serviceOrderService.getById(id);
      setOrder(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar OS");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  useEffect(() => {
    if (!order) return;
    clientService
      .list()
      .then((clients) => {
        const found = clients.find((c) => c.id === order.clientId);
        setClient(found ?? null);
      })
      .catch(() => {});
  }, [order?.clientId]);

  async function handleAction(action: TransitionAction) {
    if (!id) return;
    setActionLoading(action.label);
    try {
      const updated = await action.action(id);
      setOrder(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao executar ação");
    } finally {
      setActionLoading(null);
    }
  }

  if (isLoading) return <DetailSkeleton />;

  if (error || !order) {
    return (
      <div className="p-6">
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <AlertTriangle className="w-10 h-10 text-destructive mb-3" />
          <p className="text-sm text-destructive font-medium mb-1">
            {error ?? "Ordem de serviço não encontrada"}
          </p>
          <Button variant="outline" className="mt-4" onClick={() => navigate("/ordens-servico")}>
            <ArrowLeft className="w-4 h-4" /> Voltar
          </Button>
        </div>
      </div>
    );
  }

  const statusCfg = STATUS_CONFIG[order.status] ?? {
    label: order.status,
    variant: "secondary" as const,
  };
  const actions = getAllActions(order.status).filter((a) =>
    hasPermission(a.permission),
  );

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate("/ordens-servico")}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-foreground">
                {order.code}
              </h1>
              <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Criada em {formatDate(order.createdAt)}
            </p>
          </div>
        </div>

        {actions.length > 0 && (
          <div className="flex items-center gap-2">
            {actions.map((a) => {
              const Icon = a.icon;
              const loading = actionLoading === a.label;
              return (
                <Button
                  key={a.label}
                  variant={a.variant ?? "default"}
                  onClick={() => handleAction(a)}
                  disabled={!!actionLoading}
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                  {a.label}
                </Button>
              );
            })}
          </div>
        )}
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-lg p-4 space-y-1">
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
            Cliente
          </p>
          <p className="text-sm font-medium text-foreground">
            {client?.tradeName ?? client?.name ?? "Carregando..."}
          </p>
          {client && (
            <p className="text-xs text-muted-foreground font-mono">
              {client.document}
            </p>
          )}
        </div>
        <div className="bg-card border border-border rounded-lg p-4 space-y-1">
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
            Itens
          </p>
          <p className="text-sm font-medium text-foreground">
            {order.items.length} ite{order.items.length !== 1 ? "ns" : "m"}
          </p>
          <div className="flex gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Package className="w-3 h-3" />
              {order.items.filter((i) => i.type === "PART").length} peça(s)
            </span>
            <span className="flex items-center gap-1">
              <Wrench className="w-3 h-3" />
              {order.items.filter((i) => i.type === "SERVICE").length} serviço(s)
            </span>
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4 space-y-1">
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
            Total
          </p>
          <p className="text-xl font-semibold text-foreground">
            {formatCurrency(order.financial.total)}
          </p>
          {order.financial.discount > 0 && (
            <p className="text-xs text-muted-foreground">
              Subtotal: {formatCurrency(order.financial.subtotal)} | Desconto: -{formatCurrency(order.financial.discount)}
            </p>
          )}
        </div>
      </div>

      {/* Complaint & Intake */}
      {(order.complaint || order.odometer != null || order.fuelLevel || order.notes) && (
        <div className="bg-card rounded-lg border border-border p-4 space-y-3">
          <h2 className="text-sm font-semibold text-foreground">
            Recepção do Veículo
          </h2>
          {order.complaint && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Queixa</p>
              <p className="text-sm text-foreground">{order.complaint}</p>
            </div>
          )}
          <div className="flex gap-6 flex-wrap text-sm">
            {order.odometer != null && (
              <span className="text-muted-foreground">
                Km: <span className="text-foreground font-medium">{order.odometer.toLocaleString("pt-BR")}</span>
              </span>
            )}
            {order.fuelLevel && (
              <span className="text-muted-foreground">
                Combustível: <span className="text-foreground font-medium">{order.fuelLevel}</span>
              </span>
            )}
          </div>
          {order.notes && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Observações</p>
              <p className="text-sm text-foreground">{order.notes}</p>
            </div>
          )}
        </div>
      )}

      {/* Items table */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">
            Itens da Ordem
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Descrição
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Qtd
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Preço Unit.
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {order.items.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-8 text-center text-sm text-muted-foreground"
                  >
                    Nenhum item adicionado.
                  </td>
                </tr>
              ) : (
                order.items.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-muted/50 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm text-foreground">
                      {item.description}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="outline">
                        {item.type === "PART" ? (
                          <span className="flex items-center gap-1">
                            <Package className="w-3 h-3" /> Peça
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <Wrench className="w-3 h-3" /> Serviço
                          </span>
                        )}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-foreground text-right tabular-nums">
                      {item.quantity}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground text-right tabular-nums">
                      {formatCurrency(item.unitPrice)}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-foreground text-right tabular-nums">
                      {formatCurrency(item.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {order.items.length > 0 && (
              <tfoot className="border-t-2 border-border">
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-4 text-sm font-semibold text-foreground text-right"
                  >
                    Total
                  </td>
                  <td className="px-6 py-4 text-base font-semibold text-foreground text-right tabular-nums">
                    {formatCurrency(order.financial.total)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Metadata */}
      <div className="bg-card rounded-lg border border-border p-4">
        <div className="flex items-center gap-6 text-xs text-muted-foreground flex-wrap">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" /> Criada: {formatDate(order.createdAt)}
          </span>
          <span>ID: {order.id}</span>
          <span>Versão: {order.version}</span>
        </div>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <div className="flex items-center gap-4">
        <Skeleton className="w-10 h-10 rounded-md" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="bg-card border border-border rounded-lg p-4 space-y-2"
          >
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-5 w-28" />
          </div>
        ))}
      </div>
      <div className="bg-card rounded-lg border border-border p-6 space-y-4">
        <Skeleton className="h-4 w-32" />
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}
