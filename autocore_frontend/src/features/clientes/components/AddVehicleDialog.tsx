import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { clientsService } from "../services";

interface AddVehicleDialogProps {
  clientId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}

export function AddVehicleDialog({
  clientId,
  open,
  onOpenChange,
  onCreated,
}: AddVehicleDialogProps) {
  const [plate, setPlate] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [color, setColor] = useState("");
  const [mileage, setMileage] = useState("");
  const [vin, setVin] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setPlate("");
    setBrand("");
    setModel("");
    setYear("");
    setColor("");
    setMileage("");
    setVin("");
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const yearNum = Number(year);
    if (!yearNum || yearNum < 1900 || yearNum > new Date().getFullYear() + 2) {
      setError("Ano inválido");
      return;
    }

    setIsSubmitting(true);
    try {
      await clientsService.createVehicle({
        clientId,
        plate: plate.trim().toUpperCase(),
        brand: brand.trim(),
        model: model.trim(),
        year: yearNum,
        color: color.trim() || null,
        mileage: mileage ? Number(mileage) : null,
        vin: vin.trim() || null,
      });
      resetForm();
      onOpenChange(false);
      onCreated();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao cadastrar veículo",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) resetForm();
        onOpenChange(v);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Cadastrar veículo</DialogTitle>
          <DialogDescription>
            Adicione um veículo a este cliente.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="v-plate">Placa *</Label>
              <Input
                id="v-plate"
                placeholder="ABC1D23"
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-year">Ano *</Label>
              <Input
                id="v-year"
                type="number"
                placeholder="2024"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="v-brand">Marca *</Label>
              <Input
                id="v-brand"
                placeholder="Fiat"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-model">Modelo *</Label>
              <Input
                id="v-model"
                placeholder="Uno"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="v-color">Cor</Label>
              <Input
                id="v-color"
                placeholder="Prata"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-mileage">KM</Label>
              <Input
                id="v-mileage"
                type="number"
                placeholder="45000"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-vin">Chassi</Label>
              <Input
                id="v-vin"
                placeholder="9BWZZZ377VT004251"
                value={vin}
                onChange={(e) => setVin(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 size-4 animate-spin" />
              )}
              Cadastrar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
