import type { RouteObject } from "react-router";
import { SetupWizardPage } from "./pages/SetupWizardPage";

export const onboardingRoutes: RouteObject[] = [
  { path: "/setup", Component: SetupWizardPage },
];
