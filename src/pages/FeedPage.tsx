import { Monitor } from "@phosphor-icons/react";
import { useIsMobile } from "../lib/device";
import { Feed } from "../components/Feed";
import styles from "./FeedPage.module.css";

export function FeedPage() {
  const isMobile = useIsMobile();

  return (
    <div className={styles.container}>
      {isMobile && (
        <div className={styles.mobileBanner}>
          <Monitor size={16} />
          <span>Visit on desktop to scan your localhost and get roasted</span>
        </div>
      )}
      <Feed />
    </div>
  );
}
