import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import {
  ArrowLeft,
  Building2,
  Mail,
  Plus,
} from "lucide-react";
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
import { tenantService } from "../services/tenant.service";
import type { Tenant } from "../types/tenant.types";
import { useInvites } from "../hooks/useInvites";
import { InvitesTable } from "../components/InvitesTable";
import { InviteDialog } from "../components/InviteDialog";

export function TenantDetailPage() {
  const { tenantId } = useParams<{ tenantId: string }>();
  const navigate = useNavigate();

  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

  const {
    invites,
    isLoading: invitesLoading,
    error: invitesError,
    refetch: refetchInvites,
  } = useInvites(tenantId);

  const fetchTenant = useCallback(async () => {
    if (!tenantId) return;
    setIsLoading(true);
    try {
      const data = await tenantService.getById(tenantId);
      setTenant(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar tenant",
      );
    } finally {
      setIsLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    fetchTenant();
  }, [fetchTenant]);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (error || !tenant) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertDescription>{error ?? "Tenant não encontrado"}</AlertDescription>
        </Alert>
        <Button
          variant="ghost"
          className="mt-4"
          onClick={() => navigate("/tenants")}
        >
          <ArrowLeft className="mr-2 size-4" />
          Voltar
        </Button>
      </div>
    );
  }

  const pendingCount = invites.filter((i) => i.status === "pending").length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/tenants")}
        >
          <ArrowLeft className="size-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {tenant.tradeName}
          </h1>
          <p className="text-muted-foreground">{tenant.legalName}</p>
        </div>
      </div>

      {/* Tenant info */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Building2 className="size-5 text-muted-foreground" />
            <CardTitle>Informações do tenant</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
            <div>
              <dt className="text-muted-foreground">CNPJ/CPF</dt>
              <dd className="font-mono">{tenant.taxId}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Tipo</dt>
              <dd>{tenant.legalType}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">País</dt>
              <dd>{tenant.country}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Features</dt>
              <dd className="flex flex-wrap gap-1">
                {tenant.enabledFeatures.map((f) => (
                  <Badge key={f} variant="secondary" className="text-xs">
                    {f}
                  </Badge>
                ))}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* Invites */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mail className="size-5 text-muted-foreground" />
              <div>
                <CardTitle>Convites</CardTitle>
                <CardDescription>
                  {invitesLoading
                    ? "Carregando..."
                    : `${invites.length} convites (${pendingCount} pendentes)`}
                </CardDescription>
              </div>
            </div>
            <Button onClick={() => setInviteDialogOpen(true)}>
              <Plus className="mr-2 size-4" />
              Convidar
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {invitesError && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{invitesError}</AlertDescription>
            </Alert>
          )}
          <InvitesTable
            tenantId={tenantId!}
            invites={invites}
            isLoading={invitesLoading}
            onRefresh={refetchInvites}
          />
        </CardContent>
      </Card>

      {tenantId && (
        <InviteDialog
          tenantId={tenantId}
          open={inviteDialogOpen}
          onOpenChange={setInviteDialogOpen}
          onCreated={refetchInvites}
        />
      )}
    </div>
  );
}
