import { UserPlus } from "lucide-react";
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
import type { ClientSummary } from "../types";

interface ClientSelectorProps {
  clients: ClientSummary[];
  isLoading: boolean;
  value: string;
  onValueChange: (value: string) => void;
  onQuickCreate?: () => void;
}

export function ClientSelector({
  clients,
  isLoading,
  value,
  onValueChange,
  onQuickCreate,
}: ClientSelectorProps) {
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
        <Label htmlFor="client-select">Cliente</Label>
        {onQuickCreate && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-auto py-1 px-2 text-xs"
            onClick={onQuickCreate}
          >
            <UserPlus className="w-3.5 h-3.5 mr-1" />
            Cadastrar cliente
          </Button>
        )}
      </div>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger id="client-select" className="w-full">
          <SelectValue placeholder="Selecione um cliente" />
        </SelectTrigger>
        <SelectContent>
          {clients.map((client) => (
            <SelectItem key={client.id} value={client.id}>
              <span className="flex items-center gap-2">
                <span className="text-xs font-mono text-muted-foreground">
                  {client.type}
                </span>
                <span>{client.name}</span>
                {client.tradeName && (
                  <span className="text-muted-foreground">
                    ({client.tradeName})
                  </span>
                )}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
