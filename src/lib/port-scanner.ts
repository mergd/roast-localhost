import { SCAN_PORTS, PROBE_TIMEOUT_MS, OPEN_PORT_THRESHOLD_MS } from "./constants";

export type PortResult = {
  port: number;
  open: boolean;
  elapsed: number;
};

export type ScanCallbacks = {
  onResult: (result: PortResult) => void;
  onComplete: (results: PortResult[]) => void;
  onLoopbackBlocked?: () => void;
};

async function probePort(port: number): Promise<PortResult> {
  const start = performance.now();
  try {
    await fetch(`http://localhost:${port}`, {
      mode: "no-cors",
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
    });
    const elapsed = performance.now() - start;
    return { port, open: true, elapsed };
  } catch {
    const elapsed = performance.now() - start;
    return { port, open: elapsed > OPEN_PORT_THRESHOLD_MS, elapsed };
  }
}

function detectLoopbackBlock(results: PortResult[]): boolean {
  const allFast = results.every((r) => r.elapsed < 20);
  const allClosed = results.every((r) => !r.open);
  return allFast && allClosed && results.length > 10;
}

export async function scanPorts(callbacks: ScanCallbacks): Promise<void> {
  const ownPort = Number(window.location.port) || (window.location.protocol === "https:" ? 443 : 80);
  const portsToScan = SCAN_PORTS.filter((p) => p !== ownPort);
  const results: PortResult[] = [];

  const promises = portsToScan.map(async (port) => {
    const result = await probePort(port);
    results.push(result);
    callbacks.onResult(result);
    return result;
  });

  const allResults = await Promise.all(promises);

  if (detectLoopbackBlock(allResults)) {
    callbacks.onLoopbackBlocked?.();
  }

  callbacks.onComplete(allResults);
}
