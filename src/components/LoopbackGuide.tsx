import { ShieldWarning } from "@phosphor-icons/react";
import styles from "./LoopbackGuide.module.css";

export function LoopbackGuide() {
  return (
    <div className={styles.container}>
      <ShieldWarning size={24} className={styles.icon} />
      <h3 className={styles.title}>Browser is blocking localhost access</h3>
      <p className={styles.body}>
        Your browser's private network access policy is preventing us from scanning localhost ports.
      </p>
      <div className={styles.steps}>
        <p className={styles.step}>
          <strong>Chrome:</strong> Visit{" "}
          <code>chrome://flags/#block-insecure-private-network-requests</code> and set it to{" "}
          <strong>Disabled</strong>, then restart Chrome.
        </p>
        <p className={styles.step}>
          <strong>Alternative:</strong> Run this site locally on <code>localhost</code> instead of
          from a remote URL.
        </p>
      </div>
    </div>
  );
}
