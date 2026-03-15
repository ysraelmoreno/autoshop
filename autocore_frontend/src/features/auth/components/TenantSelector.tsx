import { useState } from "react";
import { Building2, Check, ChevronDown, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../components/ui/dropdown-menu";
import { Skeleton } from "../../../components/ui/skeleton";
import { useAuth } from "../state/auth.context";

export function TenantSelector() {
  const { user, tenants, selectTenant } = useAuth();
  const [isSwitching, setIsSwitching] = useState(false);

  if (!user) return null;

  const currentTenantId = user.tenantId;
  const currentTenant = tenants.find((t) => t.id === currentTenantId);

  async function handleSelect(tenantId: string) {
    if (tenantId === currentTenantId) return;
    setIsSwitching(true);
    try {
      await selectTenant(tenantId);
    } finally {
      setIsSwitching(false);
    }
  }

  if (tenants.length === 0) {
    return <Skeleton className="h-10 w-full rounded-lg" />;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={isSwitching}
        className="w-full flex items-center justify-between px-3 py-2.5 bg-gray-100 dark:bg-sidebar-accent text-gray-900 dark:text-sidebar-accent-foreground rounded-lg border border-gray-200 dark:border-transparent hover:bg-gray-200/80 dark:hover:bg-sidebar-accent/80 transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70"
      >
        <span className="flex items-center gap-2 min-w-0">
          <Building2 className="w-4 h-4 shrink-0 text-gray-500 dark:text-muted-foreground" />
          <span className="text-sm font-medium truncate">
            {currentTenant?.tradeName ?? "Selecionar tenant"}
          </span>
        </span>
        {isSwitching ? (
          <Loader2 className="w-4 h-4 text-gray-500 dark:text-muted-foreground shrink-0 animate-spin" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-500 dark:text-muted-foreground shrink-0" />
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        className="w-[var(--radix-dropdown-menu-trigger-width)]"
      >
        <DropdownMenuLabel>Seus tenants</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {tenants.map((tenant) => {
          const isActive = tenant.id === currentTenantId;
          return (
            <DropdownMenuItem
              key={tenant.id}
              onClick={() => handleSelect(tenant.id)}
              className="flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Building2 className="w-4 h-4 shrink-0" />
                <span className="flex flex-col min-w-0">
                  <span className="truncate text-sm">{tenant.tradeName}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {tenant.legalName}
                  </span>
                </span>
              </span>
              {isActive && <Check className="w-4 h-4 shrink-0 text-primary" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
