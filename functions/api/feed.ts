interface Env {
  DB: D1Database;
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

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const body = (await context.request.json()) as {
      port: number;
      page_title?: string;
      framework?: string;
      roast_text: string;
    };

    if (!body.roast_text || !body.port) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await context.env.DB.prepare(
      "INSERT INTO roasts (port, page_title, framework, roast_text) VALUES (?, ?, ?, ?) RETURNING *"
    )
      .bind(body.port, body.page_title ?? null, body.framework ?? null, body.roast_text)
      .first();

    return Response.json(result, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
};
