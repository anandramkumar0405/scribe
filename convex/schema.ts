import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  apps: defineTable({
    userId: v.string(),
    name: v.string(),
    type: v.union(v.literal("web"), v.literal("mobile"), v.literal("desktop")),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  stacks: defineTable({
    appId: v.id("apps"),
    builder: v.array(v.string()),
    frontend: v.array(v.string()),
    backend: v.array(v.string()),
    database: v.array(v.string()),
    authentication: v.array(v.string()),
    apis: v.array(v.string()),
  }).index("by_app", ["appId"]),

  prds: defineTable({
    appId: v.id("apps"),
    content: v.string(),
    updatedAt: v.number(),
  }).index("by_app", ["appId"]),

  knowledge: defineTable({
    appId: v.id("apps"),
    title: v.string(),
    content: v.string(),
    sourceUrl: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_app", ["appId"]),

  releases: defineTable({
    appId: v.id("apps"),
    name: v.string(),
    order: v.number(),
  }).index("by_app", ["appId"]),

  features: defineTable({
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
  })
    .index("by_app", ["appId"])
    .index("by_release", ["releaseId"]),
});
