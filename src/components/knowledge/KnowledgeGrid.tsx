"use client";

import { Id } from "@/convex/_generated/dataModel";
import { KnowledgeCard } from "./KnowledgeCard";
import { BookOpen } from "lucide-react";

interface KnowledgeGridProps {
  docs: {
    _id: Id<"knowledge">;
    title: string;
    content: string;
    sourceUrl?: string;
  }[];
}

export function KnowledgeGrid({ docs }: KnowledgeGridProps) {
  if (docs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <BookOpen size={40} className="text-gray-300 mb-4" />
        <h3 className="text-gray-600 font-medium mb-1" style={{ fontFamily: "var(--font-heading)" }}>
          No documents yet
        </h3>
        <p className="text-gray-400 text-sm">
          Add URLs, quick-create from templates, or write from scratch.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {docs.map((doc) => (
        <KnowledgeCard key={doc._id} doc={doc} />
      ))}
    </div>
  );
}
