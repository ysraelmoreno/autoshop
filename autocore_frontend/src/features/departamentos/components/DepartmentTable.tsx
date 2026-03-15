import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { DEPARTMENT_TYPE_LABELS, type DepartmentSummary } from "../types";
import { departmentService } from "../services";

interface DepartmentTableProps {
  departments: DepartmentSummary[];
  onToggleStatus: (id: string, isActive: boolean) => void;
}

export function DepartmentTable({
  departments,
  onToggleStatus,
}: DepartmentTableProps) {
  async function handleToggle(dept: DepartmentSummary) {
    try {
      if (dept.isActive) {
        await departmentService.deactivate(dept.id);
      } else {
        await departmentService.activate(dept.id);
      }
      onToggleStatus(dept.id, !dept.isActive);
    } catch {
      /* let parent refetch */
    }
  }

  if (departments.length === 0) {
    return (
      <p className="text-center text-muted-foreground py-8">
        Nenhum departamento cadastrado.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>Tipo</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {departments.map((dept) => (
          <TableRow key={dept.id}>
            <TableCell className="font-medium">{dept.name}</TableCell>
            <TableCell>
              <Badge variant="outline">
                {DEPARTMENT_TYPE_LABELS[dept.type] ?? dept.type}
              </Badge>
            </TableCell>
            <TableCell>
              <Badge variant={dept.isActive ? "default" : "secondary"}>
                {dept.isActive ? "Ativo" : "Inativo"}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
              <Button
                size="sm"
                variant={dept.isActive ? "destructive" : "default"}
                onClick={() => handleToggle(dept)}
              >
                {dept.isActive ? "Desativar" : "Ativar"}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
