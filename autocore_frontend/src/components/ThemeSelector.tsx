import { useTheme } from "next-themes";
import { Moon, Sun, Monitor } from "lucide-react";
import { useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";

const options: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Claro", icon: Sun },
  { value: "dark", label: "Escuro", icon: Moon },
  { value: "system", label: "Sistema", icon: Monitor },
];

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const current = (theme ?? "system") as Theme;

  if (!mounted) {
    return (
      <div className="flex items-center gap-1 p-1 rounded-lg bg-gray-100 dark:bg-muted">
        <div className="w-8 h-8 rounded-md bg-gray-200 dark:bg-muted animate-pulse" />
        <div className="w-8 h-8 rounded-md bg-gray-200 dark:bg-muted animate-pulse" />
        <div className="w-8 h-8 rounded-md bg-gray-200 dark:bg-muted animate-pulse" />
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-0.5 p-1 rounded-lg bg-gray-100 dark:bg-muted border border-gray-200 dark:border-transparent"
      role="radiogroup"
      aria-label="Tema"
    >
      {options.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={current === value}
          aria-label={label}
          title={label}
          onClick={() => setTheme(value)}
          className={`p-2 rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
            current === value
              ? "bg-white dark:bg-card text-blue-600 dark:text-blue-400 shadow-sm text-gray-900 dark:text-foreground"
              : "text-gray-500 dark:text-muted-foreground hover:text-gray-700 dark:hover:text-foreground hover:bg-gray-200/80 dark:hover:bg-accent"
          }`}
        >
          <Icon className="w-5 h-5" />
        </button>
      ))}
    </div>
  );
}
