import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireOwnership } from "./helpers";

export const getByApp = query({
  args: { appId: v.id("apps") },
  handler: async (ctx, args) => {
    await requireOwnership(ctx, args.appId);
    return await ctx.db
      .query("prds")
      .withIndex("by_app", (q) => q.eq("appId", args.appId))
      .first();
  },
});

export const upsert = mutation({
  args: {
    appId: v.id("apps"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    await requireOwnership(ctx, args.appId);
    const existing = await ctx.db
      .query("prds")
      .withIndex("by_app", (q) => q.eq("appId", args.appId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        content: args.content,
        updatedAt: Date.now(),
      });
    } else {
      await ctx.db.insert("prds", {
        appId: args.appId,
        content: args.content,
        updatedAt: Date.now(),
      });
    }
  },
});
