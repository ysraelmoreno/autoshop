import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { CheckCircle2, Loader2 } from "lucide-react";
import { onboardingService } from "../services/onboarding.service";
import { useAuth } from "../../auth/state/auth.context";

export function CompletionStep() {
  const navigate = useNavigate();
  const { setOnboardingCompleted } = useAuth();
  const [isCompleting, setIsCompleting] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function complete() {
      try {
        await onboardingService.completeOnboarding();
        if (!cancelled) {
          setOnboardingCompleted(true);
          setIsCompleting(false);
        }
      } catch {
        if (!cancelled) {
          setError("Não foi possível finalizar. Tente novamente.");
          setIsCompleting(false);
        }
      }
    }

    complete();
    return () => {
      cancelled = true;
    };
  }, [setOnboardingCompleted]);

  function handleGoToDashboard() {
    navigate("/", { replace: true });
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <CheckCircle2 className="size-8" />
        </div>
        <CardTitle className="text-2xl">Tudo pronto!</CardTitle>
        <CardDescription className="text-base">
          Sua oficina está configurada. Você já pode começar a usar o AutoCore.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {isCompleting && (
          <div className="flex items-center justify-center gap-2 py-4 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
            <span>Finalizando configuração...</span>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-center">
        <Button
          size="lg"
          onClick={handleGoToDashboard}
          disabled={isCompleting}
        >
          Ir para o dashboard
        </Button>
      </CardFooter>
    </Card>
  );
}
