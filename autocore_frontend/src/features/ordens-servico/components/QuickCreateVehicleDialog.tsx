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
import type { CreateCustomerVehicleDto, CustomerVehicleSummary } from "../types";

interface QuickCreateVehicleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientId: string;
  onCreated: (vehicle: CustomerVehicleSummary) => void;
  onSubmit: (dto: CreateCustomerVehicleDto) => Promise<CustomerVehicleSummary | null>;
  isSubmitting: boolean;
  error: string | null;
}

export function QuickCreateVehicleDialog({
  open,
  onOpenChange,
  clientId,
  onCreated,
  onSubmit,
  isSubmitting,
  error,
}: QuickCreateVehicleDialogProps) {
  const [plate, setPlate] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [color, setColor] = useState("");
  const [mileage, setMileage] = useState("");
  const [vin, setVin] = useState("");

  function reset() {
    setPlate("");
    setBrand("");
    setModel("");
    setYear("");
    setColor("");
    setMileage("");
    setVin("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsedYear = parseInt(year, 10);
    if (isNaN(parsedYear)) return;

    const result = await onSubmit({
      clientId,
      plate: plate.trim().toUpperCase(),
      brand: brand.trim(),
      model: model.trim(),
      year: parsedYear,
      color: color.trim() || null,
      mileage: mileage.trim() ? parseInt(mileage, 10) : null,
      vin: vin.trim().toUpperCase() || null,
    });
    if (result) {
      onCreated(result);
      reset();
      onOpenChange(false);
    }
  }

  const canSubmit =
    plate.trim() && brand.trim() && model.trim() && year.trim();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Cadastrar veículo</DialogTitle>
          <DialogDescription>
            Preencha os dados do veículo do cliente.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="qv-plate">Placa *</Label>
              <Input
                id="qv-plate"
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
                required
                placeholder="ABC-1D23"
                className="uppercase"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="qv-year">Ano *</Label>
              <Input
                id="qv-year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                required
                placeholder="2024"
                type="number"
                min={1900}
                max={2100}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="qv-brand">Marca *</Label>
              <Input
                id="qv-brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                required
                placeholder="Toyota"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="qv-model">Modelo *</Label>
              <Input
                id="qv-model"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                required
                placeholder="Corolla"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="qv-color">Cor</Label>
              <Input
                id="qv-color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="Prata"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="qv-mileage">Km</Label>
              <Input
                id="qv-mileage"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                placeholder="45000"
                type="number"
                min={0}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="qv-vin">Chassi (VIN)</Label>
              <Input
                id="qv-vin"
                value={vin}
                onChange={(e) => setVin(e.target.value)}
                placeholder="9BWZZZ377VT"
                className="uppercase"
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
            <Button type="submit" disabled={isSubmitting || !canSubmit}>
              {isSubmitting ? "Salvando..." : "Cadastrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
