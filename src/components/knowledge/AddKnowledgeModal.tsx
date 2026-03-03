"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAppId } from "@/components/providers/AppIdContext";
import { scrapeUrl } from "@/actions/firecrawl";
import { useRouter } from "next/navigation";
import { X, Link, FileText, Loader2 } from "lucide-react";

interface AddKnowledgeModalProps {
  onClose: () => void;
}

export function AddKnowledgeModal({ onClose }: AddKnowledgeModalProps) {
  const appId = useAppId();
  const router = useRouter();
  const createDoc = useMutation(api.knowledge.create);

  const [url, setUrl] = useState("");
  const [scraping, setScraping] = useState(false);
  const [error, setError] = useState("");

  async function handleScrape() {
    if (!url.trim()) return;
    setScraping(true);
    setError("");
    try {
      const { title, content } = await scrapeUrl(url.trim());
      const docId = await createDoc({ appId, title, content, sourceUrl: url.trim() });
      router.push(`/app/${appId}/knowledge/${docId}`);
      onClose();
    } catch {
      setError("Failed to scrape that URL. Please try another.");
    } finally {
      setScraping(false);
    }
  }

  function handleCreateFromScratch() {
    router.push(`/app/${appId}/knowledge/new`);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-card w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-medium" style={{ fontFamily: "var(--font-heading)" }}>
            Add Knowledge
          </h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-lg">
            <X size={18} />
          </button>
        </div>

        {/* URL scrape */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Import from URL
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleScrape()}
              placeholder="https://..."
              className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <button
              onClick={handleScrape}
              disabled={!url.trim() || scraping}
              className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-60 transition-colors"
            >
              {scraping ? <Loader2 size={14} className="animate-spin" /> : <Link size={14} />}
              {scraping ? "Scraping..." : "Import"}
            </button>
          </div>
          {error && <p className="text-red-500 text-xs mt-1.5">{error}</p>}
        </div>

        <div className="flex items-center gap-3 my-4">
          <div className="flex-1 h-px bg-gray-100" />
          <span className="text-xs text-gray-400">or</span>
          <div className="flex-1 h-px bg-gray-100" />
        </div>

        <button
          onClick={handleCreateFromScratch}
          className="w-full flex items-center justify-center gap-2 border border-gray-200 text-gray-700 px-4 py-3 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          <FileText size={16} />
          Create from scratch
        </button>
      </div>
    </div>
  );
}
