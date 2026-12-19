import { Suspense } from "react";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import { PrimaryLink, TableWrap, Th, Td } from "@/components/ui";
import StatusPill from "@/components/StatusPill";
import ShipmentsFilters from "./ShipmentsFilters";
import { db } from "@/lib/db";
import { SHIPMENT_STATUS, fmtDateTime, fmtMoney } from "@/lib/format";

export default async function ShipmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; customer?: string; origin?: string; destination?: string }>;
}) {
  const { status = "all", customer = "", origin = "", destination = "" } = await searchParams;

  const activeStatuses: ("TRANSIT" | "RISK" | "DELAYED")[] = ["TRANSIT", "RISK", "DELAYED"];

  const statusWhere =
    status === "all"
      ? {}
      : status === "active"
        ? { status: { in: activeStatuses } }
        : status === "current"
          ? { status: { notIn: ["DELIVERED", "CANCELLED"] as ("DELIVERED" | "CANCELLED")[] } }
          : { status: status as "SCHEDULED" | "TRANSIT" | "RISK" | "DELAYED" | "DELIVERED" | "CANCELLED" };

  const where = {
    ...statusWhere,
    ...(customer ? { customerId: customer } : {}),
    ...(origin.trim() ? { origin: { contains: origin.trim() } } : {}),
    ...(destination.trim() ? { destination: { contains: destination.trim() } } : {}),
  };

  const [shipments, customers] = await Promise.all([
    db.shipment.findMany({
      where,
      include: { customer: true, truck: { include: { driver: true } }, carrier: true },
      orderBy: { createdAt: "desc" },
    }),
    db.customer.findMany({ orderBy: { name: "asc" } }),
  ]);

  const hasFilter = !!(customer || origin.trim() || destination.trim());

  return (
    <div className="pb-12">
      <TopBar title="Shipments" actions={<PrimaryLink href="/shipments/new">+ Add shipment</PrimaryLink>} />
      <main className="mx-auto max-w-[1520px] px-7 pt-4">

        {/* Client-side live filters (Suspense required for useSearchParams) */}
        <Suspense fallback={<FilterSkeleton />}>
          <ShipmentsFilters customers={customers} />
        </Suspense>

        {/* Result count */}
        <p className="mb-2.5 text-[12.5px] text-[var(--ink-mute)]">
          <span className="font-bold text-[var(--ink)]">{shipments.length}</span>{" "}
          {shipments.length === 1 ? "shipment" : "shipments"}
          {hasFilter ? " match your filters" : ""}
        </p>

        <TableWrap>
          <thead>
            <tr>
              <Th>ID</Th>
              <Th>Customer</Th>
              <Th>Lane</Th>
              <Th>Truck</Th>
              <Th>Driver</Th>
              <Th>Status</Th>
              <Th>Price</Th>
              <Th>ETA / delivered</Th>
            </tr>
          </thead>
          <tbody>
            {shipments.map((s) => (
              <tr key={s.id} className="cursor-pointer hover:bg-[var(--surface-2)]">
                <Td className="font-mono text-[12px] text-[var(--ink-2)]">
                  <Link href={`/shipments/${s.id}`} className="block">
                    {s.code}
                  </Link>
                </Td>
                <Td className="font-bold">
                  <Link href={`/shipments/${s.id}`} className="block">
                    {s.customer.name}
                  </Link>
                </Td>
                <Td>
                  <Link href={`/shipments/${s.id}`} className="block">
                    {s.origin} <span className="text-[var(--ink-mute)]">→</span> {s.destination}
                  </Link>
                </Td>
                <Td className="font-mono text-[12px]">
                  <Link href={`/shipments/${s.id}`} className="block">
                    {s.truck?.plate ?? (s.carrier ? <span className="rounded-full bg-[var(--accent-wash)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent)]">3rd-party</span> : "—")}
                  </Link>
                </Td>
                <Td>
                  <Link href={`/shipments/${s.id}`} className="block">
                    {s.truck?.driver?.name ?? s.externalDriver ?? s.carrier?.name ?? "—"}
                  </Link>
                </Td>
                <Td>
                  <Link href={`/shipments/${s.id}`} className="block">
                    <StatusPill tone={SHIPMENT_STATUS[s.status].pill} label={SHIPMENT_STATUS[s.status].label} />
                  </Link>
                </Td>
                <Td className="font-semibold tabular-nums text-[var(--ink)]">
                  <Link href={`/shipments/${s.id}`} className="block">
                    {fmtMoney(s.priceCents)}
                  </Link>
                </Td>
                <Td className="text-[var(--ink-mute)]">
                  <Link href={`/shipments/${s.id}`} className="block">
                    {s.status === "DELIVERED" ? "Delivered" : s.status === "CANCELLED" ? "—" : fmtDateTime(s.etaAt)}
                  </Link>
                </Td>
              </tr>
            ))}
            {shipments.length === 0 && (
              <tr>
                <Td colSpan={8} className="py-8 text-center text-[var(--ink-mute)]">
                  No shipments match your filters.{" "}
                  <Link href="/shipments" className="text-[var(--accent)] underline">
                    Clear all
                  </Link>
                </Td>
              </tr>
            )}
          </tbody>
        </TableWrap>
      </main>
    </div>
  );
}

function FilterSkeleton() {
  return (
    <div className="mb-4 animate-pulse space-y-3">
      <div className="flex gap-2.5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-8 w-20 rounded-full bg-[var(--surface-2)]" />
        ))}
      </div>
      <div className="h-[66px] rounded-[14px] bg-[var(--surface-2)]" />
    </div>
  );
}
