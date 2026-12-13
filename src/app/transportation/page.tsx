import Link from "next/link";
import TopBar from "@/components/TopBar";
import { FilterChip, PrimaryLink } from "@/components/ui";
import StatusPill from "@/components/StatusPill";
import { db } from "@/lib/db";
import { TRUCK_STATUS, fmtDate } from "@/lib/format";

export const dynamic = "force-dynamic";

const CARRIER_STATUS_LABELS = {
  APPROVED: { label: "Approved", pill: "good" },
  PENDING: { label: "Pending", pill: "warning" },
  SUSPENDED: { label: "Suspended", pill: "critical" },
} as const;

type Tab = "fleet" | "carriers";

export default async function TransportationPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; status?: string }>;
}) {
  const { tab: tabRaw, status = "all" } = await searchParams;
  const tab: Tab = tabRaw === "carriers" ? "carriers" : "fleet";

  const [trucks, carriers] = await Promise.all([
    db.truck.findMany({
      where: status === "all" || tab !== "fleet" ? {} : { status: status as "ACTIVE" | "IDLE" | "MAINTENANCE" | "OFFLINE" },
      include: { driver: true },
      orderBy: { plate: "asc" },
    }),
    db.carrier.findMany({ orderBy: { name: "asc" } }),
  ]);

  const addButton =
    tab === "fleet" ? (
      <PrimaryLink href="/transportation/trucks/new">+ Add truck</PrimaryLink>
    ) : (
      <PrimaryLink href="/transportation/carriers/new">+ Add carrier</PrimaryLink>
    );

  return (
    <div className="pb-12">
      <TopBar title="Transportation" actions={addButton} />
      <main className="mx-auto max-w-[1520px] px-7 pt-4">

        {/* Tabs */}
        <div className="mb-4 inline-flex rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-1 shadow-[var(--shadow-sm)]">
          <TabLink href="/transportation?tab=fleet" active={tab === "fleet"} count={trucks.length}>
            My Fleet
          </TabLink>
          <TabLink href="/transportation?tab=carriers" active={tab === "carriers"} count={carriers.length}>
            Third-party Carriers
          </TabLink>
        </div>

        {tab === "fleet" ? (
          <FleetTab trucks={trucks} status={status} />
        ) : (
          <CarriersTab carriers={carriers} />
        )}
      </main>
    </div>
  );
}

