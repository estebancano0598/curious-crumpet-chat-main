import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requestRecipeReply } from "./bot-reply.server";

export const getBotReply = createServerFn({ method: "POST" })
  .inputValidator(z.object({
    messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(4000) })).min(1).max(12),
  }))
  .handler(async ({ data }) => requestRecipeReply(data.messages));