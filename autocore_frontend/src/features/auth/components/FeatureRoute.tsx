import { Navigate } from "react-router";
import { useAuth } from "../state/auth.context";

interface FeatureRouteProps {
  featureKey: string;
  children: React.ReactNode;
}

export function FeatureRoute({ featureKey, children }: FeatureRouteProps) {
  const { hasFeature, isLoading } = useAuth();

  if (isLoading) return null;

  if (!hasFeature(featureKey)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
