const CACHE_KEY = "rml_scan_cache";
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

type ScanCache = {
  openPorts: number[];
  timestamp: number;
};

export function getCachedScan(): number[] | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const cache: ScanCache = JSON.parse(raw);
    if (Date.now() - cache.timestamp > CACHE_TTL_MS) {
      sessionStorage.removeItem(CACHE_KEY);
      return null;
    }

    return cache.openPorts;
  } catch {
    return null;
  }
}

export function setCachedScan(openPorts: number[]): void {
  const cache: ScanCache = { openPorts, timestamp: Date.now() };
  sessionStorage.setItem(CACHE_KEY, JSON.stringify(cache));
}

export function clearScanCache(): void {
  sessionStorage.removeItem(CACHE_KEY);
}
