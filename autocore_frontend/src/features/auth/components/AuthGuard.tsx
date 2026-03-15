import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../state/auth.context";
import { Skeleton } from "../../../components/ui/skeleton";

export function AuthGuard() {
  const { isAuthenticated, isLoading, onboardingCompleted, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Skeleton className="h-12 w-48" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const isAdmin = user?.roleName === "ADMIN";
  if (isAdmin && !onboardingCompleted && location.pathname !== "/setup") {
    return <Navigate to="/setup" replace />;
  }

  return <Outlet />;
}
