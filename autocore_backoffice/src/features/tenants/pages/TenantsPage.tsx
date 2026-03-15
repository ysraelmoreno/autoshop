import { useNavigate } from "react-router";
import { Building2, Plus } from "lucide-react";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { useTenants } from "../hooks/useTenants";
import { TenantsTable } from "../components/TenantsTable";

export function TenantsPage() {
  const navigate = useNavigate();
  const { tenants, isLoading, error, refetch } = useTenants();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tenants</h1>
          <p className="text-muted-foreground">
            Gerencie as oficinas cadastradas na plataforma
          </p>
        </div>
        <Button onClick={() => navigate("/tenants/new")}>
          <Plus className="mr-2 size-4" />
          Novo tenant
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
          <Button
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={refetch}
          >
            Tentar novamente
          </Button>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Building2 className="size-5 text-muted-foreground" />
            <div>
              <CardTitle>Oficinas cadastradas</CardTitle>
              <CardDescription>
                {isLoading
                  ? "Carregando..."
                  : `${tenants.length} ${tenants.length === 1 ? "tenant" : "tenants"}`}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <TenantsTable tenants={tenants} isLoading={isLoading} />
        </CardContent>
      </Card>
    </div>
  );
}
