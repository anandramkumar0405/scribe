"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { DocumentEditor } from "@/components/knowledge/DocumentEditor";
import { use } from "react";

export default function KnowledgeDocPage({
  params,
}: {
  params: Promise<{ docId: string }>;
}) {
  const { docId } = use(params);
  const doc = useQuery(api.knowledge.get, { docId: docId as Id<"knowledge"> });

  if (doc === undefined) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <p className="text-gray-500">Document not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <DocumentEditor
        docId={doc._id}
        initialTitle={doc.title}
        initialContent={doc.content}
      />
    </div>
  );
}
