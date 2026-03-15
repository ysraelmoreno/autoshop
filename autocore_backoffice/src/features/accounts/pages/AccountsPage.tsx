import { Users } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { Button } from "../../../components/ui/button";
import { useAccounts } from "../hooks/useAccounts";
import { AccountsTable } from "../components/AccountsTable";

export function AccountsPage() {
  const { accounts, isLoading, error, refetch } = useAccounts();

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Contas</h1>
        <p className="text-muted-foreground">
          Visualize as contas registradas na plataforma
        </p>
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
            <Users className="size-5 text-muted-foreground" />
            <div>
              <CardTitle>Contas registradas</CardTitle>
              <CardDescription>
                {isLoading
                  ? "Carregando..."
                  : `${accounts.length} ${accounts.length === 1 ? "conta" : "contas"}`}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <AccountsTable accounts={accounts} isLoading={isLoading} />
        </CardContent>
      </Card>
    </div>
  );
}