function TabLink({ href, active, count, children }: { href: string; active: boolean; count: number; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-2 rounded-[9px] px-4 py-2 text-[13px] font-bold transition-colors ${
        active
          ? "bg-[var(--ink)] text-[var(--bg)]"
          : "text-[var(--ink-2)] hover:bg-[var(--surface-2)]"
      }`}
    >
      {children}
      <span
        className={`rounded-full px-[7px] py-[1px] text-[10.5px] font-bold ${
          active ? "bg-[var(--bg)]/15 text-[var(--bg)]" : "bg-[var(--surface-2)] text-[var(--ink-mute)]"
        }`}
      >
        {count}
      </span>
    </Link>
  );
}

// ---------- Fleet tab ----------

const FLEET_FILTERS = [
  { key: "all", label: "All" },
  { key: "ACTIVE", label: "Active" },
  { key: "IDLE", label: "Idle" },
  { key: "MAINTENANCE", label: "Maintenance" },
  { key: "OFFLINE", label: "Offline" },
] as const;

type TruckWithDriver = Awaited<ReturnType<typeof db.truck.findMany>>[number] & { driver?: { name: string } | null };

function FleetTab({ trucks, status }: { trucks: TruckWithDriver[]; status: string }) {
  return (
    <>
      <div className="mb-3.5 flex flex-wrap gap-2.5">
        {FLEET_FILTERS.map((f) => (
          <FilterChip key={f.key} href={`/transportation?tab=fleet&status=${f.key}`} active={status === f.key}>
            {f.label}
          </FilterChip>
        ))}
      </div>

      {trucks.length === 0 ? (
        <EmptyState icon="🚛" label="No trucks match this filter." />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3.5">
          {trucks.map((t) => {
            const capPct = t.capacityMaxLb ? Math.round((t.capacityUsedLb / t.capacityMaxLb) * 100) : 0;
            return (
              <div key={t.id} className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-[15px] shadow-[var(--shadow-sm)]">
                <div className="mb-[10px] flex items-start justify-between">
                  <div>
                    <div className="font-mono text-[14.5px] font-bold">{t.plate}</div>
                    <div className="text-[11.5px] text-[var(--ink-mute)]">{t.model}</div>
                  </div>
                  <StatusPill tone={TRUCK_STATUS[t.status].pill} label={TRUCK_STATUS[t.status].label} />
                </div>
                <div className="flex flex-col gap-[6px] text-[12px] text-[var(--ink-2)]">
                  <Row k="Driver" v={t.driver?.name ?? "—"} />
                  <Row k="Location" v={t.location ?? "—"} />
                  <Row k="Odometer" v={`${t.miles.toLocaleString()} mi`} />
                  <Row k="Last service" v={fmtDate(t.lastServiceAt)} />
                </div>
                <div className="mt-[11px] flex gap-[10px]">
                  <MiniGauge label="Fuel" pct={t.fuelPct} color={t.fuelPct < 25 ? "var(--critical)" : t.fuelPct < 50 ? "var(--warning)" : "var(--good)"} />
                  <MiniGauge label="Load" pct={capPct} color="var(--accent)" />
                </div>
                <div className="mt-[12px] flex justify-end border-t border-[var(--border)] pt-[10px]">
                  <Link href={`/trucks/${t.id}/edit`} className="text-[12px] font-bold text-[var(--accent)] hover:underline">
                    Edit
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

// ---------- Carriers tab ----------

type Carrier = Awaited<ReturnType<typeof db.carrier.findMany>>[number];

function CarriersTab({ carriers }: { carriers: Carrier[] }) {
  if (carriers.length === 0) {
    return (
      <div className="rounded-[18px] border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-wash)] text-[24px]">
          🏢
        </div>
        <h3 className="text-[15px] font-bold">No third-party carriers yet</h3>
        <p className="mt-1 text-[12.5px] text-[var(--ink-mute)]">
          Add partner carriers to dispatch shipments on their trucks.
        </p>
        <Link
          href="/transportation/carriers/new"
          className="mt-4 inline-flex items-center gap-[6px] rounded-full bg-[var(--accent-fill)] px-[18px] py-[10px] text-[12.5px] font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-fill-hover)]"
        >
          + Add carrier
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-3.5">
      {carriers.map((c) => {
        const status = CARRIER_STATUS_LABELS[c.status];
        const insuranceExpiring = c.insuranceExpiry && new Date(c.insuranceExpiry) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        return (
          <div key={c.id} className="flex flex-col rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-[18px] shadow-[var(--shadow-sm)]">
            <div className="mb-[10px] flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[15px] font-bold">{c.name}</div>
                {c.contactName && <div className="truncate text-[11.5px] text-[var(--ink-mute)]">{c.contactName}</div>}
              </div>
              <StatusPill tone={status.pill} label={status.label} />
            </div>

            <div className="flex flex-col gap-[6px] text-[12px] text-[var(--ink-2)]">
              {c.phone && <Row k="Phone" v={c.phone} />}
              {c.email && <Row k="Email" v={c.email} truncate />}
              {c.mcNumber && <Row k="MC #" v={c.mcNumber} />}
              {c.dotNumber && <Row k="DOT #" v={c.dotNumber} />}
              {c.equipmentType && <Row k="Equipment" v={c.equipmentType} />}
              {c.serviceArea && <Row k="Service area" v={c.serviceArea} />}
              {c.insuranceExpiry && (
                <Row
                  k="Insurance exp."
                  v={fmtDate(c.insuranceExpiry)}
                  highlight={insuranceExpiring ? "var(--warning)" : undefined}
                />
              )}
            </div>

            {/* Rating */}
            <div className="mt-3 flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  className="text-[14px]"
                  style={{ color: i < c.rating ? "var(--warning)" : "var(--border-strong)" }}
                >
                  ★
                </span>
              ))}
              <span className="ml-1 text-[11px] text-[var(--ink-mute)]">({c.rating}/5)</span>
            </div>

            <div className="mt-[12px] flex justify-end border-t border-[var(--border)] pt-[10px]">
              <Link href={`/transportation/carriers/${c.id}/edit`} className="text-[12px] font-bold text-[var(--accent)] hover:underline">
                Edit
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------- shared ----------

function Row({ k, v, truncate, highlight }: { k: string; v: string; truncate?: boolean; highlight?: string }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="flex-none">{k}</span>
      <b
        className={`font-mono text-[11.5px] font-bold text-[var(--ink)] ${truncate ? "truncate" : ""}`}
        style={highlight ? { color: highlight } : undefined}
      >
        {v}
      </b>
    </div>
  );
}

function MiniGauge({ label, pct, color }: { label: string; pct: number; color: string }) {
  return (
    <div className="flex-1">
      <div className="mb-[3px] flex justify-between text-[10px] font-bold text-[var(--ink-mute)]">
        <span>{label}</span>
        <span>{pct}%</span>
      </div>
      <div className="h-[6px] overflow-hidden rounded-full bg-[var(--surface-2)]">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

function EmptyState({ icon, label }: { icon: string; label: string }) {
  return (
    <div className="rounded-[18px] border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center">
      <div className="mb-2 text-3xl opacity-50">{icon}</div>
      <p className="text-[13px] text-[var(--ink-mute)]">{label}</p>
    </div>
  );
}
