import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Label } from "../../../components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { accountService } from "../services/account.service";
import type {
  TenantOption,
  RoleOption,
  AccountMembership,
} from "../types/account.types";

interface AddMembershipDialogProps {
  userId: string;
  existingTenantIds: string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}

export function AddMembershipDialog({
  userId,
  existingTenantIds,
  open,
  onOpenChange,
  onCreated,
}: AddMembershipDialogProps) {
  const [tenants, setTenants] = useState<TenantOption[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingTenants, setIsLoadingTenants] = useState(false);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTenants = useCallback(async () => {
    setIsLoadingTenants(true);
    try {
      const all = await accountService.listTenants();
      setTenants(all.filter((t) => !existingTenantIds.includes(t.id)));
    } catch {
      setError("Erro ao carregar tenants");
    } finally {
      setIsLoadingTenants(false);
    }
  }, [existingTenantIds]);

  useEffect(() => {
    if (open) {
      fetchTenants();
      setSelectedTenantId("");
      setSelectedRoleId("");
      setRoles([]);
      setError(null);
    }
  }, [open, fetchTenants]);

  useEffect(() => {
    if (!selectedTenantId) {
      setRoles([]);
      setSelectedRoleId("");
      return;
    }

    let cancelled = false;
    setIsLoadingRoles(true);

    accountService
      .listRoles(selectedTenantId)
      .then((r) => {
        if (!cancelled) {
          setRoles(r);
          setSelectedRoleId("");
        }
      })
      .catch(() => {
        if (!cancelled) setError("Erro ao carregar roles");
      })
      .finally(() => {
        if (!cancelled) setIsLoadingRoles(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedTenantId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedTenantId || !selectedRoleId) return;

    setError(null);
    setIsSubmitting(true);

    try {
      await accountService.addMembership(userId, {
        tenantId: selectedTenantId,
        roleId: selectedRoleId,
      });
      onOpenChange(false);
      onCreated();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao adicionar ao tenant",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar a tenant</DialogTitle>
          <DialogDescription>
            Associe este usuário a um novo tenant com uma role específica.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Tenant</Label>
            {isLoadingTenants ? (
              <p className="text-sm text-muted-foreground">Carregando...</p>
            ) : tenants.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum tenant disponível
              </p>
            ) : (
              <Select
                value={selectedTenantId}
                onValueChange={setSelectedTenantId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um tenant" />
                </SelectTrigger>
                <SelectContent>
                  {tenants.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.tradeName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="space-y-2">
            <Label>Role</Label>
            {!selectedTenantId ? (
              <p className="text-sm text-muted-foreground">
                Selecione um tenant primeiro
              </p>
            ) : isLoadingRoles ? (
              <p className="text-sm text-muted-foreground">Carregando...</p>
            ) : roles.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhuma role disponível neste tenant
              </p>
            ) : (
              <Select
                value={selectedRoleId}
                onValueChange={setSelectedRoleId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={
                isSubmitting || !selectedTenantId || !selectedRoleId
              }
            >
              {isSubmitting && (
                <Loader2 className="mr-2 size-4 animate-spin" />
              )}
              Adicionar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
