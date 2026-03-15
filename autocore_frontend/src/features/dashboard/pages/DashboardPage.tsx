import {
  Car,
  Wrench,
  DollarSign,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import { useMemo } from "react";
import { useAuth } from "../../auth/state/auth.context";
import { useDashboardKpis } from "../hooks";
import { KpiCard, KpiCardSkeleton } from "../components/KpiCard";
import { RevenueChart } from "../components/RevenueChart";
import { OrdersChart } from "../components/OrdersChart";
import { OrderStatusChart } from "../components/OrderStatusChart";
import { LastOrdersTable } from "../components/LastOrdersTable";
import type { DashboardKpis } from "../types";

type KpiKey = keyof DashboardKpis;

interface KpiConfig {
  key: KpiKey;
  title: string;
  icon: typeof Car;
  feature: string;
  format?: (v: number) => string;
}

const ALL_KPI_CONFIGS: KpiConfig[] = [
  {
    key: "vehiclesInStock",
    title: "Veículos em estoque",
    icon: Car,
    feature: "VEHICLE_STOCK",
  },
  {
    key: "activeServiceOrders",
    title: "Ordens em andamento",
    icon: Wrench,
    feature: "SERVICE_ORDERS",
  },
  {
    key: "monthlyRevenue",
    title: "Faturamento do mês",
    icon: DollarSign,
    feature: "FINANCE",
    format: (v: number) => `R$ ${v.toLocaleString("pt-BR")}`,
  },
  {
    key: "completedToday",
    title: "Serviços concluídos hoje",
    icon: CheckCircle,
    feature: "SERVICE_ORDERS",
  },
];

interface AlertConfig {
  tipo: string;
  feature: string;
  items: string[];
}

const ALL_ALERTS: AlertConfig[] = [
  {
    tipo: "Veículos parados",
    feature: "VEHICLE_STOCK",
    items: ["Fiat Uno 2017 - 15 dias", "Chevrolet Onix 2019 - 9 dias"],
  },
  {
    tipo: "Peças com estoque baixo",
    feature: "PARTS",
    items: ["Óleo 5W30 - 3 unidades", "Filtro de ar - 2 unidades"],
  },
  {
    tipo: "Ordens atrasadas",
    feature: "SERVICE_ORDERS",
    items: ["OS-2387 - 3 dias de atraso", "OS-2391 - 1 dia de atraso"],
  },
];

export function DashboardPage() {
  const { hasFeature } = useAuth();
  const { data: kpis, isLoading: kpisLoading } = useDashboardKpis();

  const kpiConfigs = useMemo(
    () => ALL_KPI_CONFIGS.filter((c) => hasFeature(c.feature)),
    [hasFeature],
  );

  const alertas = useMemo(
    () => ALL_ALERTS.filter((a) => hasFeature(a.feature)),
    [hasFeature],
  );

  const showServiceOrders = hasFeature("SERVICE_ORDERS");
  const showFinance = hasFeature("FINANCE");

  const gridCols =
    kpiConfigs.length >= 4
      ? "lg:grid-cols-4"
      : kpiConfigs.length === 3
        ? "lg:grid-cols-3"
        : "lg:grid-cols-2";

  return (
    <div className="p-6 space-y-6">
      {kpiConfigs.length > 0 && (
        <div className={`grid grid-cols-1 md:grid-cols-2 ${gridCols} gap-6`}>
          {kpisLoading || !kpis
            ? kpiConfigs.map((c) => <KpiCardSkeleton key={c.key} />)
            : kpiConfigs.map((config) => (
                <KpiCard
                  key={config.key}
                  title={config.title}
                  icon={config.icon}
                  item={kpis[config.key]}
                  format={config.format}
                />
              ))}
        </div>
      )}

      {(showFinance || showServiceOrders) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {showFinance && <RevenueChart />}
          {showServiceOrders && <OrdersChart />}
          {showServiceOrders && <OrderStatusChart />}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {showServiceOrders && <LastOrdersTable />}

        {alertas.length > 0 && (
          <div className="bg-white dark:bg-card rounded-xl border border-gray-200 dark:border-border shadow-sm p-6">
            <h3 className="text-base font-semibold text-gray-900 dark:text-foreground mb-4">
              Alertas
            </h3>
            <div className="space-y-4">
              {alertas.map((alerta) => (
                <div key={alerta.tipo} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span className="text-sm font-medium text-gray-900 dark:text-foreground">
                      {alerta.tipo}
                    </span>
                  </div>
                  <div className="ml-6 space-y-1">
                    {alerta.items.map((item, index) => (
                      <p
                        key={index}
                        className="text-sm text-gray-600 dark:text-muted-foreground"
                      >
                        • {item}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
