"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Gamepad2,
  Users,
  Target,
  Sparkles,
  Send,
  X,
  Plus,
  ChevronDown,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import {
  genreOptions,
  platformOptions,
  campaignTypes,
  contentTypeOptions,
  toneOptions,
  regionOptions,
} from "@/data/mockData";
import Link from "next/link";
import { createBrief } from "@/lib/api/briefs.api";
import { isAuthenticated } from "@/lib/api/auth.api";
import { wsClient } from "@/lib/websocket/client";

const initialFormState = {
  gameName: "",
  genre: "",
  platforms: [],
  description: "",
  ageRange: [18, 35],
  region: "",
  playerPersona: "",
  campaignType: "",
  contentTypes: [],
  tone: "",
  keyFeatures: [],
  competitors: "",
  specialInstructions: "",
};

function SectionHeader({ icon: Icon, title, description, gradient }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <div
        className={`w-9 h-9 rounded-xl bg-linear-to-br ${gradient} flex items-center justify-center shrink-0`}
      >
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <h3 className="text-sm font-semibold font-heading text-text-primary">
          {title}
        </h3>
        <p className="text-xs text-text-muted">{description}</p>
      </div>
    </div>
  );
}

function InputField({ label, required, error, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-text-secondary">
        {label}
        {required && <span className="text-accent-error ml-0.5">*</span>}
      </label>
      {children}
      {error && (
        <p className="text-[11px] text-accent-error animate-fade-in">{error}</p>
      )}
    </div>
  );
}

