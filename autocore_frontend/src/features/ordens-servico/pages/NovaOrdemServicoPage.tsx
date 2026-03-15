import { useState, useCallback } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Textarea } from "../../../components/ui/textarea";
import { Checkbox } from "../../../components/ui/checkbox";
import { Label } from "../../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Separator } from "../../../components/ui/separator";
import { ClientSelector } from "../components/ClientSelector";
import { VehicleSelector } from "../components/VehicleSelector";
import { EmployeeSelector } from "../components/EmployeeSelector";
import { QuickCreateClientDialog } from "../components/QuickCreateClientDialog";
import { QuickCreateVehicleDialog } from "../components/QuickCreateVehicleDialog";
import { ItemsList } from "../components/ItemsList";
import {
  useClients,
  useInventory,
  useCreateServiceOrder,
  useCustomerVehicles,
  useQuickCreateClient,
  useQuickCreateVehicle,
  useActiveEmployees,
  useServiceCatalog,
  useProductCatalog,
} from "../hooks";
import type { DraftItem, FuelLevel, InspectionData } from "../types";
import { FUEL_LEVEL_LABELS } from "../types";

let itemCounter = 0;

function createEmptyItem(): DraftItem {
  itemCounter += 1;
  return {
    key: `item-${itemCounter}`,
    description: "",
    type: "SERVICE",
    quantity: 1,
    unitPrice: 0,
  };
}

