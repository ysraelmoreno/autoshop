import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { Sparkles, ArrowRight } from "lucide-react";

interface WelcomeStepProps {
  onNext: () => void;
}

export function WelcomeStep({ onNext }: WelcomeStepProps) {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Sparkles className="size-8" />
        </div>
        <CardTitle className="text-2xl">Bem-vindo ao AutoCore</CardTitle>
        <CardDescription className="text-base">
          Vamos configurar sua oficina em poucos passos. Você criará sua primeira
          filial, convidará sua equipe e estará pronto para começar.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center text-sm text-muted-foreground">
        <p>O processo leva menos de 2 minutos.</p>
      </CardContent>
      <CardFooter className="flex justify-center">
        <Button onClick={onNext} size="lg">
          Começar
          <ArrowRight className="ml-2 size-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
