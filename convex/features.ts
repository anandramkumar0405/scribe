import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireOwnership } from "./helpers";

export const listByApp = query({
  args: { appId: v.id("apps") },
  handler: async (ctx, args) => {
    await requireOwnership(ctx, args.appId);
    return await ctx.db
      .query("features")
      .withIndex("by_app", (q) => q.eq("appId", args.appId))
      .collect();
  },
});

export const listByRelease = query({
  args: { releaseId: v.id("releases") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("features")
      .withIndex("by_release", (q) => q.eq("releaseId", args.releaseId))
      .collect();
  },
});

export const create = mutation({
  args: {
    appId: v.id("apps"),
    releaseId: v.optional(v.id("releases")),
    name: v.string(),
    description: v.string(),
    status: v.union(
      v.literal("backlog"),
      v.literal("todo"),
      v.literal("in_progress"),
      v.literal("testing"),
      v.literal("done")
    ),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    await requireOwnership(ctx, args.appId);
    return await ctx.db.insert("features", args);
  },
});

export const bulkCreate = mutation({
  args: {
    appId: v.id("apps"),
    features: v.array(
      v.object({
        name: v.string(),
        description: v.string(),
        status: v.union(
          v.literal("backlog"),
          v.literal("todo"),
          v.literal("in_progress"),
          v.literal("testing"),
          v.literal("done")
        ),
        order: v.number(),
      })
    ),
  },
  handler: async (ctx, args) => {
    await requireOwnership(ctx, args.appId);
    for (const feature of args.features) {
      await ctx.db.insert("features", {
        appId: args.appId,
        ...feature,
      });
    }
  },
});

export const update = mutation({
  args: {
    featureId: v.id("features"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("backlog"),
        v.literal("todo"),
        v.literal("in_progress"),
        v.literal("testing"),
        v.literal("done")
      )
    ),
  },
  handler: async (ctx, args) => {
    const feature = await ctx.db.get(args.featureId);
    if (!feature) throw new Error("Feature not found");
    await requireOwnership(ctx, feature.appId);
    const { featureId, ...updates } = args;
    await ctx.db.patch(featureId, updates);
  },
});

export const reorder = mutation({
  args: {
    featureId: v.id("features"),
    releaseId: v.optional(v.id("releases")),
    status: v.union(
      v.literal("backlog"),
      v.literal("todo"),
      v.literal("in_progress"),
      v.literal("testing"),
      v.literal("done")
    ),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const feature = await ctx.db.get(args.featureId);
    if (!feature) throw new Error("Feature not found");
    await requireOwnership(ctx, feature.appId);
    await ctx.db.patch(args.featureId, {
      releaseId: args.releaseId,
      status: args.status,
      order: args.order,
    });
  },
});

export const remove = mutation({
  args: { featureId: v.id("features") },
  handler: async (ctx, args) => {
    const feature = await ctx.db.get(args.featureId);
    if (!feature) throw new Error("Feature not found");
    await requireOwnership(ctx, feature.appId);
    await ctx.db.delete(args.featureId);
  },
});
