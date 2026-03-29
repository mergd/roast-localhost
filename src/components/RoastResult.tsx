import { motion } from "framer-motion";
import { Fire, ShareNetwork, XLogo } from "@phosphor-icons/react";
import styles from "./RoastResult.module.css";

function buildTwitterUrl(roastText: string, port: number, pageTitle?: string | null): string {
  const preview = roastText.slice(0, 200) + (roastText.length > 200 ? "..." : "");
  const name = pageTitle ?? `localhost:${port}`;
  const text = `🔥 "${name}" got roasted\n\n${preview}\n\nroast.yet-to-be.com`;
  return `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
}

type RoastResultProps = {
  roastText: string;
  streaming: boolean;
  port: number;
  pageTitle?: string | null;
  onSubmitToFeed?: () => void;
  submitted?: boolean;
};

export function RoastResult({
  roastText,
  streaming,
  port,
  pageTitle,
  onSubmitToFeed,
  submitted,
}: RoastResultProps) {
  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className={styles.header}>
        <Fire weight="fill" size={20} className={styles.fireIcon} />
        <div className={styles.headerText}>
          <span className={styles.title}>
            {pageTitle ? `"${pageTitle}"` : `localhost:${port}`} got roasted
          </span>
          {pageTitle && (
            <span className={styles.portTag}>localhost:{port}</span>
          )}
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.text}>
          {roastText.split(/\n\n+/).filter(Boolean).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {streaming && <span className={styles.cursor}>|</span>}
        </div>
      </div>

      {!streaming && roastText && (
        <div className={styles.actions}>
          <p className={styles.disclaimer}>
            Only the roast text &amp; screenshot are shared. Nothing else is stored.
          </p>
          <div className={styles.actionBtns}>
            {submitted ? (
              <div className={styles.submittedBadge}>Added to Roasts</div>
            ) : (
              <button className={styles.submitBtn} onClick={onSubmitToFeed}>
                <ShareNetwork size={16} />
                Submit to Roasts
              </button>
            )}
            <a
              href={buildTwitterUrl(roastText, port, pageTitle)}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.twitterBtn}
            >
              <XLogo size={16} weight="fill" />
              Share
            </a>
          </div>
        </div>
      )}
    </motion.div>
  );
}
