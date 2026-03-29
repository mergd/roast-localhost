import { useState, useRef, forwardRef, useImperativeHandle } from "react";
import { SpinnerGap, Warning } from "@phosphor-icons/react";
import styles from "./IframePreview.module.css";

type IframePreviewProps = {
  port: number;
};

export type IframePreviewHandle = {
  getIframeElement: () => HTMLIFrameElement | null;
};

export const IframePreview = forwardRef<IframePreviewHandle, IframePreviewProps>(
  function IframePreview({ port }, ref) {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useImperativeHandle(ref, () => ({
      getIframeElement: () => iframeRef.current,
    }));

    return (
      <div className={styles.frame}>
        <div className={styles.topBar}>
          <div className={styles.dots}>
            <span className={styles.dot} style={{ background: "#ef4444" }} />
            <span className={styles.dot} style={{ background: "#eab308" }} />
            <span className={styles.dot} style={{ background: "#22c55e" }} />
          </div>
          <div className={styles.urlBar}>localhost:{port}</div>
        </div>
        <div className={styles.viewport}>
          {loading && !error && (
            <div className={styles.overlay}>
              <SpinnerGap size={24} className={styles.spinner} />
              <span>Loading preview...</span>
            </div>
          )}
          {error && (
            <div className={styles.overlay}>
              <Warning size={24} />
              <span>Could not load iframe preview</span>
              <span className={styles.hint}>
                The server might block embedding, but we can still capture a screenshot.
              </span>
            </div>
          )}
          <iframe
            ref={iframeRef}
            src={`http://localhost:${port}`}
            className={styles.iframe}
            onLoad={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setError(true);
            }}
            sandbox="allow-scripts allow-same-origin"
            title={`Preview of localhost:${port}`}
          />
        </div>
      </div>
    );
  }
);
