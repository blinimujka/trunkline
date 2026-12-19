import { notFound } from "next/navigation";
import TopBar from "@/components/TopBar";
import { GhostLink, Panel } from "@/components/ui";
import { Field, FieldStyles, SubmitButton, toDateInput } from "@/components/form";
import DeleteSection from "@/components/DeleteSection";
import DocumentRow from "@/components/DocumentRow";
import { RefrigeratedToggle } from "@/components/ConditionalFields";
import { getThresholds, severityOf } from "@/lib/alerts";
import { VEHICLE_DOCS } from "@/lib/documents";
import { db } from "@/lib/db";
import { TRUCK_STATUS } from "@/lib/format";
import { deleteTruck, updateTruck } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function EditTruckPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [truck, employees] = await Promise.all([
    db.truck.findUnique({
      where: { id },
      include: {
        _count: { select: { shipments: true } },
        // never load the file bytes here, only what the row needs
        documents: { include: { attachments: { select: { id: true, name: true, uploadedAt: true } } } },
      },
    }),
    db.employee.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!truck) notFound();
  const thresholds = await getThresholds();
  const docOf = (type: string) => truck.documents.find((d) => d.type === type);
  const alertCount = truck.documents.filter((d) => severityOf(d.expiryDate, thresholds) !== null).length;

  const shipmentCount = truck._count.shipments;

  return (
    <div className="pb-12">
      <TopBar eyebrow="Trucks" title={`Edit ${truck.plate}`} actions={<GhostLink href="/trucks">Cancel</GhostLink>} />
      <main className="mx-auto flex max-w-[760px] flex-col gap-4 px-7 pt-4">
        <Panel>
          <form action={updateTruck.bind(null, id)} className="flex flex-col gap-3 p-[20px]">
            <div className="grid grid-cols-2 gap-[10px]">
              <Field label="Plate">
                <input name="plate" required defaultValue={truck.plate} className="field font-mono" />
              </Field>
              <Field label="Model">
                <input name="model" required defaultValue={truck.model} className="field" />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-[10px]">
              <Field label="Status">
                <select name="status" defaultValue={truck.status} className="field">
                  {Object.entries(TRUCK_STATUS).map(([value, { label }]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Driver">
                <select name="driverId" defaultValue={truck.driverId ?? ""} className="field">
                  <option value="">Unassigned</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} — {e.role}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Location">
              <input name="location" defaultValue={truck.location ?? ""} placeholder="Denver, CO" className="field" />
            </Field>
            <div className="grid grid-cols-2 gap-[10px]">
              <Field label="Odometer (mi)">
                <input name="miles" type="number" min={0} defaultValue={truck.miles} className="field" />
              </Field>
              <Field label="Capacity (lb)">
                <input name="capacityMaxLb" type="number" min={0} defaultValue={truck.capacityMaxLb} className="field" />
              </Field>
            </div>
            <div className="grid grid-cols-3 gap-[10px]">
              <Field label="Max pallets (PLT)">
                <input name="maxPallets" type="number" min={0} placeholder="e.g. 32" defaultValue={truck.maxPallets ?? ""} className="field" />
              </Field>
              <Field label="Max weight (kg)">
                <input name="maxWeightKg" type="number" min={0} placeholder="e.g. 24000" defaultValue={truck.maxWeightKg ?? ""} className="field" />
              </Field>
              <Field label="Max volume (m³)">
                <input name="maxVolumeM3" type="number" min={0} step="0.1" defaultValue={truck.maxVolumeM3 ?? ""} className="field" />
              </Field>
            </div>
            <Field label="Last service">
              <input name="lastServiceAt" type="date" defaultValue={toDateInput(truck.lastServiceAt)} className="field" />
            </Field>

            {/* Collapsed by default; inputs inside a closed <details> are still submitted with the form. */}
            <details className="group mt-2 border-t border-[var(--border)] pt-3">
              <summary className="flex cursor-pointer list-none items-center gap-2 text-[13px] font-extrabold">
                <span className="inline-block text-[11px] text-[var(--ink-mute)] transition-transform group-open:rotate-90">▶</span>
                Compliance documents
                <span className="rounded-full bg-[var(--surface-2)] px-[8px] py-[1px] text-[10.5px] font-bold text-[var(--ink-mute)]">
                  {truck.documents.length} entered
                </span>
                {alertCount > 0 && (
                  <span className="rounded-full bg-[var(--serious-wash)] px-[8px] py-[1px] text-[10.5px] font-bold text-[var(--serious)]">
                    {alertCount} need attention
                  </span>
                )}
              </summary>
              <div className="mt-3 flex flex-col gap-[10px]">
              <p className="-mt-1 text-[11.5px] text-[var(--ink-mute)]">
                Enter the expiry / due date of each document and optionally attach a PDF, JPG or PNG (max 10 MB). Leave a date empty if it doesn&apos;t apply.
              </p>
              {VEHICLE_DOCS.filter((d) => !d.refrigeratedOnly).map((d) => {
                const doc = docOf(d.type);
                return (
                  <DocumentRow
                    key={d.type}
                    type={d.type}
                    label={d.label}
                    expiryDate={doc?.expiryDate ?? null}
                    severity={severityOf(doc?.expiryDate, thresholds)}
                    documentNumber={doc?.documentNumber}
                    showNumber
                    attachments={doc?.attachments ?? []}
                  />
                );
              })}
              <RefrigeratedToggle defaultChecked={truck.refrigerated}>
                {VEHICLE_DOCS.filter((d) => d.refrigeratedOnly).map((d) => {
                  const doc = docOf(d.type);
                  return (
                    <DocumentRow
                      key={d.type}
                      type={d.type}
                      label={d.label}
                      expiryDate={doc?.expiryDate ?? null}
                      severity={severityOf(doc?.expiryDate, thresholds)}
                      documentNumber={doc?.documentNumber}
                      showNumber
                      attachments={doc?.attachments ?? []}
                    />
                  );
                })}
              </RefrigeratedToggle>
              </div>
            </details>
            <SubmitButton>Save changes</SubmitButton>
          </form>
          <FieldStyles />
        </Panel>

        <DeleteSection
          title="Delete truck"
          description={
            shipmentCount > 0
              ? `${shipmentCount} shipment(s) use this truck; they will be kept and marked Unassigned.`
              : "Permanently remove this truck and its GPS history."
          }
          confirmText={`Delete truck ${truck.plate}? This cannot be undone.`}
          action={deleteTruck.bind(null, id)}
        />
      </main>
    </div>
  );
}
