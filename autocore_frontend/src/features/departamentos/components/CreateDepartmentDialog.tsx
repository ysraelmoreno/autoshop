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
import {
  ALL_DEPARTMENT_TYPES,
  DEPARTMENT_TYPE_LABELS,
  type CreateDepartmentDto,
  type DepartmentSummary,
  type DepartmentType,
} from "../types";

interface CreateDepartmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (department: DepartmentSummary) => void;
  onSubmit: (dto: CreateDepartmentDto) => Promise<DepartmentSummary | null>;
  isSubmitting: boolean;
  error: string | null;
}

export function CreateDepartmentDialog({
  open,
  onOpenChange,
  onCreated,
  onSubmit,
  isSubmitting,
  error,
}: CreateDepartmentDialogProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<DepartmentType | "">("");

  function reset() {
    setName("");
    setType("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!type) return;

    const displayName =
      type !== "CUSTOM" && !name.trim()
        ? DEPARTMENT_TYPE_LABELS[type]
        : name.trim();

    const result = await onSubmit({ name: displayName, type });
    if (result) {
      onCreated(result);
      reset();
      onOpenChange(false);
    }
  }

  const isCustom = type === "CUSTOM";
  const canSubmit = type && (isCustom ? name.trim() : true);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Criar departamento</DialogTitle>
          <DialogDescription>
            Selecione um tipo do sistema ou crie um departamento personalizado.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cd-type">Tipo *</Label>
            <Select
              value={type}
              onValueChange={(v) => setType(v as DepartmentType)}
            >
              <SelectTrigger id="cd-type">
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                {ALL_DEPARTMENT_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {DEPARTMENT_TYPE_LABELS[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cd-name">
              Nome {isCustom ? "*" : "(opcional — usa o padrão do tipo)"}
            </Label>
            <Input
              id="cd-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required={isCustom}
              placeholder={
                type && type !== "CUSTOM"
                  ? DEPARTMENT_TYPE_LABELS[type]
                  : "Nome do departamento"
              }
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting || !canSubmit}>
              {isSubmitting ? "Criando..." : "Criar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
