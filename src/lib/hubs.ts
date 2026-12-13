export const HUBS: Record<string, [number, number]> = {
  Denver: [85, 85],
  KansasCity: [235, 145],
  Chicago: [430, 70],
  Columbus: [560, 105],
  Dallas: [195, 215],
  Memphis: [360, 200],
  Atlanta: [520, 225],
  Phoenix: [55, 210],
};

export const STATIC_LANES: [string, string][] = [
  ["Denver", "KansasCity"],
  ["KansasCity", "Chicago"],
  ["Chicago", "Columbus"],
  ["Dallas", "Memphis"],
  ["Memphis", "Atlanta"],
  ["Phoenix", "Dallas"],
  ["Denver", "Phoenix"],
  ["KansasCity", "Memphis"],
];

/** "Kansas City, MO" -> "KansasCity" (matched against HUBS keys), or null if unknown. */
export function cityToHub(cityState: string): string | null {
  const city = cityState.split(",")[0].replace(/\s+/g, "");
  return city in HUBS ? city : null;
}

export function hubLabel(key: string) {
  return key.replace(/([A-Z])/g, " $1").trim();
}

function hashPair(a: string, b: string) {
  let s = (a + b).split("").reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
  return Math.abs(s);
}

/** Rough, deterministic distance/time/efficiency estimate for a hub pair — a placeholder
 *  until a real routing provider (Mapbox/Google Routes, or the GPS vendor's API) is wired in. */
export function estimateRoute(from: string, to: string) {
  const [x1, y1] = HUBS[from];
  const [x2, y2] = HUBS[to];
  const pxDist = Math.hypot(x2 - x1, y2 - y1);
  const miles = Math.round(pxDist * 3.1 + (hashPair(from, to) % 40));
  const hours = +(miles / 52).toFixed(1);
  const efficiency = 80 + (hashPair(from, to) % 17);
  return { miles, hours, efficiency };
}
