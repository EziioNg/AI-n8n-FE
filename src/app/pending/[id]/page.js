"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Clock, Loader2, AlertCircle } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import Link from "next/link";
import ProgressSteps from "@/components/ui/ProgressSteps";
import { wsClient } from "@/lib/websocket/client";

const progressSteps = [
  "Request Received",
  "Brief Saved",
  "n8n Webhook Started",
  "AI Generation",
  "Content Saved",
  "Final Processing",
  "Completed",
];

export default function PendingPage() {
  const router = useRouter();
  const params = useParams();
  const briefId = params.id;

  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [message, setMessage] = useState("Initializing...");
  const [error, setError] = useState(briefId ? null : "Brief ID not provided");
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!briefId) {
      return;
    }

    // Connect to WebSocket
    wsClient.connect();

    // Listen for progress events
    const cleanup = wsClient.onProgress(briefId, (event) => {
      // console.log("Progress event:", event);
      setProgress(event.progress);
      setMessage(event.message);
      setIsConnected(wsClient.isConnected());

      // Calculate current step based on progress
      const stepIndex = Math.min(
        Math.floor(event.progress / (100 / progressSteps.length)),
        progressSteps.length - 1,
      );
      setCurrentStep(stepIndex);

      // Redirect to result page when 100% complete
      if (event.progress === 100) {
        setTimeout(() => {
          router.push(`/result/${briefId}`);
        }, 1000);
      }
    });

    // Cleanup on unmount
    return () => {
      cleanup();
      // Don't disconnect globally, just remove this listener
    };
  }, [briefId, router]);

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)] animate-fade-in">
        <div className="w-full max-w-lg space-y-6">
          <GlassCard hover={false} className="text-center py-12 px-8">
            <div className="relative w-16 h-16 mx-auto mb-6">
              <div className="absolute inset-0 rounded-2xl bg-linear-to-br from-accent-error to-red-600 opacity-20 animate-pulse-glow blur-xl" />
              <div className="relative w-16 h-16 rounded-2xl bg-linear-to-br from-accent-error to-red-600 flex items-center justify-center shadow-2xl shadow-accent-error/30">
                <AlertCircle className="w-8 h-8 text-white" />
              </div>
            </div>

            <h2 className="text-xl font-bold font-heading mb-3 text-text-primary">
              Error Loading Progress
            </h2>

            <p className="text-sm text-text-secondary mb-6 leading-relaxed">
              {error}
            </p>

            <Link href="/">
              <Button size="lg" className="w-full">
                Return to Dashboard
              </Button>
            </Link>
          </GlassCard>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-8rem)] animate-fade-in">
      <div className="w-full max-w-2xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-accent-purple/20 animate-ping" />
              <Loader2 className="w-8 h-8 text-accent-purple animate-spin relative" />
            </div>
            <h1 className="text-2xl font-bold font-heading text-text-primary">
              Processing Your Brief
            </h1>
          </div>
          <p className="text-sm text-text-secondary">
            AI is generating your marketing content. This may take a few
            minutes.
          </p>
        </div>

        {/* Progress Steps */}
        <GlassCard hover={false} className="py-8 px-6">
          <ProgressSteps steps={progressSteps} currentStep={currentStep} />
        </GlassCard>

        {/* Current Status */}
        <GlassCard hover={false} className="py-6 px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-linear-to-br from-accent-purple to-accent-blue flex items-center justify-center shadow-lg shadow-accent-purple/20">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-xs text-text-muted uppercase tracking-wider mb-1">
                  Current Status
                </p>
                <p className="text-sm font-semibold text-text-primary">
                  {message}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold gradient-text">{progress}%</p>
              <p className="text-xs text-text-muted">Complete</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-6 h-2 bg-bg-glass rounded-full overflow-hidden">
            <div
              className="h-full bg-linear-to-r from-accent-purple to-accent-blue transition-all duration-500 ease-out rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </GlassCard>

        {/* Connection Status */}
        <div className="flex items-center justify-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              isConnected
                ? "bg-accent-success animate-pulse"
                : "bg-accent-error"
            }`}
          />
          <p className="text-xs text-text-muted">
            {isConnected ? "Connected" : "Connecting..."}
          </p>
        </div>

        {/* Cancel Button */}
        <div className="text-center">
          <Link href="/">
            <Button variant="ghost" size="sm">
              Cancel and Return to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
