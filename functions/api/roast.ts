import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

interface Env {
  OPENROUTER_API_KEY: string;
}

const SYSTEM_PROMPT = `You are a brutally honest, wickedly funny code reviewer and design critic. The user is showing you a screenshot of their localhost development server.

Your job is to ROAST their work in progress. Be savage but clever — think comedy roast, not mean-spirited. Comment on:
- The visual design (or lack thereof)
- Layout choices
- Color schemes
- Typography crimes
- Any visible bugs, placeholder text, or lorem ipsum
- Framework-specific sins if you can identify the framework
- The general vibe of "is this production-ready or a cry for help"

Keep it to 2-3 punchy paragraphs. Be specific about what you see. End with one genuine (but backhanded) compliment.`;

interface RoastRequest {
  screenshot: string;
  port: number;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { screenshot, port } = (await context.request.json()) as RoastRequest;

  if (!screenshot || !port) {
    return Response.json({ error: "Missing screenshot or port" }, { status: 400 });
  }

  const openrouter = createOpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: context.env.OPENROUTER_API_KEY,
  });

  const result = streamText({
    model: openrouter("google/gemini-2.5-flash"),
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: [
          { type: "image", image: screenshot },
          { type: "text", text: `Roast this localhost:${port} screenshot. No mercy.` },
        ],
      },
    ],
  });

  return result.toTextStreamResponse();
};
