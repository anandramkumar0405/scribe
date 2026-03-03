"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import { StackCategoryInput } from "@/components/onboarding/StackCategoryInput";
import { cn } from "@/lib/utils";
import { Monitor, Smartphone, Laptop, ArrowRight, ArrowLeft, Check } from "lucide-react";

type AppType = "web" | "mobile" | "desktop";

interface StackState {
  builder: string[];
  frontend: string[];
  backend: string[];
  database: string[];
  authentication: string[];
  apis: string[];
}

const STACK_OPTIONS = {
  builder: ["Lovable", "Bolt", "Replit", "Cursor", "Claude Code"],
  frontend: ["React", "Next.js", "Vite", "TypeScript", "Tailwind"],
  backend: ["Convex", "Supabase", "Firebase"],
  database: ["Convex", "Supabase", "Firebase"],
  authentication: ["Supabase", "Convex", "Clerk", "Better Auth", "WorkOS"],
  apis: ["OpenAI", "Claude", "Google Gemini"],
};

const APP_TYPES: { value: AppType; label: string; Icon: React.ComponentType<{ size?: number }> }[] = [
  { value: "web", label: "Web App", Icon: Monitor },
  { value: "mobile", label: "Mobile App", Icon: Smartphone },
  { value: "desktop", label: "Desktop App", Icon: Laptop },
];

export default function NewAppPage() {
  const router = useRouter();
  const createApp = useMutation(api.apps.create);

  const [step, setStep] = useState(1);
  const [appName, setAppName] = useState("");
  const [appType, setAppType] = useState<AppType | null>(null);
  const [stack, setStack] = useState<StackState>({
    builder: [],
    frontend: [],
    backend: [],
    database: [],
    authentication: [],
    apis: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateStack(key: keyof StackState) {
    return (value: string[]) => setStack((prev) => ({ ...prev, [key]: value }));
  }

  async function handleFinish() {
    if (!appType || !appName.trim()) return;
    setLoading(true);
    setError("");
    try {
      const appId = await createApp({
        name: appName.trim(),
        type: appType,
        stack,
      });
      router.push(`/app/${appId}/prd`);
    } catch (e) {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--background)] px-4">
      <div className="w-full max-w-xl">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all",
                  s < step
                    ? "bg-indigo-600 text-white"
                    : s === step
                    ? "bg-indigo-600 text-white ring-4 ring-indigo-100"
                    : "bg-gray-100 text-gray-400"
                )}
              >
                {s < step ? <Check size={14} /> : s}
              </div>
              {s < 3 && (
                <div className={cn("h-px w-12 transition-all", s < step ? "bg-indigo-600" : "bg-gray-200")} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1 — App Name */}
        {step === 1 && (
          <div>
            <h2 className="text-2xl font-medium mb-2" style={{ fontFamily: "var(--font-heading)" }}>
              What are you building?
            </h2>
            <p className="text-gray-500 mb-6">Give your app a name to get started.</p>
            <input
              autoFocus
              type="text"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && appName.trim() && setStep(2)}
              placeholder="My Awesome App"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
            />
            <button
              onClick={() => setStep(2)}
              disabled={!appName.trim()}
              className="mt-4 flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              Continue <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* Step 2 — App Type */}
        {step === 2 && (
          <div>
            <h2 className="text-2xl font-medium mb-2" style={{ fontFamily: "var(--font-heading)" }}>
              What type of app?
            </h2>
            <p className="text-gray-500 mb-6">Select the platform you&apos;re building for.</p>
            <div className="grid grid-cols-3 gap-3 mb-6">
              {APP_TYPES.map(({ value, label, Icon }) => (
                <button
                  key={value}
                  onClick={() => setAppType(value)}
                  className={cn(
                    "flex flex-col items-center gap-3 p-6 border-2 rounded-2xl transition-all",
                    appType === value
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                      : "border-gray-200 bg-white text-gray-600 hover:border-indigo-200 hover:bg-indigo-50/50"
                  )}
                >
                  <Icon size={28} />
                  <span className="text-sm font-medium">{label}</span>
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex items-center gap-2 border border-gray-200 text-gray-600 px-5 py-3 rounded-xl font-medium hover:bg-gray-50 transition-all"
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!appType}
                className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                Continue <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3 — Tech Stack */}
        {step === 3 && (
          <div>
            <h2 className="text-2xl font-medium mb-1" style={{ fontFamily: "var(--font-heading)" }}>
              What&apos;s your stack?
            </h2>
            <p className="text-gray-500 mb-6 text-sm">Optional — you can skip and fill this in later.</p>
            <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
              <StackCategoryInput label="Builder" options={STACK_OPTIONS.builder} value={stack.builder} onChange={updateStack("builder")} />
              <StackCategoryInput label="Frontend" options={STACK_OPTIONS.frontend} value={stack.frontend} onChange={updateStack("frontend")} />
              <StackCategoryInput label="Backend" options={STACK_OPTIONS.backend} value={stack.backend} onChange={updateStack("backend")} />
              <StackCategoryInput label="Database" options={STACK_OPTIONS.database} value={stack.database} onChange={updateStack("database")} />
              <StackCategoryInput label="Authentication" options={STACK_OPTIONS.authentication} value={stack.authentication} onChange={updateStack("authentication")} />
              <StackCategoryInput label="APIs" options={STACK_OPTIONS.apis} value={stack.apis} onChange={updateStack("apis")} />
            </div>
            {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-2 border border-gray-200 text-gray-600 px-5 py-3 rounded-xl font-medium hover:bg-gray-50 transition-all"
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                onClick={handleFinish}
                disabled={loading}
                className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-60 transition-all"
              >
                {loading ? "Creating..." : "Create App"} <Check size={16} />
              </button>
              <button
                onClick={handleFinish}
                disabled={loading}
                className="flex items-center gap-2 text-gray-400 px-4 py-3 rounded-xl font-medium hover:text-gray-600 transition-all text-sm"
              >
                Skip
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
