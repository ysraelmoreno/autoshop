import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { featureRoutes } from "./features/registry";
import { AuthGuard, authRoutes } from "./features/auth";
import { AcceptInvitePage } from "./features/tenants/pages/AcceptInvitePage";

export const router = createBrowserRouter([
  ...authRoutes,
  {
    path: "/invite/:token",
    Component: AcceptInvitePage,
  },
  {
    path: "/",
    Component: AuthGuard,
    children: [
      {
        Component: Layout,
        children: featureRoutes,
      },
    ],
  },
]);
