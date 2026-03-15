import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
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
import type { ClientSummary, CreateClientDto } from "../types";

interface QuickCreateClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (client: ClientSummary) => void;
  onSubmit: (dto: CreateClientDto) => Promise<ClientSummary | null>;
  isSubmitting: boolean;
  error: string | null;
}

export function QuickCreateClientDialog({
  open,
  onOpenChange,
  onCreated,
  onSubmit,
  isSubmitting,
  error,
}: QuickCreateClientDialogProps) {
  const [name, setName] = useState("");
  const [document, setDocument] = useState("");
  const [type, setType] = useState<"PF" | "PJ">("PF");
  const [phone, setPhone] = useState("");

  function reset() {
    setName("");
    setDocument("");
    setType("PF");
    setPhone("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = await onSubmit({
      name: name.trim(),
      document: document.trim(),
      type,
      phone: phone.trim() || null,
    });
    if (result) {
      onCreated(result);
      reset();
      onOpenChange(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Cadastrar cliente</DialogTitle>
          <DialogDescription>
            Preencha os dados mínimos para cadastrar um novo cliente.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="qc-name">Nome *</Label>
              <Input
                id="qc-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Nome completo"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="qc-document">CPF/CNPJ *</Label>
              <Input
                id="qc-document"
                value={document}
                onChange={(e) => setDocument(e.target.value)}
                required
                placeholder="000.000.000-00"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="qc-type">Tipo *</Label>
              <Select
                value={type}
                onValueChange={(v) => setType(v as "PF" | "PJ")}
              >
                <SelectTrigger id="qc-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PF">Pessoa Física</SelectItem>
                  <SelectItem value="PJ">Pessoa Jurídica</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="qc-phone">Telefone</Label>
              <Input
                id="qc-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(11) 99999-0000"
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
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !name.trim() || !document.trim()}
            >
              {isSubmitting ? "Salvando..." : "Cadastrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
