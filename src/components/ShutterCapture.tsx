import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./ShutterCapture.module.css";

type ShutterCaptureProps = {
  screenshot: string | null;
  children: React.ReactNode;
};

export function ShutterCapture({ screenshot, children }: ShutterCaptureProps) {
  const [showShutter, setShowShutter] = useState(false);

  useEffect(() => {
    if (screenshot) {
      setShowShutter(true);
      const timer = setTimeout(() => setShowShutter(false), 600);
      return () => clearTimeout(timer);
    }
  }, [screenshot]);

  return (
    <div className={styles.wrapper}>
      {children}

      <AnimatePresence>
        {showShutter && (
          <>
            <motion.div
              className={styles.shutterTop}
              initial={{ y: "-100%" }}
              animate={{ y: "0%" }}
              exit={{ y: "-100%" }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            />
            <motion.div
              className={styles.shutterBottom}
              initial={{ y: "100%" }}
              animate={{ y: "0%" }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            />
            <motion.div
              className={styles.flash}
              initial={{ opacity: 0.8 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
            />
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

type PolaroidProps = {
  screenshot: string;
  port: number;
  pageTitle?: string | null;
};

export function Polaroid({ screenshot, port, pageTitle }: PolaroidProps) {
  return (
    <motion.div
      className={styles.polaroid}
      initial={{ opacity: 0, y: 30, rotate: -2 }}
      animate={{ opacity: 1, y: 0, rotate: 1 }}
      transition={{
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1],
        rotate: { duration: 0.8 },
      }}
    >
      <div className={styles.polaroidImage}>
        <img src={screenshot} alt={`Screenshot of localhost:${port}`} />
      </div>
      <div className={styles.polaroidCaption}>
        <span className={styles.polaroidPort}>localhost:{port}</span>
        {pageTitle && <span className={styles.polaroidTitle}>{pageTitle}</span>}
      </div>
    </motion.div>
  );
}
