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
import { Textarea } from "../../../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import {
  CATEGORY_LABELS,
  ENTRY_TYPE_LABELS,
  EXPENSE_CATEGORIES,
  REVENUE_CATEGORIES,
  type CreateFinancialEntryDto,
  type EntryType,
  type FinancialEntrySummary,
} from "../types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (dto: CreateFinancialEntryDto) => Promise<FinancialEntrySummary | null>;
  onCreated: (entry: FinancialEntrySummary) => void;
}

export function CreateEntryDialog({ open, onOpenChange, onSubmit, onCreated }: Props) {
  const [type, setType] = useState<EntryType>("REVENUE");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const categories =
    type === "REVENUE" ? REVENUE_CATEGORIES : EXPENSE_CATEGORIES;

  function reset() {
    setType("REVENUE");
    setCategory("");
    setDescription("");
    setAmount("");
    setDueDate(new Date().toISOString().slice(0, 10));
    setNotes("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result = await onSubmit({
      type,
      category,
      description: description.trim(),
      amount: parseFloat(amount),
      dueDate: new Date(dueDate).toISOString(),
      notes: notes.trim() || null,
    });
    setLoading(false);
    if (result) {
      onCreated(result);
      reset();
      onOpenChange(false);
    }
  }

  const canSubmit =
    category &&
    description.trim() &&
    parseFloat(amount) > 0 &&
    dueDate &&
    !loading;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Novo lançamento</DialogTitle>
          <DialogDescription>
            Registre uma receita ou despesa manualmente.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fe-type">Tipo</Label>
              <Select
                value={type}
                onValueChange={(v) => {
                  setType(v as EntryType);
                  setCategory("");
                }}
              >
                <SelectTrigger id="fe-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["REVENUE", "EXPENSE"] as const).map((t) => (
                    <SelectItem key={t} value={t}>
                      {ENTRY_TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fe-cat">Categoria</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="fe-cat">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>
                      {CATEGORY_LABELS[c]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="fe-desc">Descrição</Label>
            <Input
              id="fe-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descrição do lançamento"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fe-amount">Valor (R$)</Label>
              <Input
                id="fe-amount"
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fe-due">Data de vencimento</Label>
              <Input
                id="fe-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="fe-notes">Observações</Label>
            <Textarea
              id="fe-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Opcional"
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={!canSubmit}>
              {loading ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
