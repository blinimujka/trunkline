import Link from "next/link";
import TopBar from "@/components/TopBar";
import { PrimaryLink, Panel, PanelHead } from "@/components/ui";
import StatusPill from "@/components/StatusPill";
import FleetMap from "@/components/FleetMap";
import Gauge from "@/components/Gauge";
import NotifyPanel from "@/components/NotifyPanel";
import { db } from "@/lib/db";
import { SHIPMENT_STATUS, TRUCK_STATUS, fmtDateTime, initials } from "@/lib/format";
import { cityToHub } from "@/lib/hubs";
import { getSession } from "@/lib/auth";
import { palletFill } from "@/lib/capacity";
import { SEVERITY_META, dueText, getEmployeeAlerts, getShipmentAlerts, getThresholds, getVehicleAlerts } from "@/lib/alerts";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export const dynamic = "force-dynamic";

const SHIP_ORDER = { TRANSIT: 0, RISK: 1, DELAYED: 2, SCHEDULED: 3, DELIVERED: 4, CANCELLED: 5 } as const;

export default async function DashboardPage() {
  const session = await getSession();
  const firstName = session?.name.split(" ")[0] ?? "there";

  const thresholds = await getThresholds();
  const [vehicleAlerts, employeeAlerts, shipmentAlerts] = await Promise.all([getVehicleAlerts(thresholds), getEmployeeAlerts(thresholds), getShipmentAlerts()]);
  const [openLoads, shipments, trucks, drivers, messages] = await Promise.all([
    db.load.findMany({ where: { truckId: { not: null }, shipment: { status: { notIn: ["DELIVERED", "CANCELLED"] } } } }),
    db.shipment.findMany({ include: { customer: true, truck: true }, orderBy: { createdAt: "desc" } }),
    db.truck.findMany({ include: { driver: true }, orderBy: { plate: "asc" } }),
    db.employee.findMany({ where: { role: "Driver" }, orderBy: { name: "asc" } }),
    db.message.findMany({ include: { employee: true }, orderBy: { createdAt: "asc" }, take: 20 }),
  ]);

  const activeShipments = shipments.filter((s) => ["TRANSIT", "RISK", "DELAYED"].includes(s.status));
  const pending = shipments.filter((s) => s.status === "SCHEDULED");
  const delivered = shipments.filter((s) => s.status === "DELIVERED");
  const activeTrucks = trucks.filter((t) => t.status === "ACTIVE");

  // Fleet capacity in pallets: loads on open shipments vs. the max pallets of active trucks that have one set
  const fills = activeTrucks
    .map((t) => ({ truck: t, fill: palletFill(t, openLoads.filter((l) => l.truckId === t.id)) }))
    .filter((x): x is { truck: (typeof activeTrucks)[number]; fill: NonNullable<ReturnType<typeof palletFill>> } => x.fill !== null);
  const capUsed = fills.reduce((a, x) => a + x.fill.usedPallets, 0);
  const capMax = fills.reduce((a, x) => a + (x.truck.maxPallets ?? 0), 0);
  const capacityPct = capMax ? (capUsed / capMax) * 100 : 0;

  const featured = [...fills].filter((x) => x.fill.usedPallets > 0).sort((a, b) => b.fill.pct - a.fill.pct)[0];
  const featuredLoad = featured ? { ...featured.truck, ...featured.fill } : undefined;

  const fleetCounts = (["ACTIVE", "IDLE", "MAINTENANCE", "OFFLINE"] as const).map((status) => ({
    status,
    label: TRUCK_STATUS[status].label,
    n: trucks.filter((t) => t.status === status).length,
  }));

  const alerts = [
    ...shipments
      .filter((s) => s.status === "RISK" || s.status === "DELAYED")
      .map((s) => ({
        tone: s.status === "RISK" ? "warning" : "serious",
        text: `${s.code} is ${SHIPMENT_STATUS[s.status].label.toLowerCase()} — ${s.origin} → ${s.destination} for ${s.customer.name}.`,
      })),
    ...trucks
      .filter((t) => t.status === "MAINTENANCE")
      .map((t) => ({ tone: "neutral", text: `Truck ${t.plate} is in maintenance at ${t.location ?? "the depot"}.` })),
  ].slice(0, 4);

  const mapLanes = shipments
    .filter((s) => s.status === "TRANSIT" || s.status === "RISK")
    .map((s) => {
      const from = cityToHub(s.origin);
      const to = cityToHub(s.destination);
      return from && to ? { from, to, risk: s.status === "RISK" } : null;
    })
    .filter((l): l is { from: string; to: string; risk: boolean } => l !== null);

  const tracking = shipments.find((s) => s.status === "RISK") ?? shipments.find((s) => s.status === "TRANSIT");
  const trackingEvents = tracking
    ? await db.shipmentEvent.findMany({ where: { shipmentId: tracking.id }, orderBy: { sortOrder: "asc" }, take: 3 })
    : [];

  const dashboardRows = [...shipments].sort((a, b) => SHIP_ORDER[a.status] - SHIP_ORDER[b.status]).slice(0, 6);

  return (
    <div className="pb-12">
      <TopBar
        eyebrow={`Hello, ${firstName} — ${greeting()}`}
        title="Dashboard"
        actions={<PrimaryLink href="/shipments/new">+ Add shipment</PrimaryLink>}
      />

      <main className="mx-auto max-w-[1520px] px-7 pt-4">
        {/* stat capsules */}
        <div className="mb-3.5 grid grid-cols-4 gap-3.5 max-[1080px]:grid-cols-2">
          {[
            { n: activeShipments.length, label: "Active shipments", icon: "package", tone: "accent" },
            { n: pending.length, label: "Pending pickups", icon: "clock", tone: "warning" },
            { n: delivered.length, label: "Delivered this week", icon: "check", tone: "good" },
            { n: `${activeTrucks.length}/${trucks.length}`, label: "Trucks on road", icon: "truck", tone: "accent" },
          ].map((c) => (
            <div key={c.label} className="flex items-center gap-3 rounded-full border border-[var(--border)] bg-[var(--surface)] py-[10px] pr-[18px] pl-[10px] shadow-[var(--shadow-sm)]">
              <div
                className="flex h-[42px] w-[42px] flex-none items-center justify-center rounded-full"
                style={{ background: `var(--${c.tone}-wash)`, color: `var(--${c.tone})` }}
              >
                <StatIcon name={c.icon} />
              </div>
              <div>
                <div className="font-display text-[21px] leading-none font-extrabold">{c.n}</div>
                <div className="mt-[1px] text-[11.5px] font-semibold text-[var(--ink-mute)]">{c.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* fleet capacity */}
        <div className="mb-3.5 grid grid-cols-[2fr_1fr] gap-3.5 max-[1080px]:grid-cols-1">
          <Panel>
            <PanelHead title="Shipments" sub={`${shipments.length} total on record`} />
            <div className="flex flex-col gap-2 p-[12px_18px_18px]">
              {dashboardRows.map((s) => (
                <Link
                  key={s.id}
                  href={`/shipments/${s.id}`}
                  className="flex items-center gap-[10px] rounded-lg px-1 py-[9px] hover:bg-[var(--surface-2)]"
                >
                  <span className="w-[64px] flex-none font-mono text-[11px] text-[var(--ink-mute)]">{s.code}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-bold">
                      {s.origin.split(",")[0]} → {s.destination.split(",")[0]}
                    </div>
                    <div className="truncate text-[11px] text-[var(--ink-mute)]">{s.customer.name}</div>
                  </div>
                  <StatusPill tone={SHIPMENT_STATUS[s.status].pill} label={SHIPMENT_STATUS[s.status].label} />
                  <span className="w-[80px] flex-none text-right font-mono text-[11px] text-[var(--ink-2)]">
                    {s.status === "DELIVERED" ? "Delivered" : s.etaAt ? fmtDateTime(s.etaAt) : "—"}
                  </span>
                </Link>
              ))}
            </div>
          </Panel>
          <Panel>
            <PanelHead title="Fleet capacity" sub="Pallets loaded on open shipments (active trucks)" />
            <div className="p-[12px_18px_18px]">
              <Gauge
                pct={capacityPct}
                sub={capMax ? `${capUsed.toLocaleString()} of ${capMax.toLocaleString()} PLT active fleet capacity` : "Set max pallets on your trucks to see fleet capacity"}
              />
            </div>
          </Panel>
        </div>

        {/* featured load / notify */}
        <div className="mb-3.5 grid grid-cols-2 gap-3.5 max-[1080px]:grid-cols-1">
          <Panel>
            <PanelHead title="Featured load" sub={featuredLoad ? `${featuredLoad.plate} · ${featuredLoad.location}` : "No active loads"} />
            <div className="flex flex-col items-center gap-2 p-[12px_18px_18px]">
              {featuredLoad ? (
                <FeaturedLoad truck={featuredLoad} />
              ) : (
                <div className="py-6 text-[12.5px] text-[var(--ink-mute)]">No trucks are currently carrying cargo.</div>
              )}
            </div>
          </Panel>

          <Panel>
            <PanelHead title="Notify drivers" sub="Quick message or auto-alert" />
            <div className="p-[12px_18px_18px]">
              <NotifyPanel
                drivers={drivers.map((d) => ({ id: d.id, name: d.name }))}
                initialMessages={messages.map((m) => ({ id: m.id, who: m.auto ? "auto" : "out", text: m.text, auto: m.auto }))}
              />
            </div>
          </Panel>
        </div>

        {/* map + tracking */}
        <div className="mb-3.5 grid grid-cols-[2fr_1fr] gap-3.5 max-[1080px]:grid-cols-1">
          <Panel>
            <PanelHead title="Live fleet network" sub={`${activeTrucks.length} trucks on active lanes`} />
            <FleetMap activeLanes={mapLanes} />
            <div className="flex flex-wrap gap-3.5 px-[18px] pb-4">
              <Legend color="var(--accent)" label="In transit" />
              <Legend color="var(--ink-mute)" label="Hub" />
              <Legend color="var(--warning)" label="At risk" />
              <Legend color="var(--border-strong)" label="Planned lane" />
            </div>
          </Panel>
          <Panel>
            <PanelHead title="Tracking delivery" sub="Most urgent shipment" />
            <div className="p-[12px_18px_18px]">
              {tracking ? (
                <>
                  <div className="font-mono text-[11.5px] text-[var(--ink-mute)]">{tracking.code}</div>
                  <div className="mt-1">
                    <StatusPill tone={SHIPMENT_STATUS[tracking.status].pill} label={SHIPMENT_STATUS[tracking.status].label} />
                  </div>
                  <div className="my-[10px] flex flex-col gap-[10px]">
                    {trackingEvents.map((e) => (
                      <div key={e.id} className="flex items-start gap-[9px]">
                        <span className="mt-[3px] h-[9px] w-[9px] flex-none rounded-full" style={{ background: e.done ? "var(--good)" : "var(--border-strong)" }} />
                        <div>
                          <div className="text-[12px] font-bold">{e.label}</div>
                          <div className="text-[10.5px] text-[var(--ink-mute)]">{e.occurredAt ? fmtDateTime(e.occurredAt) : "Pending"}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {tracking.truck && (
                    <div className="flex items-center gap-[10px] border-t border-[var(--border)] pt-3">
                      <div className="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-full bg-[var(--accent-wash)] text-[12.5px] font-bold text-[var(--accent)]">
                        {initials(tracking.truck.driverId ? (trucks.find((t) => t.id === tracking.truckId)?.driver?.name ?? "NA") : "NA")}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[12.5px] font-bold">{trucks.find((t) => t.id === tracking.truckId)?.driver?.name ?? "Unassigned"}</div>
                        <div className="text-[10.5px] text-[var(--ink-mute)]">Courier · {tracking.truck.plate}</div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="py-6 text-[12.5px] text-[var(--ink-mute)]">No active or at-risk shipments right now.</div>
              )}
            </div>
          </Panel>
        </div>

        {/* alerts by area (shared Expiry & Alerts service) */}
        <Panel className="mb-3.5">
          <PanelHead title="Alerts" sub={`Documents expired or due within ${thresholds.soonDays} days, and shipment problems`} />
          <div className="grid grid-cols-3 gap-5 p-[12px_18px_18px] max-[1080px]:grid-cols-1">
            <AlertGroup
              title="Transportation"
              empty="All vehicle documents are up to date."
              moreHref="/transportation?tab=fleet"
              items={vehicleAlerts.map((a) => ({
                key: `${a.truckId}${a.type}`,
                color: SEVERITY_META[a.severity].color,
                text: `${a.plate} · ${a.label} ${dueText(a.expiryDate)}`,
                href: `/transportation?tab=fleet&doc=${a.type}&sev=${a.severity}`,
              }))}
            />
            <AlertGroup
              title="Employees"
              empty="No employee documents expiring."
              moreHref="/employees?expiring=1"
              items={employeeAlerts.map((a) => ({
                key: `${a.employeeId}${a.type}`,
                color: SEVERITY_META[a.severity].color,
                text: `${a.name} · ${a.label} ${dueText(a.expiryDate)}`,
                href: "/employees?expiring=1",
              }))}
            />
            <AlertGroup
              title="Shipments"
              empty="No shipment problems."
              moreHref="/shipments?status=current"
              items={shipmentAlerts.map((a, i) => ({
                key: `${a.shipmentId}${a.kind}${i}`,
                color: a.kind === "over-capacity" ? "var(--serious)" : a.kind === "past-eta" ? "var(--critical)" : "var(--warning)",
                text: a.text,
                href: a.href,
              }))}
            />
          </div>
        </Panel>

        {/* alerts / fleet status */}
        <div className="grid grid-cols-2 gap-3.5 max-[1080px]:grid-cols-1">
          <Panel>
            <PanelHead title="Alerts" sub="Needs dispatcher attention" />
            <div className="flex flex-col gap-[11px] p-[12px_18px_18px]">
              {alerts.length === 0 && <div className="text-[12.5px] text-[var(--ink-mute)]">Nothing flagged — fleet is clear.</div>}
              {alerts.map((a, i) => (
                <div key={i} className="flex gap-[10px]">
                  <span
                    className="mt-[1px] flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full"
                    style={{
                      color: a.tone === "warning" ? "var(--warning)" : a.tone === "serious" ? "var(--serious)" : "var(--ink-2)",
                      background: a.tone === "warning" ? "var(--warning-wash)" : a.tone === "serious" ? "var(--serious-wash)" : "var(--surface-2)",
                    }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                      <path d="M12 4 21.5 20H2.5L12 4Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                      <path d="M12 10.5v4M12 17h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </span>
                  <div className="text-[12px]">{a.text}</div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <PanelHead title="Fleet status" sub={`${trucks.length} trucks total`} />
            <div className="p-[12px_18px_18px]">
              {fleetCounts.map((f) => (
                <div key={f.status} className="mb-[11px] flex items-center gap-[10px] last:mb-0">
                  <span className="w-[84px] flex-none text-[12px] font-semibold text-[var(--ink-2)]">{f.label}</span>
                  <div className="h-[8px] flex-1 overflow-hidden rounded-full bg-[var(--surface-2)]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(f.n / Math.max(1, trucks.length)) * 100}%`,
                        background:
                          f.status === "ACTIVE" ? "var(--accent)" : f.status === "MAINTENANCE" ? "var(--warning)" : f.status === "OFFLINE" ? "var(--critical)" : "var(--ink-mute)",
                      }}
                    />
                  </div>
                  <span className="w-[22px] flex-none text-right font-mono text-[12px] font-bold">{f.n}</span>
                </div>
              ))}
            </div>
          </Panel>

        </div>
      </main>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-[6px] text-[11px] font-semibold text-[var(--ink-2)]">
      <i className="inline-block h-[9px] w-[9px] rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

function FeaturedLoad({ truck }: { truck: { plate: string; maxPallets: number | null; usedPallets: number; pct: number } }) {
  const pct = truck.pct;
  const fillWidth = (150 * pct) / 100;
  return (
    <>
      <svg viewBox="0 0 230 110" className="h-auto w-full max-w-[230px]">
        <defs>
          <pattern id="stripe" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="7" height="7" fill="var(--accent)" />
            <rect width="3.3" height="7" fill="var(--accent-fill-hover)" />
          </pattern>
          <clipPath id="trailerClip">
            <rect x="14" y="22" width={fillWidth} height="46" rx="3" />
          </clipPath>
        </defs>
        <rect x="14" y="22" width="150" height="46" rx="3" fill="none" stroke="var(--border-strong)" strokeWidth="2" />
        <rect x="14" y="22" width="150" height="46" fill="url(#stripe)" clipPath="url(#trailerClip)" />
        <path d="M164 34h26l16 14v12a4 4 0 0 1-4 4h-38Z" fill="none" stroke="var(--border-strong)" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="40" cy="72" r="8" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="2.5" />
        <circle cx="140" cy="72" r="8" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="2.5" />
        <circle cx="196" cy="72" r="7" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="2.5" />
        <text x="89" y="50" textAnchor="middle" fontFamily="var(--font-display)" fontWeight={800} fontSize={18} fill="#fff">
          {pct}%
        </text>
      </svg>
      <div className="flex w-full justify-between text-[11.5px] font-semibold text-[var(--ink-2)]">
        <span>Plate</span>
        <b className="font-mono text-[var(--ink)]">{truck.plate}</b>
      </div>
      <div className="flex w-full justify-between text-[11.5px] font-semibold text-[var(--ink-2)]">
        <span>Load</span>
        <b className="font-mono text-[var(--ink)]">
          {truck.usedPallets.toLocaleString()} / {(truck.maxPallets ?? 0).toLocaleString()} PLT
        </b>
      </div>
    </>
  );
}

function AlertGroup({
  title,
  items,
  empty,
  moreHref,
}: {
  title: string;
  items: { key: string; color: string; text: string; href: string }[];
  empty: string;
  moreHref: string;
}) {
  const shown = items.slice(0, 5);
  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-[11px] font-bold tracking-wider text-[var(--ink-mute)] uppercase">
        {title}
        <span className="rounded-full bg-[var(--surface-2)] px-[7px] py-[1px] text-[10.5px]">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <div className="text-[12.5px] text-[var(--ink-mute)]">{empty}</div>
      ) : (
        <ul className="flex flex-col gap-1">
          {shown.map((i) => (
            <li key={i.key}>
              <Link href={i.href} className="flex items-start gap-2 rounded-[8px] py-[3px] text-[12.5px] hover:bg-[var(--surface-2)]">
                <span className="mt-[6px] h-2 w-2 flex-none rounded-full" style={{ background: i.color }} />
                {i.text}
              </Link>
            </li>
          ))}
          {items.length > shown.length && (
            <li>
              <Link href={moreHref} className="text-[12px] font-bold text-[var(--accent)] hover:underline">
                +{items.length - shown.length} more →
              </Link>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

function StatIcon({ name }: { name: string }) {
  const props = {
    width: 19,
    height: 19,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "package":
      return (
        <svg {...props}>
          <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
          <path d="m3 8 9 5 9-5" />
          <path d="M12 13v8" />
          <path d="m7.5 5.5 9 5" />
        </svg>
      );
    case "clock":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "check":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12.5 2.5 2.5L16 9.5" />
        </svg>
      );
    case "truck":
      return (
        <svg {...props}>
          <path d="M2 6h11v10H2z" />
          <path d="M13 9h4l4 4v3h-8" />
          <circle cx="6.5" cy="17.5" r="1.8" />
          <circle cx="17" cy="17.5" r="1.8" />
        </svg>
      );
    default:
      return null;
  }
}
