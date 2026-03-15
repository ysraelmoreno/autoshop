import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { featureRoutes } from "./features/registry";
import { AuthGuard } from "./features/auth";
import { authRoutes } from "./features/auth";
import { onboardingRoutes } from "./features/onboarding/routes";

export const router = createBrowserRouter([
  ...authRoutes,
  {
    path: "/",
    Component: AuthGuard,
    children: [
      ...onboardingRoutes,
      {
        Component: Layout,
        children: featureRoutes,
      },
    ],
  },
]);
