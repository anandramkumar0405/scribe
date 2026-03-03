import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireOwnership } from "./helpers";

export const listByApp = query({
  args: { appId: v.id("apps") },
  handler: async (ctx, args) => {
    await requireOwnership(ctx, args.appId);
    return await ctx.db
      .query("releases")
      .withIndex("by_app", (q) => q.eq("appId", args.appId))
      .collect();
  },
});

export const create = mutation({
  args: {
    appId: v.id("apps"),
    name: v.string(),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    await requireOwnership(ctx, args.appId);
    return await ctx.db.insert("releases", {
      appId: args.appId,
      name: args.name,
      order: args.order,
    });
  },
});

export const update = mutation({
  args: {
    releaseId: v.id("releases"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const release = await ctx.db.get(args.releaseId);
    if (!release) throw new Error("Release not found");
    await requireOwnership(ctx, release.appId);
    await ctx.db.patch(args.releaseId, { name: args.name });
  },
});

export const remove = mutation({
  args: { releaseId: v.id("releases") },
  handler: async (ctx, args) => {
    const release = await ctx.db.get(args.releaseId);
    if (!release) throw new Error("Release not found");
    await requireOwnership(ctx, release.appId);
    await ctx.db.delete(args.releaseId);
  },
});
