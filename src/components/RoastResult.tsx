import { motion } from "framer-motion";
import { Flame, Share2 } from "lucide-react";
import styles from "./RoastResult.module.css";

type RoastResultProps = {
  roastText: string;
  streaming: boolean;
  port: number;
  onSubmitToFeed?: () => void;
  submitted?: boolean;
};

export function RoastResult({
  roastText,
  streaming,
  port,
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
        <Flame size={20} className={styles.fireIcon} />
        <span className={styles.title}>localhost:{port} got roasted</span>
      </div>

      <div className={styles.body}>
        <p className={styles.text}>
          {roastText}
          {streaming && <span className={styles.cursor}>|</span>}
        </p>
      </div>

      {!streaming && roastText && (
        <div className={styles.actions}>
          <p className={styles.disclaimer}>
            Only the roast text is shared. No screenshots are stored.
          </p>
          {submitted ? (
            <div className={styles.submittedBadge}>Added to the Wall of Shame</div>
          ) : (
            <button className={styles.submitBtn} onClick={onSubmitToFeed}>
              <Share2 size={16} />
              Submit to the Wall of Shame
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}
