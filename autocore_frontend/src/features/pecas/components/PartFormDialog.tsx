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
import { Button } from "../../../components/ui/button";
import { Loader2 } from "lucide-react";
import { inventoryService } from "../services";
import type { InventoryItem } from "../types";

interface PartFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item?: InventoryItem | null;
  onSuccess: () => void;
}

export function PartFormDialog({
  open,
  onOpenChange,
  item,
  onSuccess,
}: PartFormDialogProps) {
  const isEditing = !!item;

  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [initialQuantity, setInitialQuantity] = useState("0");
  const [adjustDelta, setAdjustDelta] = useState("0");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      if (item) {
        setSku(item.sku);
        setName(item.name);
        setAdjustDelta("0");
      } else {
        setSku("");
        setName("");
        setInitialQuantity("0");
      }
      setError(null);
    }
  }, [open, item]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Nome é obrigatório.");
      return;
    }

    setIsSaving(true);
    try {
      if (isEditing) {
        const delta = parseInt(adjustDelta, 10);
        await inventoryService.update(item.id, {
          name: name.trim(),
          adjustAvailable: isNaN(delta) || delta === 0 ? undefined : delta,
        });
      } else {
        if (!sku.trim()) {
          setError("SKU é obrigatório.");
          setIsSaving(false);
          return;
        }
        const qty = parseInt(initialQuantity, 10);
        await inventoryService.create({
          sku: sku.trim(),
          name: name.trim(),
          initialQuantity: isNaN(qty) ? 0 : qty,
        });
      }
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar peça.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Peça" : "Nova Peça"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize as informações ou ajuste o estoque."
              : "Cadastre uma nova peça no inventário."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="part-sku">SKU (Código)</Label>
            <Input
              id="part-sku"
              placeholder="P-001"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              disabled={isSaving || isEditing}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="part-name">Nome</Label>
            <Input
              id="part-name"
              placeholder="Ex: Óleo 5W30"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSaving}
            />
          </div>

          {isEditing ? (
            <div className="space-y-2">
              <Label htmlFor="part-adjust">
                Ajuste de Estoque (positivo = entrada, negativo = saída)
              </Label>
              <Input
                id="part-adjust"
                type="number"
                placeholder="0"
                value={adjustDelta}
                onChange={(e) => setAdjustDelta(e.target.value)}
                disabled={isSaving}
              />
              <p className="text-xs text-muted-foreground">
                Estoque atual: {item?.availableQuantity ?? 0} disponíveis,{" "}
                {item?.reservedQuantity ?? 0} reservados
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="part-qty">Quantidade Inicial</Label>
              <Input
                id="part-qty"
                type="number"
                min="0"
                placeholder="0"
                value={initialQuantity}
                onChange={(e) => setInitialQuantity(e.target.value)}
                disabled={isSaving}
              />
            </div>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}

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