export default function CreateBrief() {
  const router = useRouter();
  const [form, setForm] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [featureInput, setFeatureInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // Mark as client-side after hydration
    setIsClient(true);

    if (!isAuthenticated()) {
      router.push("/login");
      return;
    }
  }, [router]);

  // Don't render until client-side hydration is complete
  if (!isClient) {
    return null;
  }

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const toggleArrayItem = (field, item) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter((i) => i !== item)
        : [...prev[field], item],
    }));
  };

  const addFeature = () => {
    const trimmed = featureInput.trim();
    if (trimmed && !form.keyFeatures.includes(trimmed)) {
      update("keyFeatures", [...form.keyFeatures, trimmed]);
      setFeatureInput("");
    }
  };

  const removeFeature = (feature) => {
    update(
      "keyFeatures",
      form.keyFeatures.filter((f) => f !== feature),
    );
  };

  const validate = () => {
    const errs = {};
    if (!form.gameName.trim()) errs.gameName = "Game name is required";
    if (!form.genre) errs.genre = "Please select a genre";
    if (form.platforms.length === 0)
      errs.platforms = "Select at least one platform";
    if (!form.description.trim())
      errs.description = "Please describe your game";
    if (!form.campaignType) errs.campaignType = "Select a campaign type";
    if (form.contentTypes.length === 0)
      errs.contentTypes = "Select at least one content type";
    if (!form.tone) errs.tone = "Please select a tone";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    // Check authentication
    if (!isAuthenticated()) {
      router.push("/login");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    // Connect to WebSocket first to get socket.id
    wsClient.connect();

    // Wait for connection to get socket.id
    const waitForConnection = () => {
      if (wsClient.isConnected()) {
        const socketId = wsClient.getSocketId();
        // console.log("WebSocket connected, socketId:", socketId);

        // Map form to backend DTO
        const briefDto = {
          gameName: form.gameName,
          genre: form.genre,
          platforms: form.platforms,
          description: form.description,
          ageRange: form.ageRange,
          region: form.region || "Global",
          playerPersona: form.playerPersona,
          campaignType: form.campaignType,
          contentTypes: form.contentTypes,
          tone: form.tone,
          keyFeatures: form.keyFeatures,
          competitors: form.competitors,
          specialInstructions: form.specialInstructions,
          socketId: socketId,
        };

        // console.log("brief DTO with socketId:", briefDto);

        // Store DTO in sessionStorage for Progression page
        try {
          sessionStorage.setItem("pendingBrief", JSON.stringify(briefDto));
        } catch (error) {
          setSubmitError("Failed to store form data. Please try again.");
          setSubmitting(false);
          return;
        }

        // Reset form
        setForm(initialFormState);
        setSubmitting(false);

        // Navigate immediately to Progression page
        router.push("/pending");
      } else {
        // Retry after 100ms if not connected yet
        setTimeout(waitForConnection, 100);
      }
    };

    // Start waiting for connection
    setTimeout(waitForConnection, 100);
  };

  const selectClass =
    "w-full input-glass rounded-xl px-4 py-2.5 text-sm appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat cursor-pointer";

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-secondary transition-colors mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Dashboard
        </Link>
        <h1 className="text-2xl font-bold font-heading tracking-tight">
          Create <span className="gradient-text">Game Brief</span>
        </h1>
        <p className="text-sm text-text-secondary mt-1">
          Fill in the details below and our AI will generate tailored marketing
          content for your game.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Game Info Section */}
        <GlassCard
          hover={false}
          className="opacity-0 animate-fade-in-up stagger-1"
        >
          <SectionHeader
            icon={Gamepad2}
            title="Game Information"
            description="Tell us about your game"
            gradient="from-accent-purple to-accent-purple-light"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <InputField label="Game Name" required error={errors.gameName}>
              <input
                type="text"
                value={form.gameName}
                onChange={(e) => update("gameName", e.target.value)}
                placeholder="e.g., Stellar Conquest"
                className="w-full input-glass rounded-xl px-4 py-2.5 text-sm"
              />
            </InputField>

            <InputField label="Genre" required error={errors.genre}>
              <div className="relative">
                <select
                  value={form.genre}
                  onChange={(e) => update("genre", e.target.value)}
                  className={selectClass}
                >
                  <option value="">Select genre...</option>
                  {genreOptions.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
              </div>
            </InputField>

            <InputField label="Platforms" required error={errors.platforms}>
              <div className="flex flex-wrap gap-2">
                {platformOptions.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => toggleArrayItem("platforms", p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 border
                      ${
                        form.platforms.includes(p)
                          ? "bg-accent-purple/20 border-accent-purple/40 text-accent-purple-light"
                          : "bg-bg-glass border-border-glass text-text-muted hover:text-text-secondary hover:border-border-glass-hover"
                      }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </InputField>
          </div>

          <div className="mt-5">
            <InputField
              label="Game Description"
              required
              error={errors.description}
            >
              <textarea
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="Describe your game, its unique features, and what makes it stand out..."
                rows={4}
                className="w-full input-glass rounded-xl px-4 py-3 text-sm resize-none"
              />
            </InputField>
          </div>
        </GlassCard>

        {/* Target Audience */}
        <GlassCard
          hover={false}
          className="opacity-0 animate-fade-in-up stagger-2"
        >
          <SectionHeader
            icon={Users}
            title="Target Audience"
            description="Who are you trying to reach?"
            gradient="from-accent-blue to-accent-blue-dark"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <InputField label="Age Range">
              <div className="space-y-2">
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min={10}
                    max={60}
                    value={form.ageRange[0]}
                    onChange={(e) =>
                      update("ageRange", [
                        Number(e.target.value),
                        form.ageRange[1],
                      ])
                    }
                    className="flex-1 accent-accent-purple"
                  />
                  <span className="text-xs text-text-secondary font-mono w-16 text-center">
                    {form.ageRange[0]} - {form.ageRange[1]}
                  </span>
                  <input
                    type="range"
                    min={10}
                    max={60}
                    value={form.ageRange[1]}
                    onChange={(e) =>
                      update("ageRange", [
                        form.ageRange[0],
                        Number(e.target.value),
                      ])
                    }
                    className="flex-1 accent-accent-purple-light"
                  />
                </div>
              </div>
            </InputField>

            <InputField label="Target Region">
              <div className="relative">
                <select
                  value={form.region}
                  onChange={(e) => update("region", e.target.value)}
                  className={selectClass}
                >
                  <option value="">Select region...</option>
                  {regionOptions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
              </div>
            </InputField>
          </div>

          <div className="mt-5">
            <InputField label="Player Persona">
              <textarea
                value={form.playerPersona}
                onChange={(e) => update("playerPersona", e.target.value)}
                placeholder="Describe your ideal player — their gaming habits, preferences, and motivations..."
                rows={3}
                className="w-full input-glass rounded-xl px-4 py-3 text-sm resize-none"
              />
            </InputField>
          </div>
        </GlassCard>

        {/* Marketing Goals */}
        <GlassCard
          hover={false}
          className="opacity-0 animate-fade-in-up stagger-3"
        >
          <SectionHeader
            icon={Target}
            title="Marketing Goals"
            description="Define your campaign objectives"
            gradient="from-accent-success to-emerald-400"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <InputField
              label="Campaign Type"
              required
              error={errors.campaignType}
            >
              <div className="relative">
                <select
                  value={form.campaignType}
                  onChange={(e) => update("campaignType", e.target.value)}
                  className={selectClass}
                >
                  <option value="">Select type...</option>
                  {campaignTypes.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
              </div>
            </InputField>

            <InputField label="Tone & Style" required error={errors.tone}>
              <div className="relative">
                <select
                  value={form.tone}
                  onChange={(e) => update("tone", e.target.value)}
                  className={selectClass}
                >
                  <option value="">Select tone...</option>
                  {toneOptions.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
              </div>
            </InputField>
          </div>

          <div className="mt-5">
            <InputField
              label="Content Types"
              required
              error={errors.contentTypes}
            >
              <div className="flex flex-wrap gap-2">
                {contentTypeOptions.map((ct) => (
                  <button
                    key={ct}
                    type="button"
                    onClick={() => toggleArrayItem("contentTypes", ct)}
                    className={`px-4 py-2 rounded-xl text-xs font-medium transition-all duration-200 border
                      ${
                        form.contentTypes.includes(ct)
                          ? "bg-accent-success/15 border-accent-success/30 text-accent-success"
                          : "bg-bg-glass border-border-glass text-text-muted hover:text-text-secondary hover:border-border-glass-hover"
                      }`}
                  >
                    {ct}
                  </button>
                ))}
              </div>
            </InputField>
          </div>
        </GlassCard>

        {/* Additional Details */}
        <GlassCard
          hover={false}
          className="opacity-0 animate-fade-in-up stagger-4"
        >
          <SectionHeader
            icon={Sparkles}
            title="Additional Details"
            description="Help the AI create better content"
            gradient="from-accent-warning to-amber-400"
          />

          <div className="space-y-5">
            <InputField label="Key Features to Highlight">
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addFeature();
                      }
                    }}
                    placeholder="Type a feature and press Enter..."
                    className="flex-1 input-glass rounded-xl px-4 py-2.5 text-sm"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={addFeature}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {form.keyFeatures.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.keyFeatures.map((f) => (
                      <span
                        key={f}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-accent-purple/10 border border-accent-purple/20 text-xs text-accent-purple-light"
                      >
                        {f}
                        <button
                          type="button"
                          onClick={() => removeFeature(f)}
                          className="hover:text-accent-error transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </InputField>

            <InputField label="Competitor Games">
              <input
                type="text"
                value={form.competitors}
                onChange={(e) => update("competitors", e.target.value)}
                placeholder="e.g., Clash of Clans, Age of Empires, Civilization"
                className="w-full input-glass rounded-xl px-4 py-2.5 text-sm"
              />
            </InputField>

            <InputField label="Special Instructions">
              <textarea
                value={form.specialInstructions}
                onChange={(e) => update("specialInstructions", e.target.value)}
                placeholder="Any additional instructions for the AI — specific messaging, brand guidelines, things to avoid..."
                rows={3}
                className="w-full input-glass rounded-xl px-4 py-3 text-sm resize-none"
              />
            </InputField>
          </div>
        </GlassCard>

        {/* Submit */}
        <div className="space-y-4 pt-2 opacity-0 animate-fade-in-up stagger-5">
          {/* Success/Error Messages */}
          {submitSuccess && (
            <div className="p-4 rounded-xl bg-accent-success/10 border border-accent-success/20">
              <p className="text-sm text-accent-success flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                Brief created successfully! Redirecting to dashboard...
              </p>
            </div>
          )}
          {submitError && (
            <div className="p-4 rounded-xl bg-accent-error/10 border border-accent-error/20">
              <p className="text-sm text-accent-error flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                {submitError}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between">
            <p className="text-xs text-text-muted">
              <span className="text-accent-error">*</span> Required fields
            </p>
            <Button type="submit" size="lg" loading={submitting}>
              <Send className="w-5 h-5" />
              Submit Brief
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
