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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { useLastOrders } from "../hooks";
import type { ServiceOrderStatus } from "../types";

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

function SkeletonRows() {
  return Array.from({ length: 5 }, (_, i) => (
    <TableRow key={i}>
      <TableCell>
        <Skeleton className="h-4 w-20" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-20" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-5 w-24" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-24" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-20" />
      </TableCell>
    </TableRow>
  ));
}

export function LastOrdersTable() {
  const { data: orders, isLoading, error, refetch } = useLastOrders();

  return (
    <Card className="lg:col-span-2 gap-0 overflow-hidden">
      <CardHeader className="border-b px-6 py-4">
        <CardTitle className="text-base font-semibold">
          Últimas ordens de serviço
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {error ? (
          <div className="flex flex-col items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
            <p>Erro ao carregar ordens</p>
            <button
              type="button"
              onClick={refetch}
              className="text-primary underline underline-offset-4 hover:text-primary/80"
            >
              Tentar novamente
            </button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">OS</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Data</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <SkeletonRows />
              ) : orders?.length ? (
                orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="pl-6 font-medium">
                      {order.code}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {order.clientId.slice(0, 8)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={STATUS_VARIANT[order.status]}
                      >
                        {STATUS_LABEL[order.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>{currencyFmt.format(order.financial.total)}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {dateFmt.format(new Date(order.createdAt))}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-8 text-center text-muted-foreground"
                  >
                    Nenhuma ordem de serviço encontrada
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
