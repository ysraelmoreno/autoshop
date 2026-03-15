import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Label } from "../../../components/ui/label";
import { Skeleton } from "../../../components/ui/skeleton";

interface EmployeeOption {
  id: string;
  displayName: string;
  position: string;
}

const POSITION_LABELS: Record<string, string> = {
  MECHANIC: "Mecânico",
  ELECTRICIAN: "Eletricista",
  BODY_SHOP: "Funileiro",
  PAINTER: "Pintor",
  DIAGNOSTICIAN: "Diagnosticador",
  ATTENDANT: "Atendente",
  MANAGER: "Gerente",
};

interface EmployeeSelectorProps {
  employees: EmployeeOption[];
  isLoading: boolean;
  value: string;
  onValueChange: (value: string) => void;
}

export function EmployeeSelector({
  employees,
  isLoading,
  value,
  onValueChange,
}: EmployeeSelectorProps) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="employee-select">Técnico responsável (opcional)</Label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger id="employee-select" className="w-full">
          <SelectValue placeholder="Selecione um técnico" />
        </SelectTrigger>
        <SelectContent>
          {employees.map((emp) => (
            <SelectItem key={emp.id} value={emp.id}>
              <span className="flex items-center gap-2">
                <span>{emp.displayName}</span>
                <span className="text-xs text-muted-foreground">
                  {POSITION_LABELS[emp.position] ?? emp.position}
                </span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
