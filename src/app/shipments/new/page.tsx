import TopBar from "@/components/TopBar";
import { GhostLink, Panel } from "@/components/ui";
import LocationPicker from "@/components/LocationPicker";
import NewShipmentTransport from "./NewShipmentTransport";
import { db } from "@/lib/db";
import { createShipment } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function NewShipmentPage() {
  const [customers, trucks, carriers] = await Promise.all([
    db.customer.findMany({ orderBy: { name: "asc" } }),
    db.truck.findMany({ where: { status: { in: ["ACTIVE", "IDLE"] } }, include: { driver: true }, orderBy: { plate: "asc" } }),
    db.carrier.findMany({ where: { status: "APPROVED" }, orderBy: { name: "asc" } }),
  ]);

  const truckOptions = trucks.map((t) => ({
    id: t.id,
    label: `${t.plate} — ${t.model}${t.driver ? ` · ${t.driver.name}` : ""}`,
    maxPallets: t.maxPallets,
    maxWeightKg: t.maxWeightKg,
    maxVolumeM3: t.maxVolumeM3,
  }));
  const carrierOptions = carriers.map((c) => ({ id: c.id, label: c.name + (c.equipmentType ? ` · ${c.equipmentType}` : "") }));

  return (
    <div className="pb-12">
      <TopBar title="New shipment" actions={<GhostLink href="/shipments">Cancel</GhostLink>} />
      <main className="mx-auto max-w-[560px] px-7 pt-4">
        <Panel>
          <form action={createShipment} className="flex flex-col gap-3 p-[20px]">
            <Field label="Customer">
              <select name="customerId" required className="field">
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>

            <div className="grid grid-cols-2 gap-[10px]">
              <LocationPicker name="origin" label="Origin" />
              <LocationPicker name="destination" label="Destination" />
            </div>

            <NewShipmentTransport trucks={truckOptions} carriers={carrierOptions} />

            <div className="grid grid-cols-2 gap-[10px]">
              <Field label="Pickup date &amp; time">
                <input name="pickupAt" type="datetime-local" required className="field" />
              </Field>
              <Field label="Estimated arrival (ETA)">
                <input name="etaAt" type="datetime-local" className="field" />
              </Field>
            </div>

            <Field label="Price (USD)">
              <input name="price" type="number" min="0" step="0.01" placeholder="0.00" className="field" />
            </Field>

            <Field label="Special instructions / notes">
              <textarea
                name="notes"
                rows={4}
                placeholder="e.g. Fragile cargo — handle with care · Call customer 30 min before arrival · Dock 4, keycode 1234"
                className="field resize-none leading-relaxed"
              />
            </Field>

            <div className="mt-1 flex justify-end gap-2">
              <button
                type="submit"
                className="rounded-full bg-[var(--accent-fill)] px-[18px] py-[10px] text-[12.5px] font-bold text-white hover:bg-[var(--accent-fill-hover)]"
              >
                Create shipment
              </button>
            </div>
          </form>
        </Panel>
      </main>
      <style>{`.field{width:100%;padding:9px 11px;border-radius:10px;border:1px solid var(--border);background:var(--surface-2);color:var(--ink);font-size:13px;font-family:inherit;}`}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-[5px] block text-[11.5px] font-bold text-[var(--ink-2)]">{label}</span>
      {children}
    </label>
  );
}
