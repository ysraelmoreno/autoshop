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
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { Building2, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { onboardingService } from "../services/onboarding.service";
import type { CreateBranchDto } from "../services/onboarding.service";

interface BranchStepProps {
  onNext: () => void;
  onBack: () => void;
}

const INITIAL_FORM: CreateBranchDto = {
  name: "",
  street: "",
  number: "",
  neighborhood: "",
  city: "",
  state: "",
  zipCode: "",
  phone: "",
};

export function BranchStep({ onNext, onBack }: BranchStepProps) {
  const [form, setForm] = useState<CreateBranchDto>(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [featureUnavailable, setFeatureUnavailable] = useState(false);

  function updateField<K extends keyof CreateBranchDto>(
    key: K,
    value: CreateBranchDto[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError(null);
    setFeatureUnavailable(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFeatureUnavailable(false);

    const required = ["name", "street", "number", "neighborhood", "city", "state", "zipCode", "phone"];
    const missing = required.filter((k) => !form[k as keyof CreateBranchDto]?.toString().trim());
    if (missing.length > 0) {
      setError("Preencha todos os campos obrigatórios.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onboardingService.createBranch(form);
      onNext();
    } catch {
      setFeatureUnavailable(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <div className="mb-2 flex items-center gap-2">
          <Building2 className="size-5 text-primary" />
          <CardTitle>Primeira filial</CardTitle>
        </div>
        <CardDescription>
          Cadastre a primeira unidade da sua oficina. Você poderá adicionar mais
          filiais depois.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {featureUnavailable && (
            <Alert variant="default">
              <AlertDescription>
                Funcionalidade em breve. Você pode pular esta etapa e continuar.
              </AlertDescription>
            </Alert>
          )}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="space-y-2">
            <Label htmlFor="branch-name">Nome da filial</Label>
            <Input
              id="branch-name"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Ex: Matriz"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-2">
              <Label htmlFor="branch-street">Rua</Label>
              <Input
                id="branch-street"
                value={form.street}
                onChange={(e) => updateField("street", e.target.value)}
                placeholder="Nome da rua"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="branch-number">Número</Label>
              <Input
                id="branch-number"
                value={form.number}
                onChange={(e) => updateField("number", e.target.value)}
                placeholder="123"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="branch-neighborhood">Bairro</Label>
              <Input
                id="branch-neighborhood"
                value={form.neighborhood}
                onChange={(e) => updateField("neighborhood", e.target.value)}
                placeholder="Centro"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="branch-city">Cidade</Label>
              <Input
                id="branch-city"
                value={form.city}
                onChange={(e) => updateField("city", e.target.value)}
                placeholder="São Paulo"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="branch-state">Estado</Label>
              <Input
                id="branch-state"
                value={form.state}
                onChange={(e) => updateField("state", e.target.value)}
                placeholder="SP"
                maxLength={2}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="branch-zipCode">CEP</Label>
            <Input
              id="branch-zipCode"
              value={form.zipCode}
              onChange={(e) => updateField("zipCode", e.target.value)}
              placeholder="00000-000"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="branch-phone">Telefone</Label>
            <Input
              id="branch-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="(11) 99999-9999"
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button type="button" variant="outline" onClick={onBack}>
            <ArrowLeft className="mr-2 size-4" />
            Voltar
          </Button>
          {featureUnavailable ? (
            <Button type="button" onClick={onNext}>
              Pular
              <ArrowRight className="ml-2 size-4" />
            </Button>
          ) : (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <ArrowRight className="mr-2 size-4" />
              )}
              Continuar
            </Button>
          )}
        </CardFooter>
      </form>
    </Card>
  );
}
