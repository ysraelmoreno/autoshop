import { LogOut } from "lucide-react";
import { useAuth } from "../state/auth.context";
import { Button } from "../../../components/ui/button";

export function UserProfile() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div className="flex items-center gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-medium text-muted-foreground">
        {user.email.charAt(0).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="truncate text-sm font-medium text-foreground">
          {user.email}
        </p>
        <p className="text-xs text-muted-foreground">Administrador</p>
      </div>
      <Button variant="ghost" size="icon" onClick={logout} title="Sair">
        <LogOut className="size-4" />
      </Button>
    </div>
  );
}
