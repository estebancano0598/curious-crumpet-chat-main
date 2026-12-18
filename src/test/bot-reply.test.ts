import { afterEach, describe, expect, it, vi } from "vitest";
import { requestRecipeReply } from "@/lib/bot-reply.server";

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
describe("Free OpenRouter replies", () => {
  const messages = [{ role: "user" as const, content: "Tengo arroz" }];
  const configure = () => { vi.stubEnv("LOVABLE_API_KEY", "test-key"); vi.stubEnv("UDC_OPENROUTER_API_KEY", "test-connection"); };
  it("uses only the free router and passes conversation context", async () => {
    configure();
    const request = vi.fn().mockResolvedValue(new Response(JSON.stringify({ model: "free-model", choices: [{ message: { content: "Una receta" } }] })));
    vi.stubGlobal("fetch", request);
    expect(await requestRecipeReply(messages)).toEqual({ ok: true, text: "Una receta", model: "free-model" });
    const body = JSON.parse(request.mock.calls[0]?.[1].body);
    expect(body.model).toBe("openrouter/free");
    expect(body.messages.at(-1)).toEqual(messages[0]);
  });
  it("reports a free quota honestly without retrying or paid fallback", async () => {
    configure();
    const request = vi.fn().mockResolvedValue(new Response("quota", { status: 429 }));
    vi.stubGlobal("fetch", request);
    expect(await requestRecipeReply(messages)).toMatchObject({ ok: false, error: expect.stringContaining("límite") });
    expect(request).toHaveBeenCalledTimes(1);
  });
  it("does not invent an answer when the provider returns none", async () => {
    configure();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ choices: [] }))));
    expect(await requestRecipeReply(messages)).toMatchObject({ ok: false, error: expect.stringContaining("No voy a inventarla") });
  });
});