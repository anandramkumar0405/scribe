"use client";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useRouter } from "next/navigation";
import { useAppId } from "@/components/providers/AppIdContext";
import { ExternalLink, Trash2, Edit } from "lucide-react";

interface KnowledgeCardProps {
  doc: {
    _id: Id<"knowledge">;
    title: string;
    content: string;
    sourceUrl?: string;
  };
}

export function KnowledgeCard({ doc }: KnowledgeCardProps) {
  const appId = useAppId();
  const router = useRouter();
  const remove = useMutation(api.knowledge.remove);

  const snippet = doc.content.slice(0, 120).replace(/[#*`]/g, "").trim();

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    if (confirm("Delete this document?")) {
      await remove({ docId: doc._id });
    }
  }

  return (
    <div
      onClick={() => router.push(`/app/${appId}/knowledge/${doc._id}`)}
      className="group bg-white border border-gray-100 rounded-2xl p-5 shadow-soft hover:shadow-card hover:border-indigo-100 cursor-pointer transition-all"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-medium text-gray-900 text-sm leading-snug line-clamp-2" style={{ fontFamily: "var(--font-heading)" }}>
          {doc.title}
        </h3>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={(e) => { e.stopPropagation(); router.push(`/app/${appId}/knowledge/${doc._id}`); }}
            className="p-1 text-gray-400 hover:text-indigo-600 rounded-lg"
            title="Edit"
          >
            <Edit size={14} />
          </button>
          <button
            onClick={handleDelete}
            className="p-1 text-gray-400 hover:text-red-500 rounded-lg"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <p className="text-xs text-gray-500 line-clamp-3 mb-3">{snippet}</p>

      {doc.sourceUrl && (
        <a
          href={doc.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-700"
        >
          <ExternalLink size={11} />
          <span className="truncate max-w-[160px]">{doc.sourceUrl.replace(/^https?:\/\//, "")}</span>
        </a>
      )}
    </div>
  );
}
