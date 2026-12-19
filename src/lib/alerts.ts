import type { EmployeeDocType, VehicleDocType } from "@prisma/client";
import { db } from "@/lib/db";
import { EMPLOYEE_DOC_LABEL, VEHICLE_DOC_LABEL, isDriver } from "@/lib/documents";
import { capacityWarnings } from "@/lib/capacity";

/**
 * Shared Expiry & Alerts service (D-01). Used by the fleet info button, the employee list/filter and the Dashboard.
 * Levels (D-03): expired = red, urgent (<= 7 days) = orange, soon (<= 30 days) = yellow. Thresholds live in AppSetting.
 */
export type Severity = "expired" | "urgent" | "soon";

export const SEVERITY_META: Record<Severity, { label: string; color: string; wash: string; pill: "critical" | "serious" | "warning"; rank: number }> = {
  expired: { label: "Expired", color: "var(--critical)", wash: "var(--critical-wash)", pill: "critical", rank: 0 },
  urgent: { label: "Due within 7 days", color: "var(--serious)", wash: "var(--serious-wash)", pill: "serious", rank: 1 },
  soon: { label: "Due within 30 days", color: "var(--warning)", wash: "var(--warning-wash)", pill: "warning", rank: 2 },
};

export type Thresholds = { urgentDays: number; soonDays: number };
export const DEFAULT_THRESHOLDS: Thresholds = { urgentDays: 7, soonDays: 30 };

