import { useState } from "react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Separator } from "../../../components/ui/separator";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { Loader2, UserPlus } from "lucide-react";
import { Switch } from "../../../components/ui/switch";
import {
  LEGAL_TYPES,
  FEATURE_PRESETS,
  type CreateTenantDto,
} from "../types/tenant.types";

interface TenantFormProps {
  onSubmit: (dto: CreateTenantDto) => Promise<void>;
  isSubmitting: boolean;
  error: string | null;
}

export function TenantForm({ onSubmit, isSubmitting, error }: TenantFormProps) {
  const [legalName, setLegalName] = useState("");
  const [tradeName, setTradeName] = useState("");
  const [taxId, setTaxId] = useState("");
  const [legalType, setLegalType] = useState("");
  const [country, setCountry] = useState("BR");
  const [timezone, setTimezone] = useState("America/Sao_Paulo");
  const [currency, setCurrency] = useState("BRL");
  const [language, setLanguage] = useState("pt-BR");
  const [preset, setPreset] = useState("OFICINA_MECANICA");

  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [complement, setComplement] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipCode, setZipCode] = useState("");

  const [createOwner, setCreateOwner] = useState(true);
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");

  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  function validate(): boolean {
    const errors: Record<string, string> = {};
    if (!legalName.trim()) errors.legalName = "Razão social é obrigatória";
    if (!tradeName.trim()) errors.tradeName = "Nome fantasia é obrigatório";
    if (!taxId.trim()) errors.taxId = "CNPJ/CPF é obrigatório";
    if (!legalType) errors.legalType = "Tipo jurídico é obrigatório";
    if (createOwner) {
      if (!ownerEmail.trim()) errors.ownerEmail = "E-mail do admin é obrigatório";
      if (!ownerPassword.trim()) errors.ownerPassword = "Senha é obrigatória";
      else if (ownerPassword.length < 6)
        errors.ownerPassword = "Senha deve ter no mínimo 6 caracteres";
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const dto: CreateTenantDto = {
      legalName: legalName.trim(),
      tradeName: tradeName.trim(),
      taxId: taxId.trim(),
      legalType,
      country,
      timezone,
      currency,
      language,
      preset,
    };

    if (createOwner && ownerEmail.trim() && ownerPassword.trim()) {
      dto.owner = {
        email: ownerEmail.trim(),
        password: ownerPassword,
      };
    }

    const hasAddress = street || number || neighborhood || city || state || zipCode;
    if (hasAddress) {
      dto.headquartersAddress = {
        street,
        number,
        complement: complement || null,
        neighborhood,
        city,
        state,
        zipCode,
        country,
      };
    }

    const hasContact = contactName || contactEmail || contactPhone;
    if (hasContact) {
      dto.primaryContact = {
        name: contactName,
        email: contactEmail,
        phone: contactPhone,
      };
    }

    await onSubmit(dto);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados da empresa</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="legalName">Razão social *</Label>
              <Input
                id="legalName"
                value={legalName}
                onChange={(e) => setLegalName(e.target.value)}
                placeholder="Razão social da empresa"
              />
              {validationErrors.legalName && (
                <p className="text-sm text-destructive">
                  {validationErrors.legalName}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="tradeName">Nome fantasia *</Label>
              <Input
                id="tradeName"
                value={tradeName}
                onChange={(e) => setTradeName(e.target.value)}
                placeholder="Nome fantasia"
              />
              {validationErrors.tradeName && (
                <p className="text-sm text-destructive">
                  {validationErrors.tradeName}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="taxId">CNPJ/CPF *</Label>
              <Input
                id="taxId"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                placeholder="00.000.000/0000-00"
              />
              {validationErrors.taxId && (
                <p className="text-sm text-destructive">
                  {validationErrors.taxId}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Tipo jurídico *</Label>
              <Select value={legalType} onValueChange={setLegalType}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  {LEGAL_TYPES.map((lt) => (
                    <SelectItem key={lt.value} value={lt.value}>
                      {lt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {validationErrors.legalType && (
                <p className="text-sm text-destructive">
                  {validationErrors.legalType}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserPlus className="size-4 text-muted-foreground" />
              <CardTitle className="text-base">
                Administrador do tenant
              </CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="createOwner" className="text-sm font-normal">
                Criar admin junto
              </Label>
              <Switch
                id="createOwner"
                checked={createOwner}
                onCheckedChange={setCreateOwner}
              />
            </div>
          </div>
        </CardHeader>
        {createOwner && (
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ownerEmail">E-mail do admin *</Label>
                <Input
                  id="ownerEmail"
                  type="email"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="admin@oficina.com"
                />
                {validationErrors.ownerEmail && (
                  <p className="text-sm text-destructive">
                    {validationErrors.ownerEmail}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="ownerPassword">Senha *</Label>
                <Input
                  id="ownerPassword"
                  type="password"
                  value={ownerPassword}
                  onChange={(e) => setOwnerPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                />
                {validationErrors.ownerPassword && (
                  <p className="text-sm text-destructive">
                    {validationErrors.ownerPassword}
                  </p>
                )}
              </div>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Este usuário será o administrador principal da oficina, com todas
              as permissões.
            </p>
          </CardContent>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Localização e idioma</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label>País</Label>
              <Select value={country} onValueChange={setCountry}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BR">Brasil</SelectItem>
                  <SelectItem value="US">Estados Unidos</SelectItem>
                  <SelectItem value="PT">Portugal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Fuso horário</Label>
              <Select value={timezone} onValueChange={setTimezone}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="America/Sao_Paulo">
                    São Paulo (UTC-3)
                  </SelectItem>
                  <SelectItem value="America/Manaus">
                    Manaus (UTC-4)
                  </SelectItem>
                  <SelectItem value="America/Recife">
                    Recife (UTC-3)
                  </SelectItem>
                  <SelectItem value="America/New_York">
                    New York (UTC-5)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Moeda</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BRL">Real (R$)</SelectItem>
                  <SelectItem value="USD">Dólar (US$)</SelectItem>
                  <SelectItem value="EUR">Euro (€)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Idioma</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pt-BR">Português (BR)</SelectItem>
                  <SelectItem value="en-US">English (US)</SelectItem>
                  <SelectItem value="es">Español</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Plano de features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>Preset</Label>
            <Select value={preset} onValueChange={setPreset}>
              <SelectTrigger className="max-w-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FEATURE_PRESETS.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              Define quais módulos estarão disponíveis para este tenant
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Endereço (opcional)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="street">Rua</Label>
              <Input
                id="street"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="Nome da rua"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="number">Número</Label>
              <Input
                id="number"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="123"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="complement">Complemento</Label>
              <Input
                id="complement"
                value={complement}
                onChange={(e) => setComplement(e.target.value)}
                placeholder="Sala 10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="neighborhood">Bairro</Label>
              <Input
                id="neighborhood"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder="Bairro"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="zipCode">CEP</Label>
              <Input
                id="zipCode"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                placeholder="00000-000"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="city">Cidade</Label>
              <Input
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Cidade"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">Estado</Label>
              <Input
                id="state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="SP"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Contato principal (opcional)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="contactName">Nome</Label>
              <Input
                id="contactName"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Nome do responsável"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactEmail">E-mail</Label>
              <Input
                id="contactEmail"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="contato@empresa.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactPhone">Telefone</Label>
              <Input
                id="contactPhone"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="(11) 99999-9999"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      <div className="flex justify-end gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
          Criar tenant
        </Button>
      </div>
    </form>
  );
}
