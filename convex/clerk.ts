"use node";

import type { WebhookEvent } from "@clerk/backend";
import { v } from "convex/values";
import { Webhook } from "svix";
import { internalAction } from "./_generated/server";
import { convexEnv } from "./lib/convexEnv";

export const webhook = internalAction({
  args: {
    headers: v.any(),
    payload: v.string(),
  },
  handler: async (ctx, args) => {
    const wh = new Webhook(convexEnv.CLERK_WEBHOOK_SECRET);
    wh.verify(args.payload, args.headers);
    return JSON.parse(args.payload) as WebhookEvent;
  },
});
