import type { EmployeeDocType, VehicleDocType } from "@prisma/client";

/** Vehicle compliance documents (3.1). Every one is a manually entered date + optional attachment. */
export const VEHICLE_DOCS: { type: VehicleDocType; label: string; refrigeratedOnly?: boolean; hint?: string }[] = [
  { type: "NEXT_SERVICE", label: "Next service due" },
  { type: "GREEN_CARD", label: "Green Card" },
  { type: "TPL", label: "TPL" },
  { type: "TPL_PLUS", label: "TPL+" },
  { type: "INSURANCE_POLICY", label: "Insurance Policy" }, // label to be confirmed with client (Q-04)
  { type: "INSURANCE", label: "Insurance" }, // label to be confirmed with client (Q-04)
  { type: "TECHNICAL_INSPECTION", label: "Technical inspection certificate" },
  { type: "EURO_6", label: "EURO 6" },
  { type: "BATTERY_INSURANCE", label: "Battery insurance" },
  { type: "ATP", label: "ATP", refrigeratedOnly: true, hint: "Refrigerated trucks only" },
  { type: "FRC", label: "FRC", refrigeratedOnly: true, hint: "Refrigerated trucks only" },
];

/** Employee documents (5.1). */
export const EMPLOYEE_DOCS: { type: EmployeeDocType; label: string; driverOnly?: boolean; optionalDate?: boolean; hint?: string }[] = [
  { type: "DRIVING_LICENCE", label: "Driving licence expiry", driverOnly: true },
  { type: "CODE_95", label: "Code 95 (CPC) expiry", driverOnly: true },
  { type: "TACHOGRAPH_CARD", label: "Tachograph driver card expiry", driverOnly: true },
  { type: "EMPLOYMENT_CONTRACT", label: "Employment contract end date", optionalDate: true, hint: "Leave empty for a permanent contract" },
];

export const VEHICLE_DOC_LABEL = Object.fromEntries(VEHICLE_DOCS.map((d) => [d.type, d.label])) as Record<VehicleDocType, string>;
export const EMPLOYEE_DOC_LABEL = Object.fromEntries(EMPLOYEE_DOCS.map((d) => [d.type, d.label])) as Record<EmployeeDocType, string>;

export const isDriver = (role: string) => role.trim().toLowerCase() === "driver";

// ---- attachments (3.1) ----
export const ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024;
export const ATTACHMENT_TYPES = ["application/pdf", "image/jpeg", "image/png"];

/** Throws a readable error if the file is not an allowed attachment. */
export function assertAttachment(file: File) {
  if (!ATTACHMENT_TYPES.includes(file.type)) throw new Error(`${file.name}: only PDF, JPG or PNG files are allowed`);
  if (file.size > ATTACHMENT_MAX_BYTES) throw new Error(`${file.name}: file exceeds the 10 MB limit`);
}
