import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { EmployeeTable } from "../components/EmployeeTable";
import { CreateEmployeeDialog } from "../components/CreateEmployeeDialog";
import { useEmployees, useCreateEmployee } from "../hooks";
import { employeeService } from "../services";
import type { EmployeeSummary } from "../types";

export function FuncionariosPage() {
  const { data: employees, isLoading, refetch } = useEmployees();
  const quickCreate = useCreateEmployee();
  const [showDialog, setShowDialog] = useState(false);

  async function handleToggleActive(emp: EmployeeSummary) {
    try {
      if (emp.isActive) {
        await employeeService.deactivate(emp.id);
      } else {
        await employeeService.activate(emp.id);
      }
      refetch();
    } catch {
      // silent — could add toast
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Funcionários
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Gerencie a equipe da oficina
          </p>
        </div>
        <Button onClick={() => setShowDialog(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Novo funcionário
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Equipe</CardTitle>
          <CardDescription>
            {employees.length} funcionário{employees.length !== 1 ? "s" : ""}{" "}
            cadastrado{employees.length !== 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EmployeeTable
            employees={employees}
            isLoading={isLoading}
            onToggleActive={handleToggleActive}
          />
        </CardContent>
      </Card>

      <CreateEmployeeDialog
        open={showDialog}
        onOpenChange={setShowDialog}
        onCreated={() => refetch()}
        onSubmit={quickCreate.submit}
        isSubmitting={quickCreate.isSubmitting}
        error={quickCreate.error}
      />
    </div>
  );
}
