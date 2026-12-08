import { generateChatCompletion, GatewayError } from "@lovable.dev/ai-gateway";

const MODEL = "google/gemini-3.8-flash";

export async function askGemini(
  messages: { role: "system" | "user" | "assistant"; content: string }[],
) {
  try {
    const res = await generateChatCompletion({ model: MODEL, messages });
    const content = res.choices[0]?.message?.content;
    return { text: typeof content === "string" ? content : "", error: null as string | null };
  } catch (e) {
    console.error("AI error", e);
    if (e instanceof GatewayError && e.httpStatus === 429)
      return { text: "", error: "Too many requests right now. Please try again in a moment." };
    if (e instanceof GatewayError && e.httpStatus === 402)
      return { text: "", error: "AI credits have run out for this workspace." };
    return {
      text: "",
      error: "The AI service is unavailable right now. For emergencies, call 112.",
    };
  }
}
