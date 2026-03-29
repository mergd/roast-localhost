import { formatDistanceToNow } from "date-fns";
import { Fire, ThumbsUp, XLogo } from "@phosphor-icons/react";
import { PORT_LABELS } from "../lib/constants";
import type { FeedRoast } from "../lib/api";
import styles from "./FeedItem.module.css";

function buildTwitterUrl(roast: FeedRoast): string {
  const preview = roast.roast_text.slice(0, 200) + (roast.roast_text.length > 200 ? "..." : "");
  const name = roast.page_title ?? `localhost:${roast.port}`;
  const text = `🔥 "${name}" got roasted\n\n${preview}\n\nroast.yet-to-be.com`;
  return `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
}

type FeedItemProps = {
  roast: FeedRoast;
};

function parseD1Date(dateStr: string): Date {
  const normalized = dateStr.includes("T") ? dateStr : dateStr.replace(" ", "T") + "Z";
  return new Date(normalized);
}

export function FeedItem({ roast }: FeedItemProps) {
  const label = PORT_LABELS[roast.port] ?? roast.framework ?? "Unknown";
  const timeAgo = formatDistanceToNow(parseD1Date(roast.submitted_at), { addSuffix: true });

  const paragraphs = roast.roast_text
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className={styles.card}>
      {roast.screenshot_url && (
        <div className={styles.screenshotWrapper}>
          <img
            src={roast.screenshot_url}
            alt={`Screenshot of localhost:${roast.port}`}
            className={styles.screenshot}
            loading="lazy"
          />
        </div>
      )}

      <div className={styles.body}>
        <div className={styles.meta}>
          <div className={styles.portBadge}>
            <Fire weight="fill" size={12} />
            <span>:{roast.port}</span>
          </div>
          <span className={styles.label}>{label}</span>
          {roast.page_title && (
            <span className={styles.pageTitle}>{roast.page_title}</span>
          )}
          <span className={styles.time}>{timeAgo}</span>
        </div>

        <div className={styles.roastText}>
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <div className={styles.footer}>
          <div className={styles.likes}>
            <ThumbsUp size={14} />
            <span>{roast.likes}</span>
          </div>
          <a
            href={buildTwitterUrl(roast)}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.shareBtn}
          >
            <XLogo size={13} />
            Share
          </a>
        </div>
      </div>
    </article>
  );
}

