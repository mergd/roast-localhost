const API_BASE = "/api";

export async function generateRoast(
  screenshot: string,
  port: number,
  onChunk: (text: string) => void
): Promise<string> {
  const res = await fetch(`${API_BASE}/roast`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ screenshot, port }),
  });

  if (!res.ok) {
    throw new Error(`Roast failed: ${res.status}`);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let full = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    full += chunk;
    onChunk(full);
  }

  return full;
}

export type FeedRoast = {
  id: number;
  port: number;
  page_title: string | null;
  framework: string | null;
  roast_text: string;
  screenshot_url: string | null;
  submitted_at: string;
  likes: number;
};

export async function getFeed(
  cursor?: number,
  limit = 20
): Promise<{ roasts: FeedRoast[]; nextCursor: number | null }> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set("cursor", String(cursor));

  const res = await fetch(`${API_BASE}/feed?${params}`);
  if (!res.ok) throw new Error(`Feed fetch failed: ${res.status}`);

  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new Error("Feed API returned an unexpected response. Is the backend running?");
  }

  return res.json();
}

export async function submitToFeed(roast: {
  port: number;
  page_title?: string;
  framework?: string;
  roast_text: string;
  screenshot?: string;
}): Promise<FeedRoast> {
  const res = await fetch(`${API_BASE}/feed`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(roast),
  });
  if (!res.ok) throw new Error(`Submit failed: ${res.status}`);
  return res.json();
}
