import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireOwnership } from "./helpers";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    return await ctx.db
      .query("apps")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .collect();
  },
});

export const get = query({
  args: { appId: v.id("apps") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const app = await ctx.db.get(args.appId);
    if (!app || app.userId !== identity.subject) return null;
    return app;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    type: v.union(v.literal("web"), v.literal("mobile"), v.literal("desktop")),
    stack: v.object({
      builder: v.array(v.string()),
      frontend: v.array(v.string()),
      backend: v.array(v.string()),
      database: v.array(v.string()),
      authentication: v.array(v.string()),
      apis: v.array(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated");

    const appId = await ctx.db.insert("apps", {
      userId: identity.subject,
      name: args.name,
      type: args.type,
      createdAt: Date.now(),
    });

    await ctx.db.insert("stacks", {
      appId,
      ...args.stack,
    });

    await ctx.db.insert("prds", {
      appId,
      content: "",
      updatedAt: Date.now(),
    });

    return appId;
  },
});

export const remove = mutation({
  args: { appId: v.id("apps") },
  handler: async (ctx, args) => {
    await requireOwnership(ctx, args.appId);
    await ctx.db.delete(args.appId);
  },
});
