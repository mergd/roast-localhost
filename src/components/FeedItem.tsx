import { Flame, ThumbsUp } from "lucide-react";
import { PORT_LABELS } from "../lib/constants";
import type { FeedRoast } from "../lib/api";
import styles from "./FeedItem.module.css";

type FeedItemProps = {
  roast: FeedRoast;
};

export function FeedItem({ roast }: FeedItemProps) {
  const label = PORT_LABELS[roast.port] ?? roast.framework ?? "Unknown";
  const timeAgo = formatTimeAgo(roast.submitted_at);

  return (
    <article className={styles.card}>
      <div className={styles.meta}>
        <div className={styles.portBadge}>
          <Flame size={12} />
          <span>:{roast.port}</span>
        </div>
        <span className={styles.label}>{label}</span>
        <span className={styles.time}>{timeAgo}</span>
      </div>

      {roast.page_title && <p className={styles.pageTitle}>{roast.page_title}</p>}

      <p className={styles.roastText}>{roast.roast_text}</p>

      <div className={styles.footer}>
        <div className={styles.likes}>
          <ThumbsUp size={14} />
          <span>{roast.likes}</span>
        </div>
      </div>
    </article>
  );
}

function formatTimeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;

  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;

  return new Date(dateStr).toLocaleDateString();
}
