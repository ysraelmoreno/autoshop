import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { Skeleton } from "../../../components/ui/skeleton";
import type { CustomerVehicleSummary } from "../types";

interface ClientVehiclesTableProps {
  vehicles: CustomerVehicleSummary[];
  isLoading: boolean;
}

const mileageFmt = new Intl.NumberFormat("pt-BR");

export function ClientVehiclesTable({
  vehicles,
  isLoading,
}: ClientVehiclesTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (vehicles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <p className="text-sm text-muted-foreground">
          Nenhum veículo cadastrado para este cliente
        </p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Placa</TableHead>
          <TableHead>Marca</TableHead>
          <TableHead>Modelo</TableHead>
          <TableHead>Ano</TableHead>
          <TableHead>Cor</TableHead>
          <TableHead>KM</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {vehicles.map((v) => (
          <TableRow key={v.id}>
            <TableCell className="font-mono font-medium">{v.plate}</TableCell>
            <TableCell>{v.brand}</TableCell>
            <TableCell>{v.model}</TableCell>
            <TableCell>{v.year}</TableCell>
            <TableCell className="text-muted-foreground">
              {v.color ?? "—"}
            </TableCell>
            <TableCell className="text-muted-foreground">
              {v.mileage != null ? `${mileageFmt.format(v.mileage)} km` : "—"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
