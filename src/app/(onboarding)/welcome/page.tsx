"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Plus, BookOpen } from "lucide-react";
import Link from "next/link";

export default function WelcomePage() {
  const router = useRouter();
  const apps = useQuery(api.apps.list);

  useEffect(() => {
    if (apps && apps.length > 0) {
      router.replace(`/app/${apps[0]._id}/prd`);
    }
  }, [apps, router]);

  if (apps === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--background)] px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-medium mb-3" style={{ fontFamily: "var(--font-heading)" }}>
          Welcome to Scribe
        </h1>
        <p className="text-gray-500 text-lg">Your app planning workspace.</p>
      </div>

      <div className="flex gap-4 flex-col sm:flex-row">
        <Link
          href="/new-app"
          className="flex items-center gap-3 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-medium hover:bg-indigo-700 transition-colors shadow-soft"
        >
          <Plus size={20} />
          Start a new app
        </Link>
        <button
          disabled
          className="flex items-center gap-3 bg-white text-gray-400 border border-gray-200 px-8 py-4 rounded-2xl font-medium cursor-not-allowed"
        >
          <BookOpen size={20} />
          Import existing app
        </button>
      </div>
    </div>
  );
}
