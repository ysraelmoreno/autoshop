import { CarFront } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Label } from "../../../components/ui/label";
import { Skeleton } from "../../../components/ui/skeleton";
import { Button } from "../../../components/ui/button";
import type { CustomerVehicleSummary } from "../types";

interface VehicleSelectorProps {
  vehicles: CustomerVehicleSummary[];
  isLoading: boolean;
  value: string;
  onValueChange: (value: string) => void;
  onQuickCreate?: () => void;
  disabled?: boolean;
}

export function VehicleSelector({
  vehicles,
  isLoading,
  value,
  onValueChange,
  onQuickCreate,
  disabled,
}: VehicleSelectorProps) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-9 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor="vehicle-select">Veículo</Label>
        {onQuickCreate && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-auto py-1 px-2 text-xs"
            onClick={onQuickCreate}
            disabled={disabled}
          >
            <CarFront className="w-3.5 h-3.5 mr-1" />
            Cadastrar veículo
          </Button>
        )}
      </div>
      <Select
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
      >
        <SelectTrigger id="vehicle-select" className="w-full">
          <SelectValue placeholder="Selecione um veículo" />
        </SelectTrigger>
        <SelectContent>
          {vehicles.length === 0 ? (
            <div className="py-4 px-2 text-center text-sm text-muted-foreground">
              Nenhum veículo cadastrado para este cliente.
            </div>
          ) : (
            vehicles.map((v) => (
              <SelectItem key={v.id} value={v.id}>
                <span className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">
                    {v.plate}
                  </span>
                  <span>
                    {v.brand} {v.model} {v.year}
                  </span>
                  {v.color && (
                    <span className="text-muted-foreground">
                      ({v.color})
                    </span>
                  )}
                </span>
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
    </div>
  );
}
