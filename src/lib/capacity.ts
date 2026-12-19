import type { LoadUnit } from "@prisma/client";

export type LoadLike = { unit: LoadUnit; quantity: number; weightKg?: number | null; volumeM3?: number | null };
export type TruckCaps = { maxPallets: number | null; maxWeightKg: number | null; maxVolumeM3: number | null };

export const UNIT_LABEL: Record<LoadUnit, string> = { PLT: "PLT (pallets)", CL: "CL (colli)", KG: "Weight (kg)", M3: "Volume (m³)", FTL: "FTL (full truck)" };

/** Standard Euro pallet (120 x 80 cm): normal loaded weight and volume, used when a PLT load has no weight/volume entered. */
export const PALLET_KG = 300;
export const PALLET_M3 = 1.5;
/** Typical full trailer: 32 pallets (2 across x 16 deep), 24 t payload. Used as form hints only. */
export const TYPICAL_TRUCK = { maxPallets: 32, maxWeightKg: 24000 };

/**
 * What one load takes of a truck. PLT loads fall back to the Euro-pallet estimate (300 kg, 1.5 m³ each) unless weight/volume
 * were entered. CL loads only count towards weight/volume if those were entered (3.4).
 */
export function loadUsage(l: LoadLike) {
  return {
    pallets: l.unit === "PLT" ? l.quantity : 0,
    weightKg: l.unit === "KG" ? l.quantity : (l.weightKg ?? (l.unit === "PLT" ? l.quantity * PALLET_KG : 0)),
    volumeM3: l.unit === "M3" ? l.quantity : (l.volumeM3 ?? (l.unit === "PLT" ? l.quantity * PALLET_M3 : 0)),
    full: l.unit === "FTL",
  };
}

export function sumUsage(loads: LoadLike[]) {
  return loads.reduce(
    (a, l) => {
      const u = loadUsage(l);
      return { pallets: a.pallets + u.pallets, weightKg: a.weightKg + u.weightKg, volumeM3: a.volumeM3 + u.volumeM3, full: a.full || u.full };
    },
    { pallets: 0, weightKg: 0, volumeM3: 0, full: false },
  );
}

const n = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 1 });

/**
 * Warnings (never blocks, D-04) for adding `added` to a truck that already carries `existing` in the SAME shipment (D-11).
 * Capacity left out of a truck's record is simply not checked.
 */
export function capacityWarnings(caps: TruckCaps, existing: LoadLike[], added: LoadLike | null): string[] {
  const used = sumUsage(existing);
  const next = added ? sumUsage([...existing, added]) : used;
  const out: string[] = [];
  if (used.full && added) out.push("Truck is already marked FTL (full) in this shipment");
  if (added?.unit === "FTL" && existing.length > 0) out.push("FTL marks the truck full, but it already carries other loads in this shipment");
  if (caps.maxPallets != null && next.pallets > caps.maxPallets) out.push(`Exceeds max pallets by ${n(next.pallets - caps.maxPallets)} PLT`);
  if (caps.maxWeightKg != null && next.weightKg > caps.maxWeightKg) out.push(`Exceeds max weight by ${n(next.weightKg - caps.maxWeightKg)} kg`);
  if (caps.maxVolumeM3 != null && next.volumeM3 > caps.maxVolumeM3) out.push(`Exceeds max volume by ${n(next.volumeM3 - caps.maxVolumeM3)} m³`);
  return out;
}

/** "14/33 PLT · 8,200/24,000 kg · 40/90 m³" — remaining / max, for the truck selector. */
export function remainingLabel(caps: TruckCaps, existing: LoadLike[]): string {
  const used = sumUsage(existing);
  const parts: string[] = [];
  if (used.full) return "FULL (FTL)";
  if (caps.maxPallets != null) parts.push(`${n(caps.maxPallets - used.pallets)}/${n(caps.maxPallets)} PLT`);
  if (caps.maxWeightKg != null) parts.push(`${n(caps.maxWeightKg - used.weightKg)}/${n(caps.maxWeightKg)} kg`);
  if (caps.maxVolumeM3 != null) parts.push(`${n(caps.maxVolumeM3 - used.volumeM3)}/${n(caps.maxVolumeM3)} m³`);
  return parts.join(" · ");
}

/** How full a truck is, by pallets (FTL = 100%). null when the truck has no pallet capacity set. */
export function palletFill(caps: TruckCaps, loads: LoadLike[]): { usedPallets: number; pct: number } | null {
  if (!caps.maxPallets) return null;
  const u = sumUsage(loads);
  const pct = u.full ? 100 : Math.min(100, Math.round((u.pallets / caps.maxPallets) * 100));
  return { usedPallets: u.full ? caps.maxPallets : u.pallets, pct };
}
