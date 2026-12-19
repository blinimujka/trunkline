import Link from "next/link";
import { notFound } from "next/navigation";
import TopBar from "@/components/TopBar";
import { GhostLink, Panel, PrimaryLink } from "@/components/ui";
import StatusPill from "@/components/StatusPill";
import DocumentsPanel from "./DocumentsPanel";
import CommentsPanel from "./CommentsPanel";
import LoadsPanel from "./LoadsPanel";
import { db } from "@/lib/db";
import { SHIPMENT_STATUS, fmtDateTime, fmtMoney } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ShipmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [shipment, documents, comments, loads, trucks] = await Promise.all([
    db.shipment.findUnique({
      where: { id },
      include: { customer: true, truck: { include: { driver: true } }, carrier: true, contract: true, events: { orderBy: { sortOrder: "asc" } } },
    }),
    db.shipmentDocument.findMany({
      where: { shipmentId: id },
      select: { id: true, name: true, mimeType: true, sizeBytes: true, uploadedAt: true },
      orderBy: { uploadedAt: "desc" },
    }),
    db.shipmentComment.findMany({
      where: { shipmentId: id },
      orderBy: { createdAt: "asc" },
    }),
    db.load.findMany({ where: { shipmentId: id }, orderBy: { createdAt: "asc" } }),
    db.truck.findMany({ where: { status: { not: "OFFLINE" } }, orderBy: { plate: "asc" } }),
  ]);

  if (!shipment) notFound();

  return (
    <div className="pb-12">
      <TopBar
        title={shipment.code}
        actions={
          <>
            <GhostLink href="/shipments">Back to shipments</GhostLink>
            <PrimaryLink href={`/shipments/${shipment.id}/edit`}>Edit</PrimaryLink>
          </>
        }
      />
      <main className="mx-auto max-w-[1100px] px-7 pt-4 flex flex-col gap-3.5">

        {/* ── Info panel ─────────────────────────────────────── */}
        <Panel>
          <div className="p-[18px]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-[12.5px] text-[var(--ink-mute)]">{shipment.code}</div>
                <h2 className="mt-[2px] text-[18px] font-bold">{shipment.customer.name}</h2>
              </div>
              <div className="flex items-center gap-3">
                {shipment.priceCents > 0 && (
                  <span className="rounded-[9px] bg-[var(--surface-2)] px-[10px] py-[5px] text-[13px] font-bold tabular-nums text-[var(--ink)]">
                    {fmtMoney(shipment.priceCents)}
                  </span>
                )}
                <StatusPill tone={SHIPMENT_STATUS[shipment.status].pill} label={SHIPMENT_STATUS[shipment.status].label} />
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-x-[14px] gap-y-[10px] sm:grid-cols-4">
              <Field k="Origin" v={shipment.origin} />
              <Field k="Destination" v={shipment.destination} />
              <Field
                k={shipment.carrier ? "Carrier" : "Truck"}
                v={shipment.truck?.plate ?? shipment.carrier?.name ?? "Unassigned"}
                mono={!shipment.carrier}
              />
              <Field
                k="Driver"
                v={shipment.truck?.driver?.name ?? shipment.externalDriver ?? "—"}
              />
              <Field k="Pickup" v={fmtDateTime(shipment.pickupAt)} />
              <Field k="ETA" v={shipment.status === "DELIVERED" ? "Delivered" : fmtDateTime(shipment.etaAt)} />
              {shipment.contract && <Field k="Lane" v={shipment.contract.lane} />}
              {shipment.contract && <Field k="Rate" v={shipment.contract.rate} mono />}
            </div>
          </div>
        </Panel>

        {/* ── Notes / special instructions ───────────────────── */}
        {shipment.notes && (
          <Panel>
            <div className="p-[18px]">
              <div className="mb-[8px] flex items-center gap-2">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 9v2m0 4h.01" />
                  <circle cx="12" cy="12" r="10" />
                </svg>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-mute)]">
                  Special instructions
                </h3>
              </div>
              <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-[var(--ink)]">
                {shipment.notes}
              </p>
            </div>
          </Panel>
        )}

        {/* ── Timeline + Comments (side by side) ─────────────── */}
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[1fr_1.1fr]">

          {/* Timeline */}
          <Panel>
            <div className="p-[18px]">
              <h3 className="mb-[14px] text-[11px] font-bold uppercase tracking-wider text-[var(--ink-mute)]">Timeline</h3>
              <div className="flex flex-col">
                {shipment.events.map((e, i) => {
                  const isNow = !e.done && (i === 0 || shipment.events[i - 1].done);
                  return (
                    <div key={e.id} className="flex gap-3">
                      <div className="flex flex-none flex-col items-center">
                        <span
                          className="h-[11px] w-[11px] rounded-full border-2 border-[var(--surface)]"
                          style={{
                            background: e.done ? "var(--good)" : isNow ? "var(--accent)" : "var(--border-strong)",
                            boxShadow: e.done
                              ? "0 0 0 2px var(--good)"
                              : isNow
                                ? "0 0 0 3px var(--accent-wash)"
                                : "0 0 0 2px var(--border-strong)",
                          }}
                        />
                        {i < shipment.events.length - 1 && (
                          <span className="mt-0 min-h-[22px] w-[2px] flex-1 bg-[var(--border)]" />
                        )}
                      </div>
                      <div className="pb-[18px]">
                        <div className="text-[13px] font-bold">{e.label}</div>
                        <div className="mt-[1px] text-[11px] text-[var(--ink-mute)]">
                          {e.occurredAt ? fmtDateTime(e.occurredAt) : "Pending"}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Panel>

          {/* Comments */}
          <CommentsPanel shipmentId={id} initialComments={comments} />
        </div>

        {/* ── Loads (capacity warnings are per shipment) ───────── */}
        <LoadsPanel
          shipmentId={id}
          loads={loads.map((l) => ({ id: l.id, truckId: l.truckId, description: l.description, unit: l.unit, quantity: l.quantity, weightKg: l.weightKg, volumeM3: l.volumeM3 }))}
          trucks={trucks.map((t) => ({ id: t.id, plate: t.plate, maxPallets: t.maxPallets, maxWeightKg: t.maxWeightKg, maxVolumeM3: t.maxVolumeM3 }))}
          defaultTruckId={shipment.truckId}
        />

        {/* ── Documents ──────────────────────────────────────── */}
        <DocumentsPanel shipmentId={id} initialDocs={documents} />

        {/* Customer link */}
        <div>
          <Link
            href={`/shipments?customer=${shipment.customerId}`}
            className="text-[12.5px] font-bold text-[var(--accent)] underline underline-offset-2"
          >
            All shipments for {shipment.customer.name} →
          </Link>
        </div>
      </main>
    </div>
  );
}

function Field({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div>
      <div className="text-[11.5px] text-[var(--ink-mute)]">{k}</div>
      <div className={`mt-[1px] text-[13px] font-bold ${mono ? "font-mono" : ""}`}>{v}</div>
    </div>
  );
}
