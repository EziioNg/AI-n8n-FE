"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Clock, Loader2, AlertCircle } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import Link from "next/link";
import ProgressSteps from "@/components/ui/ProgressSteps";
import { wsClient } from "@/lib/websocket/client";
import { createBrief } from "@/lib/api/briefs.api";
import { isAuthenticated } from "@/lib/api/auth.api";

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

  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [message, setMessage] = useState("Initializing...");
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [briefId, setBriefId] = useState(null);
  const [isClient, setIsClient] = useState(false);

  // Prevent duplicate HTTP requests in React StrictMode
  const hasStartedRequest = useRef(false);

  useEffect(() => {
    // Mark as client-side after hydration
    setIsClient(true);

    // Check sessionStorage after hydration (client-side only)
    if (
      typeof window !== "undefined" &&
      !sessionStorage.getItem("pendingBrief")
    ) {
      setError("No brief data found. Please create a brief first.");
      return;
    }

    if (!isAuthenticated()) {
      router.push("/login");
      return;
    }

    // console.log("Progression page mounted");
    // Read DTO from sessionStorage
    const storedBrief = sessionStorage.getItem("pendingBrief");
    if (!storedBrief) {
      return;
    }

    let briefDto;
    try {
      briefDto = JSON.parse(storedBrief);
    } catch (error) {
      setError("Invalid brief data. Please try again.");
      return;
    }

    const socketId = briefDto.socketId;
    // console.log("Progression page: socketId from sessionStorage:", socketId);

    // Ensure WebSocket is connected
    if (!wsClient.isConnected()) {
      // console.log("Connecting WebSocket...");
      wsClient.connect();
    }

    setIsConnected(wsClient.isConnected());

    // Subscribe to progress events immediately (before HTTP request)
    // Backend emits to this socket only, so no filtering needed
    const cleanup = wsClient.onProgress("progress", (event) => {
      // console.log("Progress event received:", event);
      // console.log(
      //   "Updating React state - progress:",
      //   event.progress,
      //   "message:",
      //   event.message,
      // );

      // Update UI immediately - no briefId filtering needed
      // Backend already targets this socket via socketId
      setProgress(event.progress);
      setMessage(event.message);
      setIsConnected(wsClient.isConnected());

      // Calculate current step based on progress
      const stepIndex = Math.min(
        Math.floor(event.progress / (100 / progressSteps.length)),
        progressSteps.length - 1,
      );
      setCurrentStep(stepIndex);

      // console.log("React state updated - currentStep:", stepIndex);

      // Redirect to result page when 100% complete
      if (event.progress === 100) {
        setTimeout(() => {
          // console.log(
          //   "Progress 100% reached, redirecting to result page with briefId:",
          //   event.briefId,
          // );
          sessionStorage.removeItem("pendingBrief");
          router.push(`/result/${event.briefId}`);
        }, 1000);
      }
    });

    // console.log("WebSocket listener registered");

    // Call API to create brief (only once)
    const createBriefAsync = async () => {
      if (hasStartedRequest.current) {
        // console.log("HTTP request already started, skipping duplicate");
        return;
      }
      hasStartedRequest.current = true;

      try {
        setMessage("Sending request to backend...");
        // console.log("HTTP request started with socketId:", socketId);
        const result = await createBrief(briefDto);

        // Get briefId from response (for redirect only)
        const newBriefId = result.id;
        // console.log("HTTP response received, briefId:", newBriefId);
        setBriefId(newBriefId);

        setMessage("Brief created, waiting for progress updates...");
      } catch (error) {
        setError(error.message || "Failed to create brief. Please try again.");
        sessionStorage.removeItem("pendingBrief");
      }
    };

    createBriefAsync();

    // Cleanup on unmount
    return () => {
      // console.log(
      //   "Progression page unmounting, cleaning up WebSocket listener",
      // );
      cleanup();
    };
  }, [router]);

  // Don't render until client-side hydration is complete
  if (!isClient) {
    return null;
  }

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
              Error Creating Brief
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
