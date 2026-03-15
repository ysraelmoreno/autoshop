import { Link, useLocation } from "react-router";
import { Car } from "lucide-react";
import { useMemo } from "react";
import { getEnabledFeatures } from "../features/registry";
import { useAuth } from "../features/auth/state/auth.context";
import { TenantSelector } from "../features/auth/components/TenantSelector";
import { UserProfile } from "../features/auth/components/UserProfile";

export function Sidebar() {
  const location = useLocation();
  const { enabledFeatures } = useAuth();

  const visibleItems = useMemo(
    () =>
      getEnabledFeatures(enabledFeatures).map((f) => ({
        path: f.menu.path,
        label: f.menu.label,
        icon: f.menu.icon,
      })),
    [enabledFeatures],
  );

  return (
    <div className="w-64 min-w-[16rem] bg-white dark:bg-sidebar border-r border-gray-200 dark:border-sidebar-border flex flex-col shrink-0">
      {/* Logo and Tenant */}
      <div className="p-6 border-b border-gray-200 dark:border-sidebar-border">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-blue-600 dark:bg-blue-500 rounded-lg flex items-center justify-center shrink-0">
            <Car className="w-5 h-5 text-white" />
          </div>
          <span className="font-semibold text-lg text-gray-900 dark:text-sidebar-foreground">
            AutoCore
          </span>
        </div>

        <TenantSelector />
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-0.5">
          {visibleItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                    isActive
                      ? "bg-blue-50 dark:bg-sidebar-accent text-blue-700 dark:text-sidebar-primary border-l-[3px] border-l-blue-600 dark:border-l-transparent"
                      : "text-gray-700 dark:text-sidebar-foreground hover:bg-gray-100 dark:hover:bg-sidebar-accent border-l-[3px] border-l-transparent"
                  }`}
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-gray-200 dark:border-sidebar-border">
        <UserProfile />
      </div>
    </div>
  );
}
