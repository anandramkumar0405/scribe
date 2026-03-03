"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAppId } from "@/components/providers/AppIdContext";
import { KnowledgeGrid } from "@/components/knowledge/KnowledgeGrid";
import { QuickCreateSection } from "@/components/knowledge/QuickCreateSection";
import { AddKnowledgeModal } from "@/components/knowledge/AddKnowledgeModal";
import { BookOpen, Plus } from "lucide-react";

export default function KnowledgePage() {
  const appId = useAppId();
  const docs = useQuery(api.knowledge.listByApp, { appId });
  const [showModal, setShowModal] = useState(false);

  if (docs === undefined) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BookOpen size={18} className="text-indigo-600" />
          <h2 className="text-lg font-medium" style={{ fontFamily: "var(--font-heading)" }}>
            Knowledge Base
          </h2>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
            {docs.length}
          </span>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          <Plus size={14} />
          Add Document
        </button>
      </div>

      {/* Quick create */}
      <div className="mb-6">
        <p className="text-xs text-gray-400 mb-2">Quick create with AI</p>
        <QuickCreateSection />
      </div>

      <KnowledgeGrid docs={docs} />

      {showModal && <AddKnowledgeModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
