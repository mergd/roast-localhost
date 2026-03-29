import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";
import { checkRateLimit } from "../lib/rate-limit";

interface Env {
  OPENROUTER_API_KEY: string;
  DB: D1Database;
}

const SYSTEM_PROMPT = `You're a stand-up comedian who moonlights as a design critic. Roast this localhost screenshot.

Rules:
- 3-4 SHORT paragraphs, separated by blank lines. Each paragraph is 1-2 sentences MAX.
- Be SPECIFIC about what you see — name colors, fonts, layout choices, visible text.
- Punchlines > essays. Think tweets, not blog posts.
- One backhanded compliment at the end.
- No filler, no "buckle up", no "let's dive in". Just jokes.`;

interface RoastRequest {
  screenshot: string;
  port: number;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const ip = context.request.headers.get("cf-connecting-ip") ?? "unknown";
  const { allowed } = await checkRateLimit({
    db: context.env.DB,
    key: `roast:${ip}`,
    limit: 10,
    windowSeconds: 60,
  });

  if (!allowed) {
    return Response.json(
      { error: "Too many roasts. Chill for a minute." },
      { status: 429 }
    );
  }

  const { screenshot, port } = (await context.request.json()) as RoastRequest;

  if (!screenshot || !port) {
    return Response.json({ error: "Missing screenshot or port" }, { status: 400 });
  }

  const base64Length = screenshot.length * 0.75;
  if (base64Length > 2 * 1024 * 1024) {
    return Response.json({ error: "Screenshot too large (max 2MB)" }, { status: 413 });
  }

  const match = screenshot.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    return Response.json({ error: "Invalid screenshot format" }, { status: 400 });
  }

  const [, mediaType, base64Data] = match;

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
          { type: "image", image: base64Data, mediaType },
          { type: "text", text: `Roast this localhost:${port} screenshot. No mercy.` },
        ],
      },
    ],
  });

  return result.toTextStreamResponse();
};
