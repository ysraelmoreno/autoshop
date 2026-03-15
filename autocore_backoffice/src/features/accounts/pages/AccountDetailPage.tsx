import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, User, Building2, Plus } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Badge } from "../../../components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { Skeleton } from "../../../components/ui/skeleton";
import { useAccount } from "../hooks/useAccount";
import { accountService } from "../services/account.service";
import { MembershipsTable } from "../components/MembershipsTable";
import { AddMembershipDialog } from "../components/AddMembershipDialog";

export function AccountDetailPage() {
  const { accountId } = useParams<{ accountId: string }>();
  const navigate = useNavigate();
  const { account, isLoading, error, refetch } = useAccount(accountId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  async function handleRemove(membershipId: string) {
    if (!accountId) return;
    setRemoveError(null);
    try {
      await accountService.removeMembership(accountId, membershipId);
      await refetch();
    } catch (err) {
      setRemoveError(
        err instanceof Error ? err.message : "Erro ao remover associação",
      );
    }
  }

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (error || !account) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertDescription>{error ?? "Conta não encontrada"}</AlertDescription>
        </Alert>
        <Button
          variant="ghost"
          className="mt-4"
          onClick={() => navigate("/accounts")}
        >
          <ArrowLeft className="mr-2 size-4" />
          Voltar
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/accounts")}
        >
          <ArrowLeft className="size-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {account.email}
          </h1>
          <p className="text-muted-foreground">
            Criada em{" "}
            {new Date(account.createdAt).toLocaleDateString("pt-BR")}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="size-5 text-muted-foreground" />
            <CardTitle>Informações da conta</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-4 text-sm md:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">E-mail</dt>
              <dd className="font-mono">{account.email}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">ID</dt>
              <dd className="font-mono text-xs">{account.id}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Tenants</dt>
              <dd>
                <Badge variant="secondary">
                  {account.memberships.length}
                </Badge>
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="size-5 text-muted-foreground" />
              <div>
                <CardTitle>Tenants associados</CardTitle>
                <CardDescription>
                  {account.memberships.length}{" "}
                  {account.memberships.length === 1
                    ? "associação"
                    : "associações"}
                </CardDescription>
              </div>
            </div>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="mr-2 size-4" />
              Adicionar a tenant
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {removeError && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{removeError}</AlertDescription>
            </Alert>
          )}
          <MembershipsTable
            memberships={account.memberships}
            isLoading={false}
            onRemove={handleRemove}
          />
        </CardContent>
      </Card>

      {accountId && (
        <AddMembershipDialog
          userId={accountId}
          existingTenantIds={account.memberships.map((m) => m.tenantId)}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onCreated={refetch}
        />
      )}
    </div>
  );
}
