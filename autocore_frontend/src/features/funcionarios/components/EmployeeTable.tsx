import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Skeleton } from "../../../components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { POSITION_LABELS, type EmployeeSummary } from "../types";
import type { EmployeePosition } from "../types";

interface EmployeeTableProps {
  employees: EmployeeSummary[];
  isLoading: boolean;
  onToggleActive: (employee: EmployeeSummary) => void;
}

export function EmployeeTable({
  employees,
  isLoading,
  onToggleActive,
}: EmployeeTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Nenhum funcionário cadastrado ainda.
        </p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>Cargo</TableHead>
          <TableHead>Especialidades</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="w-[100px]">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {employees.map((emp) => (
          <TableRow key={emp.id}>
            <TableCell className="font-medium">{emp.displayName}</TableCell>
            <TableCell>
              {POSITION_LABELS[emp.position as EmployeePosition] ??
                emp.position}
            </TableCell>
            <TableCell>
              {emp.specializations.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {emp.specializations.map((s) => (
                    <Badge key={s} variant="secondary" className="text-xs">
                      {s}
                    </Badge>
                  ))}
                </div>
              ) : (
                <span className="text-muted-foreground text-sm">—</span>
              )}
            </TableCell>
            <TableCell>
              <Badge variant={emp.isActive ? "default" : "outline"}>
                {emp.isActive ? "Ativo" : "Inativo"}
              </Badge>
            </TableCell>
            <TableCell>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onToggleActive(emp)}
              >
                {emp.isActive ? "Desativar" : "Ativar"}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
