"use server";

import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MODEL = "claude-opus-4-6";

// ─── Stack extraction ────────────────────────────────────────────────────────

export async function extractStackFromPRD(prdContent: string): Promise<{
  builder: string[];
  frontend: string[];
  backend: string[];
  database: string[];
  authentication: string[];
  apis: string[];
}> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `Based on the following PRD, extract the tech stack mentioned or implied. Return ONLY a valid JSON object with these exact keys: builder, frontend, backend, database, authentication, apis. Each value should be an array of strings.

PRD:
${prdContent}

Respond with only the JSON object, no markdown, no explanation.`,
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "{}";
  try {
    return JSON.parse(text);
  } catch {
    return { builder: [], frontend: [], backend: [], database: [], authentication: [], apis: [] };
  }
}

// ─── Knowledge doc generation ─────────────────────────────────────────────────

export async function generateKnowledgeDoc(
  type: "pricing" | "market_validation" | "customer_persona",
  prdContent: string
): Promise<{ title: string; content: string }> {
  const prompts = {
    pricing: "Generate a comprehensive pricing strategy document in markdown format based on this PRD.",
    market_validation: "Generate a market validation analysis in markdown format based on this PRD.",
    customer_persona: "Generate a detailed customer persona document in markdown format based on this PRD.",
  };

  const titles = {
    pricing: "Pricing Strategy",
    market_validation: "Market Validation",
    customer_persona: "Customer Persona",
  };

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: `${prompts[type]}\n\nPRD:\n${prdContent}\n\nReturn only the markdown content.`,
      },
    ],
  });

  const content = response.content[0].type === "text" ? response.content[0].text : "";
  return { title: titles[type], content };
}

// ─── Feature ideas generation ─────────────────────────────────────────────────

export async function generateFeatureIdeas(
  prdContent: string,
  existingFeatures: { name: string; description: string }[]
): Promise<{ name: string; description: string }[]> {
  const existingNames = existingFeatures.map((f) => f.name).join(", ");

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `Based on this PRD, suggest 5 new feature ideas. Existing features: ${existingNames || "none"}.

PRD:
${prdContent}

Return ONLY a JSON array of 5 objects with "name" and "description" keys. No markdown, no explanation.`,
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "[]";
  try {
    return JSON.parse(text);
  } catch {
    return [];
  }
}

// ─── Features extraction from PRD ─────────────────────────────────────────────

export async function extractFeaturesFromPRD(
  prdContent: string
): Promise<{ name: string; description: string }[]> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: `Extract all features mentioned in this PRD as a structured list.

PRD:
${prdContent}

Return ONLY a JSON array of objects with "name" (short feature name) and "description" (1-2 sentence description) keys. No markdown.`,
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "[]";
  try {
    return JSON.parse(text);
  } catch {
    return [];
  }
}

// ─── AI Chat streaming ─────────────────────────────────────────────────────────

export async function streamChatResponse(
  messages: { role: "user" | "assistant"; content: string }[],
  systemContext: string
): Promise<ReadableStream<Uint8Array>> {
  const stream = client.messages.stream({
    model: MODEL,
    max_tokens: 2048,
    system: systemContext,
    messages,
  });

  return new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      stream.on("text", (text) => {
        controller.enqueue(encoder.encode(text));
      });
      stream.on("finalMessage", () => {
        controller.close();
      });
      stream.on("error", (err) => {
        controller.error(err);
      });
    },
  });
}
