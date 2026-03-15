import { useState } from "react";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Plus } from "lucide-react";
import { useDepartments, useCreateDepartment } from "../hooks";
import { DepartmentTable } from "../components/DepartmentTable";
import { CreateDepartmentDialog } from "../components/CreateDepartmentDialog";

export function DepartamentosPage() {
  const { departments, loading, error, refetch } = useDepartments();
  const { submit, isSubmitting, error: createError } = useCreateDepartment();
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Departamentos</h1>
          <p className="text-muted-foreground">
            Gerencie os departamentos da sua empresa
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Novo departamento
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Departamentos cadastrados</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-muted-foreground py-8">
              Carregando...
            </p>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-destructive mb-2">{error}</p>
              <Button variant="outline" size="sm" onClick={refetch}>
                Tentar novamente
              </Button>
            </div>
          ) : (
            <DepartmentTable
              departments={departments}
              onToggleStatus={() => refetch()}
            />
          )}
        </CardContent>
      </Card>

      <CreateDepartmentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onCreated={() => refetch()}
        onSubmit={submit}
        isSubmitting={isSubmitting}
        error={createError}
      />
    </div>
  );
}
