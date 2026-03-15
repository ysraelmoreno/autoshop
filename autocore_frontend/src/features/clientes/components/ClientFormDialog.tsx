import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Button } from "../../../components/ui/button";
import { Loader2 } from "lucide-react";
import { clientsService } from "../services";
import type { Client, ClientType, CreateClientDto } from "../types";

interface ClientFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client?: Client | null;
  onSuccess: () => void;
}

export function ClientFormDialog({
  open,
  onOpenChange,
  client,
  onSuccess,
}: ClientFormDialogProps) {
  const isEditing = !!client;

  const [name, setName] = useState("");
  const [document, setDocument] = useState("");
  const [type, setType] = useState<ClientType>("PF");
  const [tradeName, setTradeName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      if (client) {
        setName(client.name);
        setDocument(client.document);
        setType(client.type);
        setTradeName(client.tradeName ?? "");
        setEmail(client.email ?? "");
        setPhone(client.phone ?? "");
      } else {
        setName("");
        setDocument("");
        setType("PF");
        setTradeName("");
        setEmail("");
        setPhone("");
      }
      setError(null);
    }
  }, [open, client]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !document.trim()) {
      setError("Nome e documento são obrigatórios.");
      return;
    }

    setIsSaving(true);
    try {
      if (isEditing) {
        await clientsService.update(client.id, {
          name: name.trim(),
          type,
          tradeName: tradeName.trim() || null,
          email: email.trim() || null,
          phone: phone.trim() || null,
        });
      } else {
        const dto: CreateClientDto = {
          document: document.replace(/\D/g, ""),
          name: name.trim(),
          type,
          tradeName: tradeName.trim() || null,
          email: email.trim() || null,
          phone: phone.trim() || null,
        };
        await clientsService.create(dto);
      }
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao salvar cliente.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Cliente" : "Novo Cliente"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize as informações do cliente."
              : "Preencha os dados para cadastrar um novo cliente."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="client-name">Nome</Label>
            <Input
              id="client-name"
              placeholder="Nome completo ou razão social"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSaving}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="client-document">
              Documento (CPF/CNPJ)
            </Label>
            <Input
              id="client-document"
              placeholder="000.000.000-00"
              value={document}
              onChange={(e) => setDocument(e.target.value)}
              disabled={isSaving || isEditing}
            />
          </div>

          <div className="space-y-2">
            <Label>Tipo</Label>
            <Select
              value={type}
              onValueChange={(v) => setType(v as ClientType)}
              disabled={isSaving}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PF">Pessoa Física</SelectItem>
                <SelectItem value="PJ">Pessoa Jurídica</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {type === "PJ" && (
            <div className="space-y-2">
              <Label htmlFor="client-tradename">Nome Fantasia</Label>
              <Input
                id="client-tradename"
                placeholder="Nome fantasia (opcional)"
                value={tradeName}
                onChange={(e) => setTradeName(e.target.value)}
                disabled={isSaving}
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="client-email">Email</Label>
              <Input
                id="client-email"
                type="email"
                placeholder="email@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSaving}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-phone">Celular</Label>
              <Input
                id="client-phone"
                type="tel"
                placeholder="(11) 99999-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={isSaving}
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
              {isEditing ? "Salvar" : "Cadastrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
