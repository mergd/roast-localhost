import { type ReactNode } from "react";
import { Flame } from "lucide-react";
import styles from "./Layout.module.css";

type Tab = "scanner" | "feed";

type LayoutProps = {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  children: ReactNode;
  showTabs?: boolean;
};

export function Layout({ activeTab, onTabChange, children, showTabs = true }: LayoutProps) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <Flame size={24} />
          <span className={styles.logoText}>Roast My Localhost</span>
        </div>
        {showTabs && (
          <nav className={styles.tabs}>
            <button
              className={`${styles.tab} ${activeTab === "scanner" ? styles.tabActive : ""}`}
              onClick={() => onTabChange("scanner")}
            >
              Scanner
            </button>
            <button
              className={`${styles.tab} ${activeTab === "feed" ? styles.tabActive : ""}`}
              onClick={() => onTabChange("feed")}
            >
              Wall of Shame
            </button>
          </nav>
        )}
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
