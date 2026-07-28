import { Check } from "lucide-react";

export default function ProgressSteps({ steps, currentStep }) {
  return (
    <div className="flex items-center justify-center w-full max-w-lg mx-auto">
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isCurrent = index === currentStep;
        const isLast = index === steps.length - 1;

        return (
          <div key={index} className="flex items-center flex-1 last:flex-none">
            {/* Step circle */}
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-500 relative
                  ${
                    isCompleted
                      ? "bg-gradient-to-br from-accent-purple to-accent-purple-light text-white shadow-lg shadow-accent-purple/30"
                      : isCurrent
                        ? "bg-gradient-to-br from-accent-purple to-accent-purple-light text-white animate-pulse-glow shadow-lg shadow-accent-purple/30"
                        : "glass text-text-muted border border-border-glass"
                  }`}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <span>{index + 1}</span>
                )}
                {isCurrent && (
                  <div className="absolute inset-0 rounded-full bg-accent-purple/20 animate-ping" />
                )}
              </div>
              <span
                className={`text-xs mt-2 font-medium text-center max-w-[90px] leading-tight
                  ${
                    isCompleted || isCurrent
                      ? "text-text-primary"
                      : "text-text-muted"
                  }`}
              >
                {step}
              </span>
            </div>

            {/* Connector line */}
            {!isLast && (
              <div className="flex-1 h-[2px] mx-2 mt-[-20px] rounded-full overflow-hidden bg-border-glass">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${
                    isCompleted
                      ? "w-full bg-gradient-to-r from-accent-purple to-accent-purple-light"
                      : "w-0"
                  }`}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
