import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../auth/state/auth.context";
import { dashboardService } from "../services";
import type {
  DashboardKpis,
  OrdersHistory,
  OrderStatusDistribution,
  RevenueHistory,
  ServiceOrderSummary,
} from "../types";

function useTenantId() {
  const { user } = useAuth();
  return user?.tenantId;
}

export function useDashboardKpis() {
  const tenantId = useTenantId();
  const [data, setData] = useState<DashboardKpis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const kpis = await dashboardService.getKpis();
      setData(kpis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar KPIs");
    } finally {
      setIsLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, isLoading, error, refetch: fetch };
}

export function useRevenueHistory() {
  const tenantId = useTenantId();
  const [data, setData] = useState<RevenueHistory | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const history = await dashboardService.getRevenueHistory();
      setData(history);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar faturamento",
      );
    } finally {
      setIsLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, isLoading, error, refetch: fetch };
}

export function useOrdersHistory() {
  const tenantId = useTenantId();
  const [data, setData] = useState<OrdersHistory | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const history = await dashboardService.getOrdersHistory();
      setData(history);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar ordens",
      );
    } finally {
      setIsLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, isLoading, error, refetch: fetch };
}

export function useOrderStatusDistribution() {
  const tenantId = useTenantId();
  const [data, setData] = useState<OrderStatusDistribution | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const distribution =
        await dashboardService.getOrderStatusDistribution();
      setData(distribution);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erro ao carregar status das ordens",
      );
    } finally {
      setIsLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, isLoading, error, refetch: fetch };
}

export function useLastOrders(limit = 5) {
  const tenantId = useTenantId();
  const [data, setData] = useState<ServiceOrderSummary[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const orders = await dashboardService.getLastOrders(limit);
      setData(orders);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar ordens",
      );
    } finally {
      setIsLoading(false);
    }
  }, [limit, tenantId]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return { data, isLoading, error, refetch: fetchOrders };
}
