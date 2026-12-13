export const SHIPMENT_STATUS = {
  SCHEDULED: { label: "Scheduled", pill: "neutral" },
  TRANSIT: { label: "In transit", pill: "transit" },
  RISK: { label: "At risk", pill: "warning" },
  DELAYED: { label: "Delayed", pill: "serious" },
  DELIVERED: { label: "Delivered", pill: "good" },
  CANCELLED: { label: "Cancelled", pill: "critical" },
} as const;

export const TRUCK_STATUS = {
  ACTIVE: { label: "Active", pill: "transit" },
  IDLE: { label: "Idle", pill: "neutral" },
  MAINTENANCE: { label: "Maintenance", pill: "warning" },
  OFFLINE: { label: "Offline", pill: "critical" },
} as const;

export const CONTRACT_STATUS = {
  ACTIVE: { label: "Active", pill: "transit" },
  EXPIRING: { label: "Expiring soon", pill: "warning" },
  COMPLETED: { label: "Completed", pill: "neutral" },
} as const;

export const CUSTOMER_STATUS = {
  ACTIVE: { label: "Active", pill: "good" },
  RENEWAL_DUE: { label: "Renewal due", pill: "warning" },
  INACTIVE: { label: "Inactive", pill: "neutral" },
} as const;

export const EMPLOYEE_STATUS = {
  ACTIVE: { label: "Active", pill: "good" },
  ON_LEAVE: { label: "On leave", pill: "neutral" },
} as const;

export function fmtDate(d: Date | null | undefined, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", opts);
}

export function fmtDateTime(d: Date | null | undefined) {
  if (!d) return "—";
  return new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export function fmtMoney(cents: number) {
  if (!cents) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
