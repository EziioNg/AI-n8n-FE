"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Zap, ArrowRight, Mail, Lock, AlertCircle } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import { login } from "@/lib/api/auth.api";

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field-specific error when user types
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    // Clear API error when user types
    if (apiError) setApiError("");
  };

  const validate = () => {
    const errs = {};

    if (!formData.email.trim()) {
      errs.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      errs.password = "Password is required";
    } else if (formData.password.length < 6) {
      errs.password = "Password must be at least 6 characters";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setApiError("");

    try {
      // console.log("login info: ", formData);
      await login(formData);
      router.push("/");
    } catch (error) {
      setApiError(
        error.message || "Login failed. Please check your credentials.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 animate-fade-in">
      {/* Background elements */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div
          className="absolute w-100 h-100 rounded-full animate-float-1 opacity-20 blur-[100px]"
          style={{
            background: "radial-gradient(circle, #6c5ce7, transparent 70%)",
            top: "10%",
            right: "10%",
          }}
        />
        <div
          className="absolute w-75 h-75 rounded-full animate-float-2 opacity-15 blur-[80px]"
          style={{
            background: "radial-gradient(circle, #00d2ff, transparent 70%)",
            bottom: "20%",
            left: "10%",
          }}
        />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-linear-to-br from-accent-purple to-accent-blue mb-4 shadow-xl shadow-accent-purple/30">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold font-heading text-text-primary mb-2">
            Welcome back
          </h1>
          <p className="text-sm text-text-secondary">
            Sign in to your AI GameContent account
          </p>
        </div>

        {/* Login Form */}
        <GlassCard hover={false} className="p-8">
          {/* Demo Login Hint */}
          <div className="mb-6 rounded-xl border border-accent-blue/20 bg-accent-blue/5 p-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 text-accent-blue shrink-0" />
              <div className="text-xs">
                <p className="font-semibold text-text-primary mb-2">
                  Demo Account
                </p>

                <div className="space-y-1 font-mono text-text-secondary">
                  <div>
                    <span className="text-text-muted">Email:</span>{" "}
                    user1@gmail.com
                  </div>
                  <div>
                    <span className="text-text-muted">Password:</span> Aa@123
                  </div>
                </div>

                <p className="mt-3 text-[11px] text-text-muted">
                  Use this account if you just want to explore the application.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-xs font-medium text-text-secondary"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={`w-full input-glass rounded-xl pl-10 pr-4 py-2.5 text-sm ${
                    errors.email ? "border-accent-error" : ""
                  }`}
                  aria-invalid={errors.email ? "true" : "false"}
                  aria-describedby={errors.email ? "email-error" : undefined}
                />
              </div>
              {errors.email && (
                <p
                  id="email-error"
                  className="text-[11px] text-accent-error flex items-center gap-1"
                >
                  <AlertCircle className="w-3 h-3" />
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-xs font-medium text-text-secondary"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={`w-full input-glass rounded-xl pl-10 pr-4 py-2.5 text-sm ${
                    errors.password ? "border-accent-error" : ""
                  }`}
                  aria-invalid={errors.password ? "true" : "false"}
                  aria-describedby={
                    errors.password ? "password-error" : undefined
                  }
                />
              </div>
              {errors.password && (
                <p
                  id="password-error"
                  className="text-[11px] text-accent-error flex items-center gap-1"
                >
                  <AlertCircle className="w-3 h-3" />
                  {errors.password}
                </p>
              )}
            </div>

            {/* Forgot Password Link */}
            <div className="text-right">
              <Link
                href="#"
                className="text-xs text-accent-purple-light hover:text-accent-purple transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            {/* API Error */}
            {apiError && (
              <div className="p-3 rounded-lg bg-accent-error/10 border border-accent-error/20">
                <p className="text-xs text-accent-error flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {apiError}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              size="lg"
              loading={loading}
              className="w-full"
            >
              Sign In
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          {/* Register Link */}
          <div className="mt-6 pt-6 border-t border-border-glass text-center">
            <p className="text-sm text-text-secondary">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="text-accent-purple-light hover:text-accent-purple font-medium transition-colors"
              >
                Create one
              </Link>
            </p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