function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function NovaOrdemServicoPage() {
  const navigate = useNavigate();
  const {
    data: clients,
    isLoading: clientsLoading,
    refetch: refreshClients,
  } = useClients();
  const { data: inventoryItems } = useInventory();
  const { data: serviceCatalog } = useServiceCatalog();
  const { data: productCatalog } = useProductCatalog();
  const { submit, isSubmitting, error } = useCreateServiceOrder();

  const [clientId, setClientId] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [assignedEmployeeId, setAssignedEmployeeId] = useState("");
  const [items, setItems] = useState<DraftItem[]>([]);

  // Intake fields
  const [complaint, setComplaint] = useState("");
  const [notes, setNotes] = useState("");
  const [odometer, setOdometer] = useState<string>("");
  const [fuelLevel, setFuelLevel] = useState<string>("");
  const [discount, setDiscount] = useState<string>("0");

  // Inspection
  const [inspectionScratches, setInspectionScratches] = useState(false);
  const [inspectionSpareTire, setInspectionSpareTire] = useState(false);
  const [inspectionDocuments, setInspectionDocuments] = useState(false);
  const [inspectionJack, setInspectionJack] = useState(false);
  const [inspectionNotes, setInspectionNotes] = useState("");

  const {
    vehicles,
    loading: vehiclesLoading,
    refresh: refreshVehicles,
  } = useCustomerVehicles(clientId || null);

  const { data: activeEmployees, isLoading: employeesLoading } =
    useActiveEmployees();

  const quickClient = useQuickCreateClient();
  const quickVehicle = useQuickCreateVehicle();

  const [showClientDialog, setShowClientDialog] = useState(false);
  const [showVehicleDialog, setShowVehicleDialog] = useState(false);

  const handleClientChange = useCallback((value: string) => {
    setClientId(value);
    setVehicleId("");
  }, []);

  const handleAddItem = useCallback(() => {
    setItems((prev) => [...prev, createEmptyItem()]);
  }, []);

  const handleChangeItem = useCallback(
    (key: string, patch: Partial<DraftItem>) => {
      setItems((prev) =>
        prev.map((item) => (item.key === key ? { ...item, ...patch } : item)),
      );
    },
    [],
  );

  const handleRemoveItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const discountValue = Math.max(0, Number(discount) || 0);
  const total = subtotal - discountValue;

  const isValid =
    clientId !== "" &&
    vehicleId !== "" &&
    items.length > 0 &&
    items.every(
      (i) => i.description.trim() !== "" && i.quantity > 0 && i.unitPrice >= 0,
    );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid) return;

    const inspection: InspectionData = {
      scratches: inspectionScratches,
      spareTire: inspectionSpareTire,
      documents: inspectionDocuments,
      jack: inspectionJack,
      notes: inspectionNotes || undefined,
    };

    const result = await submit({
      clientId,
      vehicleId,
      assignedEmployeeId: assignedEmployeeId || null,
      complaint: complaint || undefined,
      odometer: odometer ? Number(odometer) : undefined,
      fuelLevel: fuelLevel || undefined,
      notes: notes || undefined,
      discount: discountValue > 0 ? discountValue : undefined,
      inspection,
      items,
    });
    if (result) {
      navigate("/ordens-servico");
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/ordens-servico")}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Nova Ordem de Serviço
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Preencha os dados abaixo para criar uma nova OS
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Client */}
        <Card>
          <CardHeader>
            <CardTitle>1. Cliente</CardTitle>
            <CardDescription>
              Selecione o cliente vinculado a esta ordem de serviço
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ClientSelector
              clients={clients}
              isLoading={clientsLoading}
              value={clientId}
              onValueChange={handleClientChange}
              onQuickCreate={() => setShowClientDialog(true)}
            />
          </CardContent>
        </Card>

        {/* 2. Vehicle */}
        <Card>
          <CardHeader>
            <CardTitle>2. Veículo</CardTitle>
            <CardDescription>
              {clientId
                ? "Selecione o veículo do cliente ou cadastre um novo"
                : "Selecione um cliente primeiro para escolher o veículo"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <VehicleSelector
              vehicles={vehicles}
              isLoading={vehiclesLoading}
              value={vehicleId}
              onValueChange={setVehicleId}
              onQuickCreate={() => setShowVehicleDialog(true)}
              disabled={!clientId}
            />
          </CardContent>
        </Card>

        {/* 3. Employee */}
        <Card>
          <CardHeader>
            <CardTitle>3. Técnico responsável</CardTitle>
            <CardDescription>
              Atribua um técnico para esta ordem (opcional)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EmployeeSelector
              employees={activeEmployees}
              isLoading={employeesLoading}
              value={assignedEmployeeId}
              onValueChange={setAssignedEmployeeId}
            />
          </CardContent>
        </Card>

        {/* 4. Intake: complaint, odometer, fuel, inspection */}
        <Card>
          <CardHeader>
            <CardTitle>4. Recepção do veículo</CardTitle>
            <CardDescription>
              Registre a queixa do cliente e as condições do veículo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="complaint">Queixa / Reclamação do cliente</Label>
              <Textarea
                id="complaint"
                placeholder="Ex.: Cliente relata barulho ao frear"
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="odometer">Quilometragem (km)</Label>
                <Input
                  id="odometer"
                  type="number"
                  min={0}
                  placeholder="Ex.: 85421"
                  value={odometer}
                  onChange={(e) => setOdometer(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Nível de combustível</Label>
                <Select value={fuelLevel} onValueChange={setFuelLevel}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecionar..." />
                  </SelectTrigger>
                  <SelectContent>
                    {(
                      Object.entries(FUEL_LEVEL_LABELS) as [FuelLevel, string][]
                    ).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <Label className="text-sm font-medium">Checklist de inspeção</Label>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="scratches"
                    checked={inspectionScratches}
                    onCheckedChange={(v) => setInspectionScratches(v === true)}
                  />
                  <label htmlFor="scratches" className="text-sm">
                    Riscos / avarias
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="spareTire"
                    checked={inspectionSpareTire}
                    onCheckedChange={(v) => setInspectionSpareTire(v === true)}
                  />
                  <label htmlFor="spareTire" className="text-sm">
                    Estepe
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="documents"
                    checked={inspectionDocuments}
                    onCheckedChange={(v) => setInspectionDocuments(v === true)}
                  />
                  <label htmlFor="documents" className="text-sm">
                    Documentos
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="jack"
                    checked={inspectionJack}
                    onCheckedChange={(v) => setInspectionJack(v === true)}
                  />
                  <label htmlFor="jack" className="text-sm">
                    Macaco / triângulo
                  </label>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="inspectionNotes" className="text-xs">
                  Observações da inspeção
                </Label>
                <Textarea
                  id="inspectionNotes"
                  placeholder="Ex.: Pequeno risco na porta traseira direita"
                  value={inspectionNotes}
                  onChange={(e) => setInspectionNotes(e.target.value)}
                  rows={2}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Observações gerais</Label>
              <Textarea
                id="notes"
                placeholder="Ex.: Cliente pediu para verificar suspensão também"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
              />
            </div>
          </CardContent>
        </Card>

        {/* 5. Items */}
        <Card>
          <CardHeader>
            <CardTitle>5. Itens e serviços</CardTitle>
            <CardDescription>
              Adicione peças e serviços que compõem esta ordem
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ItemsList
              items={items}
              inventoryItems={inventoryItems}
              serviceCatalog={serviceCatalog}
              productCatalog={productCatalog}
              onAdd={handleAddItem}
              onChange={handleChangeItem}
              onRemove={handleRemoveItem}
            />
          </CardContent>
        </Card>

        {/* 6. Financial summary */}
        {items.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>6. Resumo financeiro</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex items-center gap-3">
                <Label
                  htmlFor="discount"
                  className="text-sm text-muted-foreground shrink-0"
                >
                  Desconto (R$)
                </Label>
                <Input
                  id="discount"
                  type="number"
                  min={0}
                  step={0.01}
                  className="w-32 ml-auto"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="font-medium">Total</span>
                <span className="text-xl font-bold text-foreground">
                  {formatCurrency(total)}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {error && (
          <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-4">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <Separator />

        <div className="flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/ordens-servico")}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={!isValid || isSubmitting}>
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Criar Ordem de Serviço
          </Button>
        </div>
      </form>

      <QuickCreateClientDialog
        open={showClientDialog}
        onOpenChange={setShowClientDialog}
        onCreated={(newClient) => {
          refreshClients();
          setClientId(newClient.id);
          setVehicleId("");
        }}
        onSubmit={quickClient.submit}
        isSubmitting={quickClient.isSubmitting}
        error={quickClient.error}
      />

      <QuickCreateVehicleDialog
        open={showVehicleDialog}
        onOpenChange={setShowVehicleDialog}
        clientId={clientId}
        onCreated={(newVehicle) => {
          refreshVehicles();
          setVehicleId(newVehicle.id);
        }}
        onSubmit={quickVehicle.submit}
        isSubmitting={quickVehicle.isSubmitting}
        error={quickVehicle.error}
      />
    </div>
  );
}
