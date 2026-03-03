"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAppId } from "@/components/providers/AppIdContext";
import { generateKnowledgeDoc } from "@/actions/claude";
import { useRouter } from "next/navigation";
import { DollarSign, TrendingUp, User, Loader2 } from "lucide-react";

const QUICK_TYPES = [
  { type: "pricing" as const, label: "Pricing Strategy", Icon: DollarSign, color: "text-green-600 bg-green-50 hover:bg-green-100" },
  { type: "market_validation" as const, label: "Market Validation", Icon: TrendingUp, color: "text-blue-600 bg-blue-50 hover:bg-blue-100" },
  { type: "customer_persona" as const, label: "Customer Persona", Icon: User, color: "text-purple-600 bg-purple-50 hover:bg-purple-100" },
];

export function QuickCreateSection() {
  const appId = useAppId();
  const router = useRouter();
  const prd = useQuery(api.prds.getByApp, { appId });
  const createDoc = useMutation(api.knowledge.create);
  const [generating, setGenerating] = useState<string | null>(null);

  async function handleQuickCreate(type: "pricing" | "market_validation" | "customer_persona") {
    setGenerating(type);
    try {
      const { title, content } = await generateKnowledgeDoc(type, prd?.content ?? "");
      const docId = await createDoc({ appId, title, content });
      router.push(`/app/${appId}/knowledge/${docId}`);
    } finally {
      setGenerating(null);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {QUICK_TYPES.map(({ type, label, Icon, color }) => (
        <button
          key={type}
          onClick={() => handleQuickCreate(type)}
          disabled={generating !== null}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors disabled:opacity-60 ${color}`}
        >
          {generating === type ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Icon size={14} />
          )}
          {generating === type ? "Generating..." : label}
        </button>
      ))}
    </div>
  );
}
