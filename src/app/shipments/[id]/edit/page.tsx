import { notFound } from "next/navigation";
import TopBar from "@/components/TopBar";
import { GhostLink, Panel } from "@/components/ui";
import { Field, FieldStyles, SubmitButton, toDateTimeInput } from "@/components/form";
import DeleteSection from "@/components/DeleteSection";
import LocationPicker from "@/components/LocationPicker";
import TransportSelector from "../../new/TransportSelector";
import { db } from "@/lib/db";
import { SHIPMENT_STATUS } from "@/lib/format";
import { deleteShipment, updateShipment } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function EditShipmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [shipment, customers, trucks, carriers] = await Promise.all([
    db.shipment.findUnique({ where: { id } }),
    db.customer.findMany({ orderBy: { name: "asc" } }),
    db.truck.findMany({ include: { driver: true }, orderBy: { plate: "asc" } }),
    db.carrier.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!shipment) notFound();

  const truckOptions = trucks.map((t) => ({
    id: t.id,
    label: `${t.plate} — ${t.model}${t.driver ? ` · ${t.driver.name}` : ""}`,
  }));
  const carrierOptions = carriers.map((c) => ({
    id: c.id,
    label: c.name + (c.equipmentType ? ` · ${c.equipmentType}` : ""),
  }));

  const transportDefault = shipment.truckId
    ? `truck:${shipment.truckId}`
    : shipment.carrierId
      ? `carrier:${shipment.carrierId}`
      : "";

  return (
    <div className="pb-12">
      <TopBar eyebrow="Shipments" title={`Edit ${shipment.code}`} actions={<GhostLink href={`/shipments/${id}`}>Cancel</GhostLink>} />
      <main className="mx-auto flex max-w-[560px] flex-col gap-4 px-7 pt-4">
        <Panel>
          <form action={updateShipment.bind(null, id)} className="flex flex-col gap-3 p-[20px]">
            <Field label="Customer">
              <select name="customerId" required defaultValue={shipment.customerId} className="field">
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>

            <div className="grid grid-cols-2 gap-[10px]">
              <LocationPicker
                name="origin"
                label="Origin"
                defaultCountry={shipment.originCountry ?? ""}
                defaultCity={shipment.originCity ?? ""}
                defaultZip={shipment.originZip ?? ""}
                legacyText={shipment.originCity ? undefined : shipment.origin}
              />
              <LocationPicker
                name="destination"
                label="Destination"
                defaultCountry={shipment.destinationCountry ?? ""}
                defaultCity={shipment.destinationCity ?? ""}
                defaultZip={shipment.destinationZip ?? ""}
                legacyText={shipment.destinationCity ? undefined : shipment.destination}
              />
            </div>

            <TransportSelector
              trucks={truckOptions}
              carriers={carrierOptions}
              defaultValue={transportDefault}
              defaultExternalDriver={shipment.externalDriver ?? ""}
            />

            <Field label="Status">
              <select name="status" defaultValue={shipment.status} className="field">
                {Object.entries(SHIPMENT_STATUS).map(([value, { label }]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>

            <div className="grid grid-cols-2 gap-[10px]">
              <Field label="Pickup">
                <input name="pickupAt" type="datetime-local" required defaultValue={toDateTimeInput(shipment.pickupAt)} className="field" />
              </Field>
              <Field label="ETA">
                <input name="etaAt" type="datetime-local" defaultValue={toDateTimeInput(shipment.etaAt)} className="field" />
              </Field>
            </div>

            <Field label="Price (USD)">
              <input
                name="price"
                type="number"
                min="0"
                step="0.01"
                defaultValue={shipment.priceCents ? (shipment.priceCents / 100).toFixed(2) : ""}
                placeholder="0.00"
                className="field"
              />
            </Field>

            <Field label="Special instructions / notes">
              <textarea
                name="notes"
                rows={4}
                defaultValue={shipment.notes ?? ""}
                placeholder="e.g. Fragile cargo · Call customer before arrival"
                className="field resize-none leading-relaxed"
                style={{ fontFamily: "inherit" }}
              />
            </Field>

            <SubmitButton>Save changes</SubmitButton>
          </form>
          <FieldStyles />
        </Panel>

        <DeleteSection
          title="Delete shipment"
          description="Permanently remove this shipment and its timeline."
          confirmText={`Delete shipment ${shipment.code}? This cannot be undone.`}
          action={deleteShipment.bind(null, id)}
        />
      </main>
    </div>
  );
}
