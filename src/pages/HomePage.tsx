import { useState, useCallback, useRef, useEffect, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Scan, Fire, ArrowLeft, Plus } from "@phosphor-icons/react";
import { scanPorts, type PortResult } from "../lib/port-scanner";
import { captureIframeScreenshot } from "../lib/screen-capture";
import { generateRoast, submitToFeed } from "../lib/api";
import { trackEvent } from "../lib/posthog";
import { PORT_LABELS } from "../lib/constants";
import { getCachedScan, setCachedScan, clearScanCache } from "../lib/scan-cache";
import { PortPreview } from "../components/PortPreview";
import { IframePreview, type IframePreviewHandle } from "../components/IframePreview";
import { RoastResult } from "../components/RoastResult";
import { LoopbackGuide } from "../components/LoopbackGuide";
import { ShutterCapture, Polaroid } from "../components/ShutterCapture";
import { RecentRoasts } from "../components/RecentRoasts";
import styles from "./HomePage.module.css";

type Phase = "idle" | "scanning" | "previews" | "selected" | "capturing" | "roasting" | "done";

export function HomePage() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [openPorts, setOpenPorts] = useState<number[]>([]);
  const [loadedPorts, setLoadedPorts] = useState<Set<number>>(new Set());
  const [selectedPort, setSelectedPort] = useState<number | null>(null);
  const [roastText, setRoastText] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loopbackBlocked, setLoopbackBlocked] = useState(false);
  const [scanDone, setScanDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pageTitle, setPageTitle] = useState<string | null>(null);
  const [screenshotData, setScreenshotData] = useState<string | null>(null);

  const iframeRef = useRef<IframePreviewHandle>(null);

  useEffect(() => {
    const cached = getCachedScan();
    if (cached && cached.length > 0) {
      setOpenPorts(cached);
      setScanDone(true);
      setPhase("previews");
    }
  }, []);

  const handleScan = useCallback(async () => {
    setOpenPorts([]);
    setLoadedPorts(new Set());
    setPhase("scanning");
    setLoopbackBlocked(false);
    setScanDone(false);
    clearScanCache();
    trackEvent("scan_started");

    const foundPorts: number[] = [];

    await scanPorts({
      onResult: (result: PortResult) => {
        if (result.open) {
          foundPorts.push(result.port);
          setOpenPorts((prev) => {
            if (prev.includes(result.port)) return prev;
            return [...prev, result.port].sort((a, b) => a - b);
          });
        }
      },
      onComplete: (results: PortResult[]) => {
        const openCount = results.filter((r) => r.open).length;
        trackEvent("scan_completed", { openCount, totalPorts: results.length });
        setScanDone(true);
        if (openCount > 0) {
          setCachedScan(foundPorts.sort((a, b) => a - b));
          setPhase("previews");
        }
      },
      onLoopbackBlocked: () => {
        setLoopbackBlocked(true);
      },
    });
  }, []);

  const handlePortLoadResult = useCallback((port: number, loaded: boolean) => {
    if (loaded) {
      setLoadedPorts((prev) => new Set(prev).add(port));
    }
  }, []);

  const handleSelectPort = useCallback((port: number) => {
    setSelectedPort(port);
    setPhase("selected");
    setRoastText("");
    setSubmitted(false);
    setPageTitle(null);
    trackEvent("port_selected", { port });

    fetch(`http://localhost:${port}`, { signal: AbortSignal.timeout(3000) })
      .then((r) => r.text())
      .then((html) => {
        const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
        if (match?.[1]) setPageTitle(match[1].trim());
      })
      .catch(() => {});
  }, []);

  const handleRoast = useCallback(async () => {
    if (!selectedPort) return;

    setPhase("capturing");
    setError(null);
    trackEvent("roast_initiated", { port: selectedPort });

    try {
      const iframeEl = iframeRef.current?.getIframeElement();
      if (!iframeEl) throw new Error("Iframe not found");

      let screenshot: string;
      try {
        screenshot = await captureIframeScreenshot(iframeEl);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        if (msg.includes("Permission") || msg.includes("denied") || msg.includes("cancel")) {
          setError("Screen sharing was cancelled. Click Roast to try again.");
        } else {
          setError(`Screenshot failed: ${msg}`);
        }
        setPhase("selected");
        return;
      }

      setScreenshotData(screenshot);
      setPhase("roasting");
      setStreaming(true);
      setRoastText("");

      const finalText = await generateRoast(screenshot, selectedPort, (text) => {
        setRoastText(text);
      });

      setRoastText(finalText);
      setStreaming(false);
      setPhase("done");
      trackEvent("roast_completed", { port: selectedPort });
    } catch (e) {
      console.error("Roast failed:", e);
      const msg = e instanceof Error ? e.message : "Something went wrong";
      setError(msg);
      setStreaming(false);
      setPhase("selected");
    }
  }, [selectedPort]);

  const handleSubmitToFeed = useCallback(async () => {
    if (!selectedPort || !roastText) return;

    try {
      await submitToFeed({
        port: selectedPort,
        page_title: pageTitle ?? undefined,
        framework: PORT_LABELS[selectedPort],
        roast_text: roastText,
        screenshot: screenshotData ?? undefined,
      });
      setSubmitted(true);
      trackEvent("roast_submitted_to_feed", { port: selectedPort });
    } catch (e) {
      console.error("Submit failed:", e);
    }
  }, [selectedPort, roastText, pageTitle, screenshotData]);

  const handleBack = useCallback(() => {
    setSelectedPort(null);
    setRoastText("");
    setScreenshotData(null);
    setPhase("previews");
  }, []);

  const [customPortValue, setCustomPortValue] = useState("");

  const handleAddCustomPort = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      const port = parseInt(customPortValue, 10);
      if (!port || port < 1 || port > 65535) return;
      if (openPorts.includes(port)) return;

      setOpenPorts((prev) => [...prev, port].sort((a, b) => a - b));
      setCustomPortValue("");
      trackEvent("custom_port_added", { port });
    },
    [customPortValue, openPorts]
  );

  const visiblePortCount = loadedPorts.size;

  return (
    <div className={styles.container}>
      <AnimatePresence mode="wait">
        {phase === "idle" && (
          <motion.div
            key="idle"
            className={styles.hero}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <h1 className={styles.headline}>
              Roast My
              <br />
              <span className={styles.accent}>Localhost</span>
            </h1>
            <p className={styles.tagline}>
              Scan your dev servers. Let AI judge your work in progress.
              <br />
              No mercy.
            </p>
            <button className={styles.scanBtn} onClick={handleScan}>
              <Scan size={20} />
              Scan My Ports
            </button>

            <RecentRoasts />
          </motion.div>
        )}

        {(phase === "scanning" || phase === "previews") && (
          <motion.div
            key="scan"
            className={styles.scanSection}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className={styles.scanHeader}>
              <h2 className={styles.scanTitle}>
                {!scanDone
                  ? `Scanning${openPorts.length > 0 ? ` — found ${openPorts.length}` : "..."}`
                  : visiblePortCount > 0
                    ? `${visiblePortCount} dev server${visiblePortCount !== 1 ? "s" : ""} found`
                    : "No servers found"}
              </h2>
              {scanDone && (
                <button className={styles.rescanBtn} onClick={handleScan}>
                  <Scan size={14} />
                  Rescan
                </button>
              )}
            </div>

            {loopbackBlocked ? (
              <LoopbackGuide />
            ) : (
              <>
                <div className={styles.previewGrid}>
                  {openPorts.map((port) => (
                    <PortPreview
                      key={port}
                      port={port}
                      onSelect={handleSelectPort}
                      onLoadResult={handlePortLoadResult}
                    />
                  ))}
                </div>

                {scanDone && (
                  <form className={styles.addPort} onSubmit={handleAddCustomPort}>
                    <input
                      type="number"
                      min={1}
                      max={65535}
                      placeholder="Custom port..."
                      value={customPortValue}
                      onChange={(e) => setCustomPortValue(e.target.value)}
                      className={styles.addPortInput}
                    />
                    <button
                      type="submit"
                      className={styles.addPortBtn}
                      disabled={!customPortValue}
                    >
                      <Plus size={14} />
                      Add
                    </button>
                  </form>
                )}

                {scanDone && openPorts.length === 0 && !loopbackBlocked && (
                  <div className={styles.empty}>
                    <p>No dev servers detected.</p>
                    <p className={styles.emptyHint}>
                      Start a dev server (e.g. <code>npm run dev</code>) and try again.
                    </p>
                    <button className={styles.rescanBtn} onClick={handleScan}>
                      <Scan size={14} />
                      Try again
                    </button>
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}

        {(phase === "selected" || phase === "capturing" || phase === "roasting" || phase === "done") &&
          selectedPort && (
            <motion.div
              key="preview"
              className={styles.previewSection}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <button className={styles.backBtn} onClick={handleBack}>
                <ArrowLeft size={16} />
                Back to servers
              </button>

              {!screenshotData ? (
                <ShutterCapture screenshot={screenshotData}>
                  <IframePreview ref={iframeRef} port={selectedPort} />
                </ShutterCapture>
              ) : (
                <Polaroid
                  screenshot={screenshotData}
                  port={selectedPort}
                  pageTitle={pageTitle}
                />
              )}

              {phase === "selected" && (
                <>
                  {error && <div className={styles.errorBanner}>{error}</div>}
                  <div className={styles.approvalBar}>
                    <p className={styles.approvalText}>
                      We'll capture a screenshot of this page. Nothing is stored unless you submit
                      to the feed.
                    </p>
                    <button className={styles.roastBtn} onClick={handleRoast}>
                      <Fire weight="fill" size={18} />
                      Roast This
                    </button>
                  </div>
                </>
              )}

              {phase === "capturing" && (
                <div className={styles.capturingState}>
                  Approve tab sharing in the browser dialog...
                </div>
              )}

              {(phase === "roasting" || phase === "done") && (
                <RoastResult
                  roastText={roastText}
                  streaming={streaming}
                  port={selectedPort}
                  pageTitle={pageTitle}
                  onSubmitToFeed={handleSubmitToFeed}
                  submitted={submitted}
                />
              )}
            </motion.div>
          )}
      </AnimatePresence>
    </div>
  );
}
