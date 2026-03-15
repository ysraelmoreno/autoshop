import { useEffect, useState } from "react";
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
  EMPLOYEE_POSITIONS,
  POSITION_LABELS,
  type CreateEmployeeDto,
  type EmployeeSummary,
} from "../types";
import { departmentService } from "../../departamentos/services";
import type { DepartmentSummary } from "../../departamentos/types";
import { DEPARTMENT_TYPE_LABELS } from "../../departamentos/types";

interface CreateEmployeeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (employee: EmployeeSummary) => void;
  onSubmit: (dto: CreateEmployeeDto) => Promise<EmployeeSummary | null>;
  isSubmitting: boolean;
  error: string | null;
}

export function CreateEmployeeDialog({
  open,
  onOpenChange,
  onCreated,
  onSubmit,
  isSubmitting,
  error,
}: CreateEmployeeDialogProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [position, setPosition] = useState("");
  const [specializations, setSpecializations] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [departments, setDepartments] = useState<DepartmentSummary[]>([]);

  useEffect(() => {
    if (open) {
      departmentService
        .list({ isActive: true })
        .then(setDepartments)
        .catch(() => {});
    }
  }, [open]);

  function reset() {
    setEmail("");
    setPassword("");
    setDisplayName("");
    setPosition("");
    setSpecializations("");
    setDepartmentId("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const specs = specializations
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const result = await onSubmit({
      email: email.trim(),
      password,
      displayName: displayName.trim(),
      position,
      specializations: specs.length > 0 ? specs : undefined,
      departmentId: departmentId || null,
    });
    if (result) {
      onCreated(result);
      reset();
      onOpenChange(false);
    }
  }

  const canSubmit =
    email.trim() && password.length >= 6 && displayName.trim() && position;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Cadastrar funcionário</DialogTitle>
          <DialogDescription>
            Crie um novo funcionário com acesso ao sistema.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ce-name">Nome de exibição *</Label>
            <Input
              id="ce-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              placeholder="Como será chamado na oficina"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ce-email">E-mail *</Label>
            <Input
              id="ce-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="email@exemplo.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ce-password">Senha temporária *</Label>
            <Input
              id="ce-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Mínimo 6 caracteres"
            />
            <p className="text-xs text-muted-foreground">
              O funcionário poderá alterar a senha ao fazer o primeiro login.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ce-position">Cargo *</Label>
            <Select value={position} onValueChange={setPosition}>
              <SelectTrigger id="ce-position">
                <SelectValue placeholder="Selecione o cargo" />
              </SelectTrigger>
              <SelectContent>
                {EMPLOYEE_POSITIONS.map((pos) => (
                  <SelectItem key={pos} value={pos}>
                    {POSITION_LABELS[pos]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {departments.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="ce-dept">Departamento</Label>
              <Select value={departmentId} onValueChange={setDepartmentId}>
                <SelectTrigger id="ce-dept">
                  <SelectValue placeholder="Todos (sem restrição)" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}{" "}
                      <span className="text-muted-foreground text-xs">
                        ({DEPARTMENT_TYPE_LABELS[dept.type] ?? dept.type})
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Deixe vazio para acesso a todos os departamentos.
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="ce-specs">Especialidades</Label>
            <Input
              id="ce-specs"
              value={specializations}
              onChange={(e) => setSpecializations(e.target.value)}
              placeholder="motor, freios, câmbio (separar por vírgula)"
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
              {isSubmitting ? "Salvando..." : "Cadastrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
