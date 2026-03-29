interface RateLimitOptions {
  db: D1Database;
  key: string;
  limit: number;
  windowSeconds: number;
}

export async function checkRateLimit({
  db,
  key,
  limit,
  windowSeconds,
}: RateLimitOptions): Promise<{ allowed: boolean; remaining: number }> {
  const windowStart = new Date(
    Date.now() - windowSeconds * 1000
  ).toISOString();

  try {
    await db
      .prepare(
        "INSERT INTO rate_limits (key, ts) VALUES (?, datetime('now'))"
      )
      .bind(key)
      .run();

    const result = await db
      .prepare(
        "SELECT COUNT(*) as count FROM rate_limits WHERE key = ? AND ts > ?"
      )
      .bind(key, windowStart)
      .first<{ count: number }>();

    const count = result?.count ?? 0;

    await db
      .prepare("DELETE FROM rate_limits WHERE ts < ?")
      .bind(windowStart)
      .run();

    return { allowed: count <= limit, remaining: Math.max(0, limit - count) };
  } catch {
    return { allowed: true, remaining: limit };
  }
}
