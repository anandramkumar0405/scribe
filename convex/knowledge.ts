import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireOwnership } from "./helpers";

export const listByApp = query({
  args: { appId: v.id("apps") },
  handler: async (ctx, args) => {
    await requireOwnership(ctx, args.appId);
    return await ctx.db
      .query("knowledge")
      .withIndex("by_app", (q) => q.eq("appId", args.appId))
      .collect();
  },
});

export const get = query({
  args: { docId: v.id("knowledge") },
  handler: async (ctx, args) => {
    const doc = await ctx.db.get(args.docId);
    if (!doc) return null;
    await requireOwnership(ctx, doc.appId);
    return doc;
  },
});

export const create = mutation({
  args: {
    appId: v.id("apps"),
    title: v.string(),
    content: v.string(),
    sourceUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireOwnership(ctx, args.appId);
    return await ctx.db.insert("knowledge", {
      appId: args.appId,
      title: args.title,
      content: args.content,
      sourceUrl: args.sourceUrl,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    docId: v.id("knowledge"),
    title: v.string(),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const doc = await ctx.db.get(args.docId);
    if (!doc) throw new Error("Document not found");
    await requireOwnership(ctx, doc.appId);
    await ctx.db.patch(args.docId, {
      title: args.title,
      content: args.content,
      updatedAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { docId: v.id("knowledge") },
  handler: async (ctx, args) => {
    const doc = await ctx.db.get(args.docId);
    if (!doc) throw new Error("Document not found");
    await requireOwnership(ctx, doc.appId);
    await ctx.db.delete(args.docId);
  },
});
