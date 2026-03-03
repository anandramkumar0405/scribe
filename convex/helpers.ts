import { QueryCtx, MutationCtx } from "./_generated/server";
import { Id } from "./_generated/dataModel";

export async function requireOwnership(
  ctx: QueryCtx | MutationCtx,
  appId: Id<"apps">
): Promise<void> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Unauthenticated");
  }
  const app = await ctx.db.get(appId);
  if (!app) {
    throw new Error("App not found");
  }
  if (app.userId !== identity.subject) {
    throw new Error("Unauthorized");
  }
}
