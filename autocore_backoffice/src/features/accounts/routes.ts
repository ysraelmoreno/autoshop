import type { RouteObject } from "react-router";
import { AccountsPage } from "./pages/AccountsPage";
import { AccountDetailPage } from "./pages/AccountDetailPage";

export const accountsRoutes: RouteObject[] = [
  {
    path: "accounts",
    children: [
      { index: true, Component: AccountsPage },
      { path: ":accountId", Component: AccountDetailPage },
    ],
  },
];
