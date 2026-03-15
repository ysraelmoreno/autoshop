import { useState } from "react";
import {
  MoreHorizontal,
  RefreshCw,
  Trash2,
  Loader2,
} from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../components/ui/dropdown-menu";
import { Skeleton } from "../../../components/ui/skeleton";
import type { Invite } from "../services/invite.service";
import { inviteService } from "../services/invite.service";

const STATUS_MAP: Record<
  Invite["status"],
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  pending: { label: "Pendente", variant: "default" },
  accepted: { label: "Aceito", variant: "secondary" },
  revoked: { label: "Revogado", variant: "destructive" },
  expired: { label: "Expirado", variant: "outline" },
};

interface InvitesTableProps {
  tenantId: string;
  invites: Invite[];
  isLoading: boolean;
  onRefresh: () => void;
}

export function InvitesTable({
  tenantId,
  invites,
  isLoading,
  onRefresh,
}: InvitesTableProps) {
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  async function handleRevoke(inviteId: string) {
    setActionLoading(inviteId);
    try {
      await inviteService.revoke(tenantId, inviteId);
      onRefresh();
    } finally {
      setActionLoading(null);
    }
  }

  async function handleResend(inviteId: string) {
    setActionLoading(inviteId);
    try {
      await inviteService.resend(tenantId, inviteId);
      onRefresh();
    } finally {
      setActionLoading(null);
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (invites.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <p className="text-muted-foreground">Nenhum convite enviado</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>E-mail</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Expira em</TableHead>
          <TableHead>Criado em</TableHead>
          <TableHead className="w-12" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {invites.map((invite) => {
          const statusInfo = STATUS_MAP[invite.status];
          return (
            <TableRow key={invite.id}>
              <TableCell className="font-medium">{invite.email}</TableCell>
              <TableCell>
                <Badge variant="outline" className="text-xs">
                  {invite.roleName}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant={statusInfo.variant} className="text-xs">
                  {statusInfo.label}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground text-sm">
                {new Date(invite.expiresAt).toLocaleDateString("pt-BR")}
              </TableCell>
              <TableCell className="text-muted-foreground text-sm">
                {new Date(invite.createdAt).toLocaleDateString("pt-BR")}
              </TableCell>
              <TableCell>
                {invite.status === "pending" && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="size-8">
                        {actionLoading === invite.id ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <MoreHorizontal className="size-4" />
                        )}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => handleResend(invite.id)}
                      >
                        <RefreshCw className="mr-2 size-4" />
                        Reenviar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleRevoke(invite.id)}
                      >
                        <Trash2 className="mr-2 size-4" />
                        Revogar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
