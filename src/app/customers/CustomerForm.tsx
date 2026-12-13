import type { Customer } from "@prisma/client";
import { Panel } from "@/components/ui";
import { Field, FieldStyles, SubmitButton, toDateInput } from "@/components/form";
import { CUSTOMER_STATUS } from "@/lib/format";

export default function CustomerForm({
  action,
  customer,
  submitLabel,
}: {
  action: (formData: FormData) => void | Promise<void>;
  customer?: Customer;
  submitLabel: string;
}) {
  return (
    <Panel>
      <form action={action} className="flex flex-col gap-3 p-[20px]">
        <Field label="Company name">
          <input name="name" required defaultValue={customer?.name} className="field" />
        </Field>
        <Field label="Contact name">
          <input name="contactName" defaultValue={customer?.contactName ?? ""} className="field" />
        </Field>
        <div className="grid grid-cols-2 gap-[10px]">
          <Field label="Phone">
            <input name="phone" type="tel" defaultValue={customer?.phone ?? ""} className="field" />
          </Field>
          <Field label="Email">
            <input name="email" type="email" defaultValue={customer?.email ?? ""} className="field" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-[10px]">
          <Field label="Status">
            <select name="status" defaultValue={customer?.status ?? "ACTIVE"} className="field">
              {Object.entries(CUSTOMER_STATUS).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Customer since">
            <input name="since" type="date" defaultValue={toDateInput(customer?.since)} className="field" />
          </Field>
        </div>
        <SubmitButton>{submitLabel}</SubmitButton>
      </form>
      <FieldStyles />
    </Panel>
  );
}