export async function getThresholds(): Promise<Thresholds> {
  const rows = await db.appSetting.findMany({ where: { key: { in: ["alert.urgentDays", "alert.soonDays"] } } });
  const get = (k: string, d: number) => {
    const v = parseInt(rows.find((r) => r.key === k)?.value ?? "", 10);
    return Number.isFinite(v) && v >= 0 ? v : d;
  };
  const urgentDays = get("alert.urgentDays", DEFAULT_THRESHOLDS.urgentDays);
  return { urgentDays, soonDays: Math.max(urgentDays, get("alert.soonDays", DEFAULT_THRESHOLDS.soonDays)) };
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Whole days from today to `date` (negative = already past). */
export function daysUntil(date: Date, now = new Date()) {
  return Math.round((startOfDay(date) - startOfDay(now)) / 86_400_000);
}

export function severityOf(date: Date | null | undefined, t: Thresholds, now = new Date()): Severity | null {
  if (!date) return null;
  const d = daysUntil(date, now);
  if (d < 0) return "expired";
  if (d <= t.urgentDays) return "urgent";
  if (d <= t.soonDays) return "soon";
  return null;
}

export function dueText(date: Date, now = new Date()) {
  const d = daysUntil(date, now);
  if (d < 0) return `expired ${-d} day${d === -1 ? "" : "s"} ago`;
  if (d === 0) return "expires today";
  return `in ${d} day${d === 1 ? "" : "s"}`;
}

// ---------- vehicles ----------

export type VehicleAlert = { truckId: string; plate: string; type: VehicleDocType; label: string; expiryDate: Date; severity: Severity };

export async function getVehicleAlerts(t?: Thresholds): Promise<VehicleAlert[]> {
  const th = t ?? (await getThresholds());
  const docs = await db.vehicleDocument.findMany({ include: { truck: { select: { id: true, plate: true, refrigerated: true } } } });
  const out: VehicleAlert[] = [];
  for (const d of docs) {
    if ((d.type === "ATP" || d.type === "FRC") && !d.truck.refrigerated) continue; // refrigerated-only (D-09)
    const severity = severityOf(d.expiryDate, th);
    if (severity) out.push({ truckId: d.truck.id, plate: d.truck.plate, type: d.type, label: VEHICLE_DOC_LABEL[d.type], expiryDate: d.expiryDate, severity });
  }
  return out.sort((a, b) => SEVERITY_META[a.severity].rank - SEVERITY_META[b.severity].rank || a.expiryDate.getTime() - b.expiryDate.getTime());
}

/** Fleet info button: counts per (document type, severity), e.g. "2 × TPL expire within 30 days". */
export function summarizeVehicleAlerts(alerts: VehicleAlert[]) {
  const map = new Map<string, { type: VehicleDocType; label: string; severity: Severity; count: number }>();
  for (const a of alerts) {
    const k = `${a.type}|${a.severity}`;
    const cur = map.get(k);
    if (cur) cur.count++;
    else map.set(k, { type: a.type, label: a.label, severity: a.severity, count: 1 });
  }
  return [...map.values()].sort((a, b) => SEVERITY_META[a.severity].rank - SEVERITY_META[b.severity].rank || a.label.localeCompare(b.label));
}

// ---------- employees ----------

export type EmployeeAlert = { employeeId: string; name: string; type: EmployeeDocType; label: string; expiryDate: Date; severity: Severity };

/** Documents that count for an employee: driver documents only for drivers (5.1); empty date = no expiry. */
export async function getEmployeeExpiries() {
  const employees = await db.employee.findMany({ include: { documents: true }, orderBy: { name: "asc" } });
  return employees.map((e) => ({
    employee: e,
    docs: e.documents
      .filter((d) => d.expiryDate && (isDriver(e.role) || (d.type !== "DRIVING_LICENCE" && d.type !== "CODE_95" && d.type !== "TACHOGRAPH_CARD")))
      .map((d) => ({ type: d.type, label: EMPLOYEE_DOC_LABEL[d.type], expiryDate: d.expiryDate as Date })),
  }));
}

export async function getEmployeeAlerts(t?: Thresholds): Promise<EmployeeAlert[]> {
  const th = t ?? (await getThresholds());
  const out: EmployeeAlert[] = [];
  for (const { employee, docs } of await getEmployeeExpiries()) {
    for (const d of docs) {
      const severity = severityOf(d.expiryDate, th);
      if (severity) out.push({ employeeId: employee.id, name: employee.name, ...d, severity });
    }
  }
  return out.sort((a, b) => SEVERITY_META[a.severity].rank - SEVERITY_META[b.severity].rank || a.expiryDate.getTime() - b.expiryDate.getTime());
}

// ---------- shipments ----------

export type ShipmentAlert = { shipmentId: string; code: string; kind: "past-eta" | "unassigned" | "over-capacity"; text: string; href: string };

export async function getShipmentAlerts(): Promise<ShipmentAlert[]> {
  const open = await db.shipment.findMany({
    where: { status: { notIn: ["DELIVERED", "CANCELLED"] } },
    include: { truck: { include: { driver: true } }, loads: { include: { truck: true } } },
    orderBy: { pickupAt: "asc" },
  });
  const now = new Date();
  const out: ShipmentAlert[] = [];
  for (const s of open) {
    const href = `/shipments/${s.id}`;
    if (s.etaAt && s.etaAt < now) out.push({ shipmentId: s.id, code: s.code, kind: "past-eta", text: `${s.code} is past its ETA and not delivered`, href });
    const hasTransport = s.truckId || s.carrierId;
    if (!hasTransport) out.push({ shipmentId: s.id, code: s.code, kind: "unassigned", text: `${s.code} has no truck assigned`, href });
    else if (s.truck && !s.truck.driver && !s.externalDriver) out.push({ shipmentId: s.id, code: s.code, kind: "unassigned", text: `${s.code} has no driver assigned`, href });

    // Over capacity: check each truck against all loads it carries in this shipment.
    const byTruck = new Map<string, typeof s.loads>();
    for (const l of s.loads) if (l.truckId) byTruck.set(l.truckId, [...(byTruck.get(l.truckId) ?? []), l]);
    for (const loads of byTruck.values()) {
      const truck = loads[0].truck;
      if (truck && capacityWarnings(truck, loads, null).length) {
        out.push({ shipmentId: s.id, code: s.code, kind: "over-capacity", text: `${s.code}: loads exceed capacity of ${truck.plate}`, href });
      }
    }
  }
  return out;
}
