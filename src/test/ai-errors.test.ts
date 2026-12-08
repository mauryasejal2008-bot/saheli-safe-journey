import { beforeEach, describe, expect, it, vi } from "vitest";

const generate = vi.fn();
vi.mock("@lovable.dev/ai-gateway", () => {
  class GatewayError extends Error {
    constructor(public httpStatus: number) {
      super("gateway");
    }
  }
  return { generateChatCompletion: generate, GatewayError };
});

const load = async () => {
  const gateway = await import("@lovable.dev/ai-gateway");
  const { askGemini } = await import("@/lib/ai.server");
  return { askGemini, GatewayError: gateway.GatewayError as unknown as new (s: number) => Error };
};
const msg = [{ role: "user" as const, content: "hi" }];

describe("AI companion failure handling", () => {
  beforeEach(() => {
    generate.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  it("returns the reply text on success", async () => {
    const { askGemini } = await load();
    generate.mockResolvedValue({ choices: [{ message: { content: "Stay in lit areas." } }] });
    expect(await askGemini(msg)).toEqual({ text: "Stay in lit areas.", error: null });
  });
  it("explains rate limits", async () => {
    const { askGemini, GatewayError } = await load();
    generate.mockRejectedValue(new GatewayError(429));
    expect((await askGemini(msg)).error).toMatch(/Too many requests/);
  });
  it("explains exhausted credits", async () => {
    const { askGemini, GatewayError } = await load();
    generate.mockRejectedValue(new GatewayError(402));
    expect((await askGemini(msg)).error).toMatch(/credits/);
  });
  it("points to 112 on any other failure", async () => {
    const { askGemini } = await load();
    generate.mockRejectedValue(new Error("network"));
    const r = await askGemini(msg);
    expect(r.text).toBe("");
    expect(r.error).toMatch(/112/);
  });
});
