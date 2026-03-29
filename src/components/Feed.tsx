import { useState, useEffect, useCallback } from "react";
import { SpinnerGap } from "@phosphor-icons/react";
import { getFeed, type FeedRoast } from "../lib/api";
import { FeedItem } from "./FeedItem";
import styles from "./Feed.module.css";

export function Feed() {
  const [roasts, setRoasts] = useState<FeedRoast[]>([]);
  const [loading, setLoading] = useState(true);
  const [nextCursor, setNextCursor] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadMore = useCallback(async (cursor?: number) => {
    try {
      setLoading(true);
      const data = await getFeed(cursor);
      setRoasts((prev) => (cursor ? [...prev, ...data.roasts] : data.roasts));
      setNextCursor(data.nextCursor);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load feed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMore();
  }, [loadMore]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Roasts</h2>
        <p className={styles.subtitle}>
          The finest localhost roasts from developers who dared to press the button.
        </p>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.grid}>
        {roasts.map((roast) => (
          <FeedItem key={roast.id} roast={roast} />
        ))}
      </div>

      {roasts.length === 0 && !loading && (
        <div className={styles.empty}>
          No roasts yet. Be the first to get roasted!
        </div>
      )}

      {loading && (
        <div className={styles.loader}>
          <SpinnerGap size={20} className={styles.spinner} />
        </div>
      )}

      {nextCursor && !loading && (
        <button className={styles.loadMore} onClick={() => loadMore(nextCursor)}>
          Load more roasts
        </button>
      )}
    </div>
  );
}
