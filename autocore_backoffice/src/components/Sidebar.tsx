import { Link, useLocation } from "react-router";
import { Shield } from "lucide-react";
import { menuItems } from "../features/registry";
import { UserProfile } from "../features/auth/components/UserProfile";

export function Sidebar() {
  const location = useLocation();

  return (
    <div className="w-64 min-w-[16rem] bg-white dark:bg-sidebar border-r border-gray-200 dark:border-sidebar-border flex flex-col shrink-0">
      <div className="p-6 border-b border-gray-200 dark:border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <span className="font-semibold text-lg text-gray-900 dark:text-sidebar-foreground">
              Backoffice
            </span>
            <p className="text-[10px] leading-none text-muted-foreground -mt-0.5">
              AutoCore Admin
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-0.5">
          {menuItems.map((item) => {
            const isActive =
              item.path === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.path);
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                    isActive
                      ? "bg-primary/5 text-primary border-l-[3px] border-l-primary"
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

      <div className="p-4 border-t border-gray-200 dark:border-sidebar-border">
        <UserProfile />
      </div>
    </div>
  );
}
