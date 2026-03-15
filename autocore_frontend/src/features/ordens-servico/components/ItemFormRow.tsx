import { Trash2 } from "lucide-react";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import type {
  DraftItem,
  InventoryItemSummary,
  ItemType,
  ServiceCatalogEntry,
  ProductCatalogEntry,
} from "../types";

interface ItemFormRowProps {
  item: DraftItem;
  inventoryItems: InventoryItemSummary[];
  serviceCatalog: ServiceCatalogEntry[];
  productCatalog: ProductCatalogEntry[];
  onChange: (key: string, patch: Partial<DraftItem>) => void;
  onRemove: (key: string) => void;
}

export function ItemFormRow({
  item,
  inventoryItems,
  serviceCatalog,
  productCatalog,
  onChange,
  onRemove,
}: ItemFormRowProps) {
  function handleServiceSelect(serviceId: string) {
    const service = serviceCatalog.find((s) => s.id === serviceId);
    if (service) {
      onChange(item.key, {
        serviceId,
        description: service.name,
        unitPrice: service.defaultPrice,
        productId: null,
        inventoryItemId: null,
      });
    }
  }

  function handleProductSelect(productId: string) {
    const product = productCatalog.find((p) => p.id === productId);
    if (product) {
      onChange(item.key, {
        productId,
        description: product.name,
        unitPrice: product.defaultPrice,
        serviceId: null,
      });
    }
  }

  return (
    <div className="rounded-lg border border-border p-4 space-y-3">
      <div className="grid grid-cols-[120px_1fr_40px] gap-3 items-start">
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">
            Tipo
          </label>
          <Select
            value={item.type}
            onValueChange={(v) => {
              const patch: Partial<DraftItem> = { type: v as ItemType };
              if (v === "SERVICE") {
                patch.inventoryItemId = null;
                patch.productId = null;
              } else {
                patch.serviceId = null;
              }
              onChange(item.key, patch);
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="SERVICE">Serviço</SelectItem>
              <SelectItem value="PART">Peça</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          {item.type === "SERVICE" && serviceCatalog.length > 0 ? (
            <>
              <label className="text-xs font-medium text-muted-foreground">
                Catálogo de serviços
              </label>
              <Select
                value={item.serviceId ?? ""}
                onValueChange={handleServiceSelect}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar serviço..." />
                </SelectTrigger>
                <SelectContent>
                  {serviceCatalog.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      <span className="flex items-center gap-2">
                        <span>{s.name}</span>
                        <span className="text-xs text-muted-foreground">
                          R$ {s.defaultPrice.toFixed(2)}
                        </span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>
          ) : item.type === "PART" && productCatalog.length > 0 ? (
            <>
              <label className="text-xs font-medium text-muted-foreground">
                Catálogo de peças
              </label>
              <Select
                value={item.productId ?? ""}
                onValueChange={handleProductSelect}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar peça..." />
                </SelectTrigger>
                <SelectContent>
                  {productCatalog.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      <span className="flex items-center gap-2">
                        {p.sku && (
                          <span className="font-mono text-xs text-muted-foreground">
                            {p.sku}
                          </span>
                        )}
                        <span>{p.name}</span>
                        <span className="text-xs text-muted-foreground">
                          R$ {p.defaultPrice.toFixed(2)}
                        </span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>
          ) : (
            <>
              <label className="text-xs font-medium text-muted-foreground">
                &nbsp;
              </label>
              <div className="h-9" />
            </>
          )}
        </div>

        <div className="pt-5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => onRemove(item.key)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_80px_120px] gap-3 items-end">
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">
            Descrição
          </label>
          <Input
            placeholder="Descrição do item"
            value={item.description}
            onChange={(e) => onChange(item.key, { description: e.target.value })}
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">
            Qtd
          </label>
          <Input
            type="number"
            min={1}
            value={item.quantity}
            onChange={(e) =>
              onChange(item.key, { quantity: Math.max(1, Number(e.target.value)) })
            }
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">
            Valor unit.
          </label>
          <Input
            type="number"
            min={0}
            step={0.01}
            value={item.unitPrice}
            onChange={(e) =>
              onChange(item.key, {
                unitPrice: Math.max(0, Number(e.target.value)),
              })
            }
          />
        </div>
      </div>

      {item.type === "PART" && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">
              Peça do estoque (opcional)
            </label>
            <Select
              value={item.inventoryItemId ?? ""}
              onValueChange={(v) =>
                onChange(item.key, { inventoryItemId: v || null })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Vincular ao estoque..." />
              </SelectTrigger>
              <SelectContent>
                {inventoryItems.map((inv) => (
                  <SelectItem key={inv.id} value={inv.id}>
                    <span className="flex items-center gap-1.5">
                      <span className="font-mono text-xs text-muted-foreground">
                        {inv.sku}
                      </span>
                      <span className="truncate">{inv.name}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      <div className="flex justify-end text-sm text-muted-foreground">
        Subtotal:{" "}
        <span className="ml-1 font-medium text-foreground">
          R$ {(item.quantity * item.unitPrice).toFixed(2)}
        </span>
      </div>
    </div>
  );
}
