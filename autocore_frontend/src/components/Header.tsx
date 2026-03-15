import { Search, Bell, Plus } from "lucide-react";
import { Link } from "react-router";
import { ThemeSelector } from "./ThemeSelector";

export function Header() {
  return (
    <header className="bg-white dark:bg-card border-b border-gray-200 dark:border-border px-6 py-4 shrink-0">
      <div className="flex items-center gap-4 w-full justify-between">
        {/* Search */}
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar cliente, placa, OS..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-muted border border-gray-200 dark:border-border rounded-lg text-sm text-gray-900 dark:text-foreground placeholder:text-gray-500 dark:placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Link
            to="/ordens-servico/nova"
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Nova Ordem de Serviço
          </Link>

          <ThemeSelector />

          <button className="relative p-2.5 rounded-lg text-gray-600 dark:text-muted-foreground hover:bg-gray-100 dark:hover:bg-muted transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-card" />
          </button>
        </div>
      </div>
    </header>
  );
}
