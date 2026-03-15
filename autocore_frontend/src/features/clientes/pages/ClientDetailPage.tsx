import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, User, Car, Wrench, Mail, Phone, Plus } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Badge } from "../../../components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { Skeleton } from "../../../components/ui/skeleton";
import { useClient, useClientVehicles, useClientOrders } from "../hooks";
import { ClientVehiclesTable } from "../components/ClientVehiclesTable";
import { ClientOrdersTable } from "../components/ClientOrdersTable";
import { AddVehicleDialog } from "../components/AddVehicleDialog";

export function ClientDetailPage() {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();

  const {
    data: client,
    isLoading: clientLoading,
    error: clientError,
  } = useClient(clientId);

  const [vehicleDialogOpen, setVehicleDialogOpen] = useState(false);

  const {
    data: vehicles,
    isLoading: vehiclesLoading,
    error: vehiclesError,
    refetch: refetchVehicles,
  } = useClientVehicles(clientId);

  const {
    data: orders,
    isLoading: ordersLoading,
    error: ordersError,
  } = useClientOrders(clientId);

  if (clientLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (clientError || !client) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertDescription>
            {clientError ?? "Cliente não encontrado"}
          </AlertDescription>
        </Alert>
        <Button
          variant="ghost"
          className="mt-4"
          onClick={() => navigate("/clientes")}
        >
          <ArrowLeft className="mr-2 size-4" />
          Voltar
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/clientes")}
        >
          <ArrowLeft className="size-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {client.name}
          </h1>
          {client.tradeName && (
            <p className="text-muted-foreground">{client.tradeName}</p>
          )}
        </div>
        <Badge variant="secondary" className="ml-auto">
          {client.type === "PF" ? "Pessoa Física" : "Pessoa Jurídica"}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="size-5 text-muted-foreground" />
            <CardTitle>Informações do cliente</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
            <div>
              <dt className="text-muted-foreground">
                {client.type === "PF" ? "CPF" : "CNPJ"}
              </dt>
              <dd className="font-mono">{client.document}</dd>
            </div>
            {client.email && (
              <div>
                <dt className="text-muted-foreground flex items-center gap-1">
                  <Mail className="size-3" /> E-mail
                </dt>
                <dd>{client.email}</dd>
              </div>
            )}
            {client.phone && (
              <div>
                <dt className="text-muted-foreground flex items-center gap-1">
                  <Phone className="size-3" /> Telefone
                </dt>
                <dd className="font-mono">{client.phone}</dd>
              </div>
            )}
            <div>
              <dt className="text-muted-foreground">Veículos</dt>
              <dd>
                <Badge variant="outline">{vehicles.length}</Badge>
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Car className="size-5 text-muted-foreground" />
              <div>
                <CardTitle>Veículos</CardTitle>
                <CardDescription>
                  {vehiclesLoading
                    ? "Carregando..."
                    : `${vehicles.length} ${vehicles.length === 1 ? "veículo" : "veículos"} cadastrados`}
                </CardDescription>
              </div>
            </div>
            <Button onClick={() => setVehicleDialogOpen(true)}>
              <Plus className="mr-2 size-4" />
              Novo veículo
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {vehiclesError && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{vehiclesError}</AlertDescription>
            </Alert>
          )}
          <ClientVehiclesTable
            vehicles={vehicles}
            isLoading={vehiclesLoading}
          />
        </CardContent>
      </Card>

      {clientId && (
        <AddVehicleDialog
          clientId={clientId}
          open={vehicleDialogOpen}
          onOpenChange={setVehicleDialogOpen}
          onCreated={refetchVehicles}
        />
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Wrench className="size-5 text-muted-foreground" />
            <div>
              <CardTitle>Ordens de serviço</CardTitle>
              <CardDescription>
                {ordersLoading
                  ? "Carregando..."
                  : `${orders.length} ${orders.length === 1 ? "ordem" : "ordens"} recentes`}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {ordersError && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{ordersError}</AlertDescription>
            </Alert>
          )}
          <ClientOrdersTable orders={orders} isLoading={ordersLoading} />
        </CardContent>
      </Card>
    </div>
  );
}
