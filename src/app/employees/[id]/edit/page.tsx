import { notFound } from "next/navigation";
import TopBar from "@/components/TopBar";
import { GhostLink, Panel } from "@/components/ui";
import { Field, FieldStyles, SubmitButton, toDateInput } from "@/components/form";
import DeleteSection from "@/components/DeleteSection";
import DocumentRow from "@/components/DocumentRow";
import { DriverOnly } from "@/components/ConditionalFields";
import { getThresholds, severityOf } from "@/lib/alerts";
import { EMPLOYEE_DOCS } from "@/lib/documents";
import { db } from "@/lib/db";
import { EMPLOYEE_STATUS } from "@/lib/format";
import { deleteEmployee, updateEmployee } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function EditEmployeePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const employee = await db.employee.findUnique({ where: { id }, include: {
      trucks: true,
      documents: { include: { attachments: { select: { id: true, name: true, uploadedAt: true } } } },
    },
  });
  if (!employee) notFound();
  const thresholds = await getThresholds();
  const row = (d: (typeof EMPLOYEE_DOCS)[number]) => {
    const doc = employee.documents.find((x) => x.type === d.type);
    return (
      <DocumentRow
        key={d.type}
        type={d.type}
        label={d.label}
        hint={d.hint}
        expiryDate={doc?.expiryDate ?? null}
        severity={severityOf(doc?.expiryDate, thresholds)}
        attachments={doc?.attachments ?? []}
      />
    );
  };

  const plates = employee.trucks.map((t) => t.plate).join(", ");

  return (
    <div className="pb-12">
      <TopBar eyebrow="Employees" title={employee.name} actions={<GhostLink href="/employees">Cancel</GhostLink>} />
      <main className="mx-auto flex max-w-[680px] flex-col gap-4 px-7 pt-4">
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
            <Field label="Date of birth">
              <input name="birthDate" type="date" defaultValue={toDateInput(employee.birthDate)} className="field" />
            </Field>
            <Field label="Status">
              <select name="status" defaultValue={employee.status} className="field">
                {Object.entries(EMPLOYEE_STATUS).map(([value, { label }]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <div className="mt-2 flex flex-col gap-[10px] border-t border-[var(--border)] pt-4">
              <h2 className="text-[13px] font-extrabold">Documents</h2>
              <DriverOnly defaultRole={employee.role}>{EMPLOYEE_DOCS.filter((d) => d.driverOnly).map(row)}</DriverOnly>
              {EMPLOYEE_DOCS.filter((d) => !d.driverOnly).map(row)}
            </div>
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
