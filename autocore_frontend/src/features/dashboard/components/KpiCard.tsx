import { type LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { Skeleton } from "../../../components/ui/skeleton";
import type { KpiItem } from "../types";

interface KpiCardProps {
  title: string;
  icon: LucideIcon;
  item: KpiItem;
  format?: (v: number) => string;
}

export function KpiCard({ title, icon: Icon, item, format = String }: KpiCardProps) {
  const isPositive = item.changePercent >= 0;

  return (
    <div className="bg-white dark:bg-card rounded-xl border border-gray-200 dark:border-border shadow-sm p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 dark:text-muted-foreground mb-1">
            {title}
          </p>
          <p className="text-2xl font-semibold text-gray-900 dark:text-foreground mb-2">
            {format(item.value)}
          </p>
          <div className="flex items-center gap-1">
            {isPositive ? (
              <TrendingUp className="w-4 h-4 text-green-600" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-600" />
            )}
            <span
              className={`text-sm font-medium ${isPositive ? "text-green-600" : "text-red-600"}`}
            >
              {isPositive ? "+" : ""}
              {item.changePercent}%
            </span>
          </div>
        </div>
        <div className="p-3 bg-blue-50 dark:bg-muted rounded-lg">
          <Icon className="w-6 h-6 text-blue-600 dark:text-foreground" />
        </div>
      </div>
    </div>
  );
}

export function KpiCardSkeleton() {
  return (
    <div className="bg-white dark:bg-card rounded-xl border border-gray-200 dark:border-border shadow-sm p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-4 w-16" />
        </div>
        <Skeleton className="h-12 w-12 rounded-lg" />
      </div>
    </div>
  );
}
