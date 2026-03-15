import { useLocation } from "react-router";
import { menuItems } from "../features/registry";

function getPageTitle(pathname: string): string {
  if (pathname === "/") return "Dashboard";
  const item = menuItems.find((m) => pathname.startsWith(m.path) && m.path !== "/");
  return item?.label ?? "Backoffice";
}

export function Header() {
  const location = useLocation();
  const title = getPageTitle(location.pathname);

  return (
    <header className="h-14 border-b border-gray-200 dark:border-header-border bg-white dark:bg-header flex items-center px-6 shrink-0">
      <h2 className="text-base font-medium text-gray-900 dark:text-header-foreground">
        {title}
      </h2>
    </header>
  );
}
