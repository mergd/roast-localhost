import { checkRateLimit } from "../lib/rate-limit";

interface Env {
  DB: D1Database;
  SCREENSHOTS: R2Bucket;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  try {
    const url = new URL(context.request.url);
    const cursor = url.searchParams.get("cursor");
    const limit = Math.min(Number(url.searchParams.get("limit") || 20), 50);

    let query = "SELECT * FROM roasts";
    const params: unknown[] = [];

    if (cursor) {
      query += " WHERE id < ?";
      params.push(Number(cursor));
    }

    query += " ORDER BY id DESC LIMIT ?";
    params.push(limit + 1);

    const result = await context.env.DB.prepare(query)
      .bind(...params)
      .all();

    const rows = result.results ?? [];
    const hasMore = rows.length > limit;
    const roasts = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor = hasMore ? (roasts[roasts.length - 1] as { id: number }).id : null;

    return Response.json({ roasts, nextCursor });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    if (message.includes("no such table")) {
      return Response.json({ roasts: [], nextCursor: null });
    }
    return Response.json({ error: message }, { status: 500 });
  }
};

const MAX_SCREENSHOT_BYTES = 2 * 1024 * 1024;

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const ip = context.request.headers.get("cf-connecting-ip") ?? "unknown";
    const { allowed } = await checkRateLimit({
      db: context.env.DB,
      key: `feed:${ip}`,
      limit: 5,
      windowSeconds: 60,
    });

    if (!allowed) {
      return Response.json(
        { error: "Too many submissions. Slow down." },
        { status: 429 }
      );
    }

    const body = (await context.request.json()) as {
      port: number;
      page_title?: string;
      framework?: string;
      roast_text: string;
      screenshot?: string;
    };

    if (!body.roast_text || !body.port) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }

    let screenshotUrl: string | null = null;

    if (body.screenshot) {
      const base64Length = body.screenshot.length * 0.75;
      if (base64Length > MAX_SCREENSHOT_BYTES) {
        return Response.json({ error: "Screenshot too large (max 2MB)" }, { status: 413 });
      }

      const match = body.screenshot.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        const [, contentType, base64Data] = match;
        if (!contentType.startsWith("image/")) {
          return Response.json({ error: "Invalid image type" }, { status: 400 });
        }

        const bytes = Uint8Array.from(atob(base64Data), (c) => c.charCodeAt(0));
        const ext = contentType.includes("png") ? "png" : "jpg";
        const key = `${crypto.randomUUID()}.${ext}`;

        await context.env.SCREENSHOTS.put(key, bytes, {
          httpMetadata: { contentType },
        });

        screenshotUrl = `/api/screenshot/${key}`;
      }
    }

    const result = await context.env.DB.prepare(
      "INSERT INTO roasts (port, page_title, framework, roast_text, screenshot_url) VALUES (?, ?, ?, ?, ?) RETURNING *"
    )
      .bind(
        body.port,
        body.page_title ?? null,
        body.framework ?? null,
        body.roast_text,
        screenshotUrl
      )
      .first();

    return Response.json(result, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
};
