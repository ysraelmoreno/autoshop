import { useState, useCallback } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { InviteDialog } from "../components/InviteDialog";
import { InvitesTable } from "../components/InvitesTable";
import { useInvites } from "../hooks/useInvites";
import { teamService } from "../services/team.service";
import type { CreateInviteDto, Invite } from "../types/team.types";

export function TeamPage() {
  const { invites, isLoading, error, refetch } = useInvites();
  const [showDialog, setShowDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const handleInviteSubmit = useCallback(
    async (dto: CreateInviteDto) => {
      setIsSubmitting(true);
      setSubmitError(null);
      try {
        const result = await teamService.createInvite(dto);
        return result;
      } catch (err) {
        setSubmitError(
          err instanceof Error ? err.message : "Erro ao enviar convite",
        );
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  const handleResend = useCallback(
    async (invite: Invite) => {
      setResendingId(invite.id);
      try {
        await teamService.resendInvite(invite.id);
        refetch();
      } catch {
        // could add toast
      } finally {
        setResendingId(null);
      }
    },
    [refetch],
  );

  const handleRevoke = useCallback(
    async (invite: Invite) => {
      setRevokingId(invite.id);
      try {
        await teamService.revokeInvite(invite.id);
        refetch();
      } catch {
        // could add toast
      } finally {
        setRevokingId(null);
      }
    },
    [refetch],
  );

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Equipe</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Gerencie convites e membros da equipe
          </p>
        </div>
        <Button onClick={() => setShowDialog(true)}>
          <UserPlus className="w-4 h-4 mr-2" />
          Convidar
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Convites</CardTitle>
          <CardDescription>
            {invites.length} convite{invites.length !== 1 ? "s" : ""}{" "}
            {invites.length === 1 ? "enviado" : "enviados"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <p className="text-sm text-destructive mb-4">{error}</p>
          )}
          <InvitesTable
            invites={invites}
            isLoading={isLoading}
            onResend={handleResend}
            onRevoke={handleRevoke}
            isResending={resendingId}
            isRevoking={revokingId}
          />
        </CardContent>
      </Card>

      <InviteDialog
        open={showDialog}
        onOpenChange={setShowDialog}
        onSubmit={handleInviteSubmit}
        isSubmitting={isSubmitting}
        error={submitError}
        onSuccess={refetch}
      />
    </div>
  );
}
