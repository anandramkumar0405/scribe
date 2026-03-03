"use server";

import FirecrawlApp from "@mendable/firecrawl-js";

const firecrawl = new FirecrawlApp({
  apiKey: process.env.FIRECRAWL_API_KEY ?? "",
});

export async function scrapeUrl(
  url: string
): Promise<{ title: string; content: string }> {
  const result = await (firecrawl as any).scrapeUrl(url, {
    formats: ["markdown"],
  });

  if (!result.success) {
    throw new Error("Failed to scrape URL");
  }

  const title =
    (result.metadata?.title as string | undefined) ??
    url.replace(/^https?:\/\//, "").split("/")[0];
  const content = (result.markdown as string | undefined) ?? "";

  return { title, content };
}
