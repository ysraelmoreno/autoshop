import { MoreHorizontal, RefreshCw, Trash2 } from "lucide-react";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../components/ui/dropdown-menu";
import { Skeleton } from "../../../components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import {
  INVITE_STATUS_LABELS,
  TEAM_ROLE_LABELS,
  type Invite,
  type InviteStatus,
  type TeamRole,
} from "../types/team.types";

interface InvitesTableProps {
  invites: Invite[];
  isLoading: boolean;
  onResend: (invite: Invite) => void;
  onRevoke: (invite: Invite) => void;
  isResending?: string | null;
  isRevoking?: string | null;
}

const STATUS_VARIANTS: Record<InviteStatus, "default" | "secondary" | "outline" | "destructive"> = {
  pending: "default",
  accepted: "secondary",
  revoked: "outline",
  expired: "destructive",
};

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

export function InvitesTable({
  invites,
  isLoading,
  onResend,
  onRevoke,
  isResending,
  isRevoking,
}: InvitesTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (invites.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Nenhum convite pendente. Use o botão &quot;Convidar&quot; para
          adicionar membros à equipe.
        </p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>E-mail</TableHead>
          <TableHead>Função</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Expira em</TableHead>
          <TableHead className="w-[80px]">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invites.map((invite) => (
          <TableRow key={invite.id}>
            <TableCell className="font-medium">{invite.email}</TableCell>
            <TableCell>
              {TEAM_ROLE_LABELS[invite.roleName as TeamRole] ?? invite.roleName}
            </TableCell>
            <TableCell>
              <Badge variant={STATUS_VARIANTS[invite.status] ?? "outline"}>
                {INVITE_STATUS_LABELS[invite.status]}
              </Badge>
            </TableCell>
            <TableCell className="text-muted-foreground text-sm">
              {formatDate(invite.expiresAt)}
            </TableCell>
            <TableCell>
              {invite.status === "pending" && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => onResend(invite)}
                      disabled={isResending === invite.id}
                    >
                      <RefreshCw
                        className={`mr-2 h-4 w-4 ${isResending === invite.id ? "animate-spin" : ""}`}
                      />
                      Reenviar convite
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => onRevoke(invite)}
                      disabled={isRevoking === invite.id}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Revogar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
