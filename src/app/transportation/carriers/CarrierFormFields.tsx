import { Field } from "@/components/form";

const EQUIPMENT_OPTIONS = ["Dry Van", "Refrigerated", "Flatbed", "Step Deck", "Tanker", "Container", "Box Truck", "Mixed"];
const STATUS_OPTIONS = [
  { value: "APPROVED", label: "Approved" },
  { value: "PENDING", label: "Pending review" },
  { value: "SUSPENDED", label: "Suspended" },
];

type Carrier = {
  name?: string;
  contactName?: string | null;
  phone?: string | null;
  email?: string | null;
  mcNumber?: string | null;
  dotNumber?: string | null;
  equipmentType?: string | null;
  insurancePolicy?: string | null;
  insuranceExpiry?: Date | null;
  serviceArea?: string | null;
  rating?: number;
  status?: "APPROVED" | "PENDING" | "SUSPENDED";
};

function toDateInput(d: Date | null | undefined) {
  if (!d) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export default function CarrierFormFields({ carrier }: { carrier?: Carrier }) {
  const c = carrier ?? {};
  return (
    <>
      <Field label="Company name *">
        <input name="name" required defaultValue={c.name ?? ""} placeholder="Acme Logistics LLC" className="field" />
      </Field>

      <div className="grid grid-cols-2 gap-[10px]">
        <Field label="Primary contact">
          <input name="contactName" defaultValue={c.contactName ?? ""} placeholder="John Smith" className="field" />
        </Field>
        <Field label="Phone">
          <input name="phone" defaultValue={c.phone ?? ""} placeholder="(555) 123-4567" className="field" />
        </Field>
      </div>

      <Field label="Email">
        <input name="email" type="email" defaultValue={c.email ?? ""} placeholder="dispatch@acmelogistics.com" className="field" />
      </Field>

      <div className="grid grid-cols-2 gap-[10px]">
        <Field label="MC Number">
          <input name="mcNumber" defaultValue={c.mcNumber ?? ""} placeholder="MC-123456" className="field" />
        </Field>
        <Field label="DOT Number">
          <input name="dotNumber" defaultValue={c.dotNumber ?? ""} placeholder="1234567" className="field" />
        </Field>
      </div>

      <Field label="Equipment type">
        <select name="equipmentType" defaultValue={c.equipmentType ?? ""} className="field">
          <option value="">— Select —</option>
          {EQUIPMENT_OPTIONS.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </Field>

      <Field label="Service area / lanes">
        <input name="serviceArea" defaultValue={c.serviceArea ?? ""} placeholder="e.g. Kosovo → Germany, EU-wide" className="field" />
      </Field>

      <div className="grid grid-cols-2 gap-[10px]">
        <Field label="Insurance policy #">
          <input name="insurancePolicy" defaultValue={c.insurancePolicy ?? ""} placeholder="POL-998877" className="field" />
        </Field>
        <Field label="Insurance expires">
          <input name="insuranceExpiry" type="date" defaultValue={toDateInput(c.insuranceExpiry)} className="field" />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-[10px]">
        <Field label="Rating (1–5)">
          <input
            name="rating"
            type="number"
            min="1"
            max="5"
            defaultValue={c.rating ?? 5}
            className="field"
          />
        </Field>
        <Field label="Status">
          <select name="status" defaultValue={c.status ?? "APPROVED"} className="field">
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </Field>
      </div>
    </>
  );
}
