import { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Fire } from "@phosphor-icons/react";
import { PORT_LABELS } from "../lib/constants";
import styles from "./PortPreview.module.css";

const IFRAME_WIDTH = 1440;
const IFRAME_HEIGHT = 900;
const OWN_PORT = Number(window.location.port) || (window.location.protocol === "https:" ? 443 : 80);

type PortPreviewProps = {
  port: number;
  onSelect: (port: number) => void;
  onLoadResult: (port: number, loaded: boolean) => void;
};

async function hasVisibleContent(port: number): Promise<boolean> {
  // Try reading content directly (works for CORS-enabled dev servers)
  try {
    const res = await fetch(`http://localhost:${port}`, {
      signal: AbortSignal.timeout(3000),
    });
    const html = await res.text();

    if (html.trim().length < 50) return false;

    const stripped = html
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<link[^>]*>/gi, "")
      .replace(/<meta[^>]*>/gi, "")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();

    return stripped.length > 30;
  } catch {
    // CORS blocked — use timing heuristic. System services (AirPlay, etc.)
    // respond almost instantly with empty/error responses. Real dev servers
    // need time to render HTML and JS bundles.
    try {
      const start = performance.now();
      await fetch(`http://localhost:${port}`, {
        mode: "no-cors",
        signal: AbortSignal.timeout(2000),
      });
      const elapsed = performance.now() - start;
      return elapsed > 30;
    } catch {
      return false;
    }
  }
}

export function PortPreview({ port, onSelect, onLoadResult }: PortPreviewProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const label = PORT_LABELS[port] ?? "Dev Server";

  useEffect(() => {
    if (port === OWN_PORT) {
      setFailed(true);
      onLoadResult(port, false);
      return;
    }

    timerRef.current = setTimeout(() => {
      if (!loaded) {
        setFailed(true);
        onLoadResult(port, false);
      }
    }, 6000);

    return () => clearTimeout(timerRef.current);
  }, [port, loaded, onLoadResult]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      el.style.setProperty("--preview-scale", String(width / IFRAME_WIDTH));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleLoad = useCallback(async () => {
    clearTimeout(timerRef.current);

    const hasContent = await hasVisibleContent(port);
    if (!hasContent) {
      setFailed(true);
      onLoadResult(port, false);
      return;
    }

    setLoaded(true);
    onLoadResult(port, true);
  }, [port, onLoadResult]);

  const handleError = useCallback(() => {
    clearTimeout(timerRef.current);
    setFailed(true);
    onLoadResult(port, false);
  }, [port, onLoadResult]);

  if (failed) return null;

  return (
    <motion.button
      className={styles.card}
      onClick={() => onSelect(port)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: loaded ? 1 : 0.4, y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      disabled={!loaded}
    >
      <div ref={wrapperRef} className={styles.iframeWrapper}>
        <iframe
          src={`http://localhost:${port}`}
          className={styles.iframe}
          onLoad={handleLoad}
          onError={handleError}
          sandbox="allow-scripts allow-same-origin"
          title={`Preview of localhost:${port}`}
          tabIndex={-1}
          width={IFRAME_WIDTH}
          height={IFRAME_HEIGHT}
        />
        {!loaded && <div className={styles.loading} />}
      </div>
      <div className={styles.meta}>
        <span className={styles.port}>:{port}</span>
        <span className={styles.label}>{label}</span>
        <Fire weight="fill" size={14} className={styles.roastIcon} />
      </div>
    </motion.button>
  );
}
