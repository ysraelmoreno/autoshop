import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Badge } from "../../../components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { Users, ArrowRight, ArrowLeft, Loader2, Plus } from "lucide-react";
import { onboardingService } from "../services/onboarding.service";
import {
  type TeamRole,
  TEAM_ROLES,
  TEAM_ROLE_LABELS,
} from "../types/onboarding.types";

interface TeamStepProps {
  onNext: () => void;
  onBack: () => void;
}

interface InvitedEmail {
  email: string;
  roleName: TeamRole;
}

export function TeamStep({ onNext, onBack }: TeamStepProps) {
  const [email, setEmail] = useState("");
  const [roleName, setRoleName] = useState<TeamRole>("STAFF");
  const [invitedEmails, setInvitedEmails] = useState<InvitedEmail[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAddInvite(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setError("Informe um e-mail válido.");
      return;
    }
    if (invitedEmails.some((i) => i.email === trimmed)) {
      setError("Este e-mail já foi adicionado.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onboardingService.inviteTeamMember({
        email: trimmed,
        roleName,
      });
      setInvitedEmails((prev) => [...prev, { email: trimmed, roleName }]);
      setEmail("");
      setRoleName("STAFF");
    } catch (err) {
      setError("Não foi possível enviar o convite. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSkip() {
    onNext();
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <div className="mb-2 flex items-center gap-2">
          <Users className="size-5 text-primary" />
          <CardTitle>Convide sua equipe</CardTitle>
        </div>
        <CardDescription>
          Adicione os e-mails das pessoas que farão parte da sua equipe. Elas
          receberão um convite por e-mail.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <form onSubmit={handleAddInvite} className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-2">
            <Label htmlFor="invite-email">E-mail</Label>
            <Input
              id="invite-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              placeholder="colaborador@exemplo.com"
            />
          </div>
          <div className="w-full space-y-2 sm:w-36">
            <Label htmlFor="invite-role">Função</Label>
            <Select
              value={roleName}
              onValueChange={(v) => setRoleName(v as TeamRole)}
            >
              <SelectTrigger id="invite-role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TEAM_ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {TEAM_ROLE_LABELS[r]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Plus className="size-4" />
            )}
          </Button>
        </form>
        {invitedEmails.length > 0 && (
          <div className="space-y-2">
            <Label>Convites enviados</Label>
            <ul className="flex flex-wrap gap-2">
              {invitedEmails.map(({ email: e, roleName: r }) => (
                <Badge
                  key={e}
                  variant="secondary"
                  className="flex items-center gap-1"
                >
                  {e} ({TEAM_ROLE_LABELS[r]})
                </Badge>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button type="button" variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 size-4" />
          Voltar
        </Button>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={handleSkip}>
            Pular
          </Button>
          <Button onClick={onNext}>
            Continuar
            <ArrowRight className="ml-2 size-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
