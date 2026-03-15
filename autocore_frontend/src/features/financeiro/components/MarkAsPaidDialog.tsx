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
import { Label } from "../../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import {
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
  type FinancialEntrySummary,
  type PaymentMethod,
} from "../types";

interface Props {
  entry: FinancialEntrySummary | null;
  onClose: () => void;
  onConfirm: (id: string, paymentMethod: string) => Promise<void>;
}

export function MarkAsPaidDialog({ entry, onClose, onConfirm }: Props) {
  const [method, setMethod] = useState<PaymentMethod | "">("");
  const [loading, setLoading] = useState(false);

  async function handleConfirm() {
    if (!entry || !method) return;
    setLoading(true);
    await onConfirm(entry.id, method);
    setLoading(false);
    setMethod("");
    onClose();
  }

  return (
    <Dialog open={!!entry} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Confirmar pagamento</DialogTitle>
          <DialogDescription>
            {entry?.description ?? "Lançamento"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Método de pagamento</Label>
            <Select
              value={method}
              onValueChange={(v) => setMethod(v as PaymentMethod)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {PAYMENT_METHOD_LABELS[m]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {entry && (
            <p className="text-sm text-muted-foreground">
              Valor:{" "}
              <span className="font-semibold text-foreground">
                R${" "}
                {entry.amount.toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })}
              </span>
            </p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleConfirm} disabled={!method || loading}>
            {loading ? "Processando..." : "Confirmar pagamento"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
