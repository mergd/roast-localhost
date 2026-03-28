export const SCAN_PORTS = [
  1234, 1337,
  3000, 3001, 3002, 3003, 3004,
  3333,
  4173, 4200, 4321,
  5000, 5173, 5174, 5500,
  8000, 8080, 8443, 8787,
] as const;

export const PORT_LABELS: Record<number, string> = {
  1234: "Parcel",
  1337: "Strapi",
  3000: "Next / Express / CRA",
  3001: "Next / CRA",
  3002: "Next",
  3003: "Next",
  3004: "Next",
  3333: "Redwood / T3",
  4173: "Vite Preview",
  4200: "Angular",
  4321: "Astro",
  5000: "Flask / Python",
  5173: "Vite",
  5174: "Vite",
  5500: "Live Server",
  8000: "Django / PHP",
  8080: "Tomcat / Vue CLI",
  8443: "HTTPS Dev",
  8787: "Wrangler",
};

export const PROBE_TIMEOUT_MS = 1500;
export const OPEN_PORT_THRESHOLD_MS = 100;
