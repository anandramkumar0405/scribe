import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireOwnership } from "./helpers";

export const getByApp = query({
  args: { appId: v.id("apps") },
  handler: async (ctx, args) => {
    await requireOwnership(ctx, args.appId);
    return await ctx.db
      .query("stacks")
      .withIndex("by_app", (q) => q.eq("appId", args.appId))
      .first();
  },
});

export const update = mutation({
  args: {
    appId: v.id("apps"),
    builder: v.array(v.string()),
    frontend: v.array(v.string()),
    backend: v.array(v.string()),
    database: v.array(v.string()),
    authentication: v.array(v.string()),
    apis: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    await requireOwnership(ctx, args.appId);
    const existing = await ctx.db
      .query("stacks")
      .withIndex("by_app", (q) => q.eq("appId", args.appId))
      .first();

    const { appId, ...stackData } = args;

    if (existing) {
      await ctx.db.patch(existing._id, stackData);
    } else {
      await ctx.db.insert("stacks", { appId, ...stackData });
    }
  },
});
