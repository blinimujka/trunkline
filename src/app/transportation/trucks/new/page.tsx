import TopBar from "@/components/TopBar";
import { GhostLink, Panel } from "@/components/ui";
import { Field, FieldStyles, SubmitButton } from "@/components/form";
import { db } from "@/lib/db";
import { TRUCK_STATUS } from "@/lib/format";
import { createTruck } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function NewTruckPage() {
  const employees = await db.employee.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="pb-12">
      <TopBar eyebrow="Transportation" title="Add truck" actions={<GhostLink href="/transportation?tab=fleet">Cancel</GhostLink>} />
      <main className="mx-auto flex max-w-[560px] flex-col gap-4 px-7 pt-4">
        <Panel>
          <form action={createTruck} className="flex flex-col gap-3 p-[20px]">
            <div className="grid grid-cols-2 gap-[10px]">
              <Field label="Plate">
                <input name="plate" required className="field font-mono" />
              </Field>
              <Field label="Model">
                <input name="model" required className="field" />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-[10px]">
              <Field label="Status">
                <select name="status" defaultValue="IDLE" className="field">
                  {Object.entries(TRUCK_STATUS).map(([value, { label }]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Driver">
                <select name="driverId" defaultValue="" className="field">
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
              <input name="location" placeholder="Denver, CO" className="field" />
            </Field>
            <div className="grid grid-cols-2 gap-[10px]">
              <Field label="Odometer (mi)">
                <input name="miles" type="number" min={0} defaultValue={0} className="field" />
              </Field>
              <Field label="Capacity (lb)">
                <input name="capacityMaxLb" type="number" min={0} defaultValue={8000} className="field" />
              </Field>
            </div>
            <div className="grid grid-cols-3 gap-[10px]">
              <Field label="Max pallets (PLT)">
                <input name="maxPallets" type="number" min={0} placeholder="e.g. 32" className="field" />
              </Field>
              <Field label="Max weight (kg)">
                <input name="maxWeightKg" type="number" min={0} placeholder="e.g. 24000" className="field" />
              </Field>
              <Field label="Max volume (m³)">
                <input name="maxVolumeM3" type="number" min={0} step="0.1" className="field" />
              </Field>
            </div>
            <label className="flex items-center gap-2 text-[12.5px] font-bold text-[var(--ink-2)]">
              <input type="checkbox" name="refrigerated" />
              Refrigerated truck
            </label>
            <p className="text-[11.5px] text-[var(--ink-mute)]">After saving you can add the compliance documents (insurance, inspection, ATP/FRC…) on the truck&apos;s edit page.</p>
            <SubmitButton>Add truck</SubmitButton>
          </form>
          <FieldStyles />
        </Panel>
      </main>
    </div>
  );
}
