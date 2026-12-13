import { notFound } from "next/navigation";
import TopBar from "@/components/TopBar";
import { GhostLink, Panel } from "@/components/ui";
import { Field, FieldStyles, SubmitButton, toDateInput } from "@/components/form";
import DeleteSection from "@/components/DeleteSection";
import { db } from "@/lib/db";
import { TRUCK_STATUS } from "@/lib/format";
import { deleteTruck, updateTruck } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function EditTruckPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [truck, employees] = await Promise.all([
    db.truck.findUnique({ where: { id }, include: { _count: { select: { shipments: true } } } }),
    db.employee.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!truck) notFound();

  const shipmentCount = truck._count.shipments;

  return (
    <div className="pb-12">
      <TopBar eyebrow="Trucks" title={`Edit ${truck.plate}`} actions={<GhostLink href="/trucks">Cancel</GhostLink>} />
      <main className="mx-auto flex max-w-[560px] flex-col gap-4 px-7 pt-4">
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
            <div className="grid grid-cols-3 gap-[10px]">
              <Field label="Odometer (mi)">
                <input name="miles" type="number" min={0} defaultValue={truck.miles} className="field" />
              </Field>
              <Field label="Fuel (%)">
                <input name="fuelPct" type="number" min={0} max={100} defaultValue={truck.fuelPct} className="field" />
              </Field>
              <Field label="Capacity (lb)">
                <input name="capacityMaxLb" type="number" min={0} defaultValue={truck.capacityMaxLb} className="field" />
              </Field>
            </div>
            <Field label="Last service">
              <input name="lastServiceAt" type="date" defaultValue={toDateInput(truck.lastServiceAt)} className="field" />
            </Field>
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
