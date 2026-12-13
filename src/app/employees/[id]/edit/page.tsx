import { notFound } from "next/navigation";
import TopBar from "@/components/TopBar";
import { GhostLink, Panel } from "@/components/ui";
import { Field, FieldStyles, SubmitButton } from "@/components/form";
import DeleteSection from "@/components/DeleteSection";
import { db } from "@/lib/db";
import { EMPLOYEE_STATUS } from "@/lib/format";
import { deleteEmployee, updateEmployee } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function EditEmployeePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const employee = await db.employee.findUnique({ where: { id }, include: { trucks: true } });
  if (!employee) notFound();

  const plates = employee.trucks.map((t) => t.plate).join(", ");

  return (
    <div className="pb-12">
      <TopBar eyebrow="Employees" title={employee.name} actions={<GhostLink href="/employees">Cancel</GhostLink>} />
      <main className="mx-auto flex max-w-[520px] flex-col gap-4 px-7 pt-4">
        <Panel>
          <form action={updateEmployee.bind(null, id)} className="flex flex-col gap-3 p-[20px]">
            <div className="grid grid-cols-2 gap-[10px]">
              <Field label="Name">
                <input name="name" required defaultValue={employee.name} className="field" />
              </Field>
              <Field label="Role">
                <input name="role" required defaultValue={employee.role} list="roles" className="field" />
                <datalist id="roles">
                  <option value="Driver" />
                  <option value="Dispatcher" />
                  <option value="Mechanic" />
                </datalist>
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-[10px]">
              <Field label="Phone">
                <input name="phone" type="tel" defaultValue={employee.phone ?? ""} className="field" />
              </Field>
              <Field label="Email">
                <input name="email" type="email" defaultValue={employee.email ?? ""} className="field" />
              </Field>
            </div>
            <Field label="Status">
              <select name="status" defaultValue={employee.status} className="field">
                {Object.entries(EMPLOYEE_STATUS).map(([value, { label }]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <SubmitButton>Save changes</SubmitButton>
          </form>
          <FieldStyles />
        </Panel>

        <DeleteSection
          title="Delete employee"
          description={
            plates
              ? `Currently drives ${plates}; the truck(s) will be marked Unassigned.`
              : "Permanently remove this employee."
          }
          confirmText={`Delete ${employee.name}? This cannot be undone.`}
          action={deleteEmployee.bind(null, id)}
        />
      </main>
    </div>
  );
}
