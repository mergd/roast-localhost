import { type ReactNode } from "react";
import { Fire } from "@phosphor-icons/react";
import styles from "./Layout.module.css";

type Tab = "scanner" | "roasts";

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
        <button
          className={styles.logo}
          onClick={() => onTabChange("scanner")}
        >
          <Fire weight="fill" size={24} />
          <span className={styles.logoText}>Roast My Localhost</span>
        </button>
        {showTabs && (
          <nav className={styles.tabs}>
            <button
              className={`${styles.tab} ${activeTab === "scanner" ? styles.tabActive : ""}`}
              onClick={() => onTabChange("scanner")}
            >
              Scanner
            </button>
            <button
              className={`${styles.tab} ${activeTab === "roasts" ? styles.tabActive : ""}`}
              onClick={() => onTabChange("roasts")}
            >
              Roasts
            </button>
          </nav>
        )}
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
