import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { Badge } from "../../../components/ui/badge";
import { Skeleton } from "../../../components/ui/skeleton";
import type { ClientServiceOrder, ServiceOrderStatus } from "../types";

interface ClientOrdersTableProps {
  orders: ClientServiceOrder[];
  isLoading: boolean;
}

const STATUS_LABEL: Record<ServiceOrderStatus, string> = {
  DRAFT: "Rascunho",
  APPROVED: "Aprovada",
  IN_PROGRESS: "Em execução",
  DONE: "Finalizada",
  CANCELLED: "Cancelada",
};

const STATUS_VARIANT: Record<ServiceOrderStatus, string> = {
  DRAFT: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  APPROVED:
    "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  IN_PROGRESS:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  DONE: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  CANCELLED:
    "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

const currencyFmt = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const dateFmt = new Intl.DateTimeFormat("pt-BR");

export function ClientOrdersTable({
  orders,
  isLoading,
}: ClientOrdersTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <p className="text-sm text-muted-foreground">
          Nenhuma ordem de serviço encontrada para este cliente
        </p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>OS</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Reclamação</TableHead>
          <TableHead>Valor</TableHead>
          <TableHead>Data</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="font-mono font-medium">
              {order.code}
            </TableCell>
            <TableCell>
              <Badge
                variant="outline"
                className={STATUS_VARIANT[order.status]}
              >
                {STATUS_LABEL[order.status]}
              </Badge>
            </TableCell>
            <TableCell className="max-w-48 truncate text-muted-foreground">
              {order.complaint ?? "—"}
            </TableCell>
            <TableCell>
              {currencyFmt.format(order.financial.total)}
            </TableCell>
            <TableCell className="text-muted-foreground">
              {dateFmt.format(new Date(order.createdAt))}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
