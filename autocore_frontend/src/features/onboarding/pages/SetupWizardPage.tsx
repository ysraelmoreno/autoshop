import { useState } from "react";
import { Progress } from "../../../components/ui/progress";
import { WelcomeStep } from "../components/WelcomeStep";
import { BranchStep } from "../components/BranchStep";
import { TeamStep } from "../components/TeamStep";
import { CompletionStep } from "../components/CompletionStep";

const TOTAL_STEPS = 4;

export function SetupWizardPage() {
  const [currentStep, setCurrentStep] = useState(0);

  const progressValue = ((currentStep + 1) / TOTAL_STEPS) * 100;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-muted p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-primary)/8%,transparent_70%)]" />

      <div className="relative z-10 flex w-full max-w-2xl flex-col gap-8">
        <div className="space-y-4">
          <p className="text-center text-sm font-medium text-muted-foreground">
            Passo {currentStep + 1} de {TOTAL_STEPS}
          </p>
          <Progress value={progressValue} className="h-2" />
        </div>

        <div className="flex justify-center">
          {currentStep === 0 && (
            <WelcomeStep onNext={() => setCurrentStep(1)} />
          )}
          {currentStep === 1 && (
            <BranchStep
              onNext={() => setCurrentStep(2)}
              onBack={() => setCurrentStep(0)}
            />
          )}
          {currentStep === 2 && (
            <TeamStep
              onNext={() => setCurrentStep(3)}
              onBack={() => setCurrentStep(1)}
            />
          )}
          {currentStep === 3 && <CompletionStep />}
        </div>
      </div>
    </div>
  );
}
