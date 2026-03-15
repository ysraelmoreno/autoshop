import { Plus } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Label } from "../../../components/ui/label";
import { Separator } from "../../../components/ui/separator";
import type {
  DraftItem,
  InventoryItemSummary,
  ServiceCatalogEntry,
  ProductCatalogEntry,
} from "../types";
import { ItemFormRow } from "./ItemFormRow";

interface ItemsListProps {
  items: DraftItem[];
  inventoryItems: InventoryItemSummary[];
  serviceCatalog: ServiceCatalogEntry[];
  productCatalog: ProductCatalogEntry[];
  onAdd: () => void;
  onChange: (key: string, patch: Partial<DraftItem>) => void;
  onRemove: (key: string) => void;
}

function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function ItemsList({
  items,
  inventoryItems,
  serviceCatalog,
  productCatalog,
  onAdd,
  onChange,
  onRemove,
}: ItemsListProps) {
  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label>Itens da ordem</Label>
        <Button type="button" variant="outline" size="sm" onClick={onAdd}>
          <Plus className="w-4 h-4" />
          Adicionar item
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Nenhum item adicionado. Clique em "Adicionar item" para começar.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <ItemFormRow
              key={item.key}
              item={item}
              inventoryItems={inventoryItems}
              serviceCatalog={serviceCatalog}
              productCatalog={productCatalog}
              onChange={onChange}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}

      {items.length > 0 && (
        <>
          <Separator />
          <div className="flex justify-end">
            <div className="text-right">
              <span className="text-sm text-muted-foreground mr-3">
                Subtotal:
              </span>
              <span className="text-lg font-semibold text-foreground">
                {formatCurrency(subtotal)}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
