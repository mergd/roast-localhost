import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { CaretLeft, CaretRight, Fire } from "@phosphor-icons/react";
import { getFeed, type FeedRoast } from "../lib/api";
import styles from "./RecentRoasts.module.css";

export function RecentRoasts() {
  const [roasts, setRoasts] = useState<FeedRoast[]>([]);
  const [loaded, setLoaded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getFeed(undefined, 8)
      .then((data) => {
        setRoasts(data.roasts);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  const scroll = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const cardWidth = el.querySelector<HTMLElement>(`.${styles.card}`)?.offsetWidth ?? 300;
    el.scrollBy({ left: dir === "left" ? -cardWidth - 16 : cardWidth + 16, behavior: "smooth" });
  };

  if (!loaded || roasts.length === 0) return null;

  return (
    <motion.section
      className={styles.section}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
    >
      <div className={styles.header}>
        <h3 className={styles.title}>
          <Fire weight="fill" size={16} />
          Recent Roasts
        </h3>
        <div className={styles.arrows}>
          <button className={styles.arrow} onClick={() => scroll("left")}>
            <CaretLeft size={16} weight="bold" />
          </button>
          <button className={styles.arrow} onClick={() => scroll("right")}>
            <CaretRight size={16} weight="bold" />
          </button>
        </div>
      </div>

      <div className={styles.track} ref={scrollRef}>
        {roasts.map((roast) => (
          <RoastCard key={roast.id} roast={roast} />
        ))}
      </div>
    </motion.section>
  );
}

function RoastCard({ roast }: { roast: FeedRoast }) {
  const firstParagraph = roast.roast_text.split(/\n\n/)[0]?.slice(0, 140);

  return (
    <div className={styles.card}>
      {roast.screenshot_url && (
        <div className={styles.cardImage}>
          <img src={roast.screenshot_url} alt="" loading="lazy" />
        </div>
      )}
      <div className={styles.cardBody}>
        <div className={styles.cardMeta}>
          <span className={styles.port}>:{roast.port}</span>
          {roast.page_title && (
            <span className={styles.pageTitle}>{roast.page_title}</span>
          )}
        </div>
        <p className={styles.cardText}>
          {firstParagraph}{firstParagraph && firstParagraph.length >= 140 ? "..." : ""}
        </p>
      </div>
    </div>
  );
}
